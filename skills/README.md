# Cargo Skills

Source for the two Claude skills that mirror the design system rules.

| Skill | Built from |
|-------|------------|
| `cargo-design-system` | `design-system-structure.md` (plus the General Rules block in `build-skills.py`) |
| `cargo-purchase-journey` | `purchase-journey-structure.md` |

**To update a skill**

1. Edit the rules document in the project root (not the generated `SKILL.md`).
2. Run `python3 skills/build-skills.py`.
3. Upload the zips from `skills/dist/` to claude.ai (Customize > Skills).

The `dist/` folder is git-ignored; only the source `SKILL.md` files and the script are tracked.

**Archive.** Each time a skill's content differs from the last archived copy, the script also saves a
dated zip to `Skills/_backups/` (next to the Projects folder in OneDrive), e.g.
`cargo-design-system_2026-10-13_0926.zip`. Unchanged skills are not archived again. Commit the
regenerated `SKILL.md` files after each rebuild so git keeps the history too.
