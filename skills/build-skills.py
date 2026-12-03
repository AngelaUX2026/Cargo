#!/usr/bin/env python3
"""Rebuild the two Cargo skills from the project rules docs and zip them for upload.

Run from anywhere:
    python3 skills/build-skills.py

Each skill is its frontmatter (name + description, defined below) followed by the
matching rules document, copied verbatim. Edit the rules documents, not the generated
SKILL.md files, then re-run this script and upload the zips in skills/dist/ to claude.ai.

Archive: whenever a skill's content differs from the last archived copy, a dated zip is
also saved to  <Angela's Claude>/Skills/_backups/  (skipped if that folder is missing).
"""
import datetime
import shutil
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SKILLS_DIR = ROOT / "skills"
DIST_DIR = SKILLS_DIR / "dist"
# .../Angela's Claude/Projects/Design System & UX  ->  .../Angela's Claude/Skills/_backups
ARCHIVE_DIR = ROOT.parents[1] / "Skills" / "_backups"

# Docs-wide rules that live in CLAUDE.md, which claude.ai does not see.
GENERAL_RULES = """
---

## General Rules

### Casing

All visible UI text must use Title Case - headings, buttons, nav links, tab labels, table headers, section titles, and on-page nav. Never sentence case. See the `p2g-tone-of-voice` skill for the full rule and examples.

### Form hints

Never add an icon inside a `form-hint` span. Hint text appears as plain text only, no SVG icon prefix.

### Styling

Never use hardcoded hex values or px values directly in component CSS or inline styles. Always reference a token from `css/tokens.css`. If a value does not have a token, add one there first.

### Component reuse

- Never create a new component if an existing one can be used or extended.
- All component styles live in `css/components.css`. Check this file before writing any new CSS classes.
- Before building a new page or section, scan `css/components.css` for matching patterns (buttons, cards, form fields, alerts etc.). If unsure whether something already exists, ask before creating.
- If a variation is needed, add a CSS modifier class to the existing component (e.g. `btn--tertiary`) rather than creating a new standalone class.
"""

SKILLS = [
    {
        "name": "cargo-design-system",
        "source": "design-system-structure.md",
        "extra": GENERAL_RULES,
        "description": (
            "Rules and patterns for building and editing pages in the Cargo Design System "
            "documentation site (Parcel2Go). Use this skill whenever working on the design "
            "system docs - adding a new page or component, editing an existing one, building "
            "or documenting a component, writing token tables, adding a brand theme "
            "(Parcel2Go, Smart Send, Parcel Monkey or a new white label, including via the "
            "Theme Builder), linking stylesheets and scripts (cache versions are automatic, "
            "never added by hand), or checking that a page follows the site's conventions."
        ),
    },
    {
        "name": "cargo-purchase-journey",
        "source": "purchase-journey-structure.md",
        "extra": "",
        "description": (
            "Rules for building and editing Cargo Design System purchase journey pages and "
            "components. Use whenever creating or editing journey panels, form steps, address "
            "or parcel pages, upsell panels, CTA rows, the Step 3 order summary page (summary "
            "cards, pricing breakdown, order total), the order summary sidebar, or any page "
            "inside the purchase journey flow."
        ),
    },
]


def last_archived_text(name):
    zips = sorted(ARCHIVE_DIR.glob(f"{name}_*.zip"))  # timestamped names sort oldest -> newest
    if not zips:
        return None
    with zipfile.ZipFile(zips[-1]) as z:
        return z.read(f"{name}/SKILL.md").decode("utf-8")


def archive(name, zip_path, text):
    if not ARCHIVE_DIR.parent.is_dir():
        return "archive skipped (Skills folder not found)"
    if last_archived_text(name) == text:
        return "archive: unchanged since last archived copy"
    ARCHIVE_DIR.mkdir(exist_ok=True)
    stamp = datetime.datetime.now().strftime("%Y-%m-%d_%H%M")
    dest = ARCHIVE_DIR / f"{name}_{stamp}.zip"
    shutil.copy2(zip_path, dest)
    return f"archived -> {dest.name}"


def build(skill):
    body = (ROOT / skill["source"]).read_text(encoding="utf-8").rstrip() + "\n"
    frontmatter = f'---\nname: {skill["name"]}\ndescription: "{skill["description"]}"\n---\n\n'
    text = frontmatter + body + skill["extra"]

    folder = SKILLS_DIR / skill["name"]
    folder.mkdir(parents=True, exist_ok=True)
    (folder / "SKILL.md").write_text(text, encoding="utf-8")

    DIST_DIR.mkdir(parents=True, exist_ok=True)
    zip_path = DIST_DIR / f'{skill["name"]}.zip'
    with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as z:
        z.write(folder / "SKILL.md", f'{skill["name"]}/SKILL.md')

    print(f'{skill["name"]:24} {text.count(chr(10)):4} lines  ->  {zip_path.relative_to(ROOT)}')
    print(f'{"":24} {archive(skill["name"], zip_path, text)}')


if __name__ == "__main__":
    for s in SKILLS:
        build(s)
    print("\nNext: upload the zips in skills/dist/ to claude.ai (Customize > Skills).")
