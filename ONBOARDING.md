# Contributing to Cargo and the Parcel2Go Brand Guides

Welcome. This guide gets you, and your Claude, set up to contribute to the Parcel2Go site: the **Cargo design system**, the **Parcel2Go and Smart Send brand guides**, and **Future Concepts**.

Live site: https://parcel2go-brand.netlify.app
Repo: https://github.com/AngelaUX2026/p2g-design-system (private)

Give this whole file to your Claude at the start of your first session. Once the repo is cloned, Claude also reads `CLAUDE.md` and `CONTRIBUTING.md` automatically, so it follows the same rules as Angela's and Matt's Claudes.

---

## 1. What You Need First

Ask Angela for:

1. **Access to the GitHub repo.** Send her your GitHub username; she adds you as a collaborator.
2. **A Netlify team seat (optional).** Without one, Netlify won't build preview links for your pull requests (they show as "failed"). Merging still puts your work live.
3. **Your area** in the "Who Owns What" table in `CONTRIBUTING.md`, so everyone knows what's yours.

On your Mac you need **git** and the **GitHub CLI** (`gh`). Your Claude can check and install them with you.

---

## 2. Set Up Your Copy

Clone the repo into a normal folder on your computer, **not** OneDrive, Dropbox or iCloud. Cloud sync and git overwrite each other and work gets lost.

```bash
mkdir -p ~/Projects && cd ~/Projects
gh auth login
gh repo clone AngelaUX2026/p2g-design-system
cd p2g-design-system
```

Open the site locally:

```bash
python3 scripts/serve.py
```

Then visit http://localhost:8765/ (the brand guides) or http://localhost:8765/design-system/index.html (Cargo). `scripts/serve.py` switches browser caching off, so every reload shows your latest CSS and JS.

---

## 3. How the Site Is Organised

| Area | Folder | Address |
|------|--------|---------|
| Parcel2Go brand guide (the home page) | `brand/parcel2go/` | `/` |
| Smart Send brand guide | `brand/smartsend/` | `/brand/smartsend/` |
| Cargo design system | `design-system/`, `pages/` | `/design-system/` |
| Future Concepts (unlisted, direct link only) | `future-concepts/` | `/future-concepts/` |
| Theme Builder (unlisted, direct link only) | `theme-builder/` | `/theme-builder/` |
| Styles and tokens | `css/tokens.css`, `css/components.css`, `css/docs.css` | |
| Scripts | `js/` | |
| Logos and icons | `assets/` | |

**Cargo is the source of truth for UI and UX.** Colours, type, spacing, components and themes live in Cargo. The brand guides point at Cargo's tokens rather than keeping their own copies.

**Themes.** Parcel2Go is the default; Smart Send and Parcel Monkey are themes. The Theme dropdown in the site header switches between them. Everything is built from tokens so it works in every theme. To add a new brand, use the Theme Builder (+ Add Theme at the bottom of the Theme dropdown): it produces the theme file and logos, and Claude adds them on a branch.

---

## 4. The Rules (Your Claude Reads These)

These files are in the repo root, and your Claude must follow them:

- `CLAUDE.md` - the core rules: Title Case, tokens only (no hardcoded hex or px), reuse existing components.
- `CONTRIBUTING.md` - who owns what, how changes flow, and the workflow below.
- `design-system-structure.md` - how Cargo docs pages, token tables, theming, logos and Future Concepts are built.
- `purchase-journey-structure.md` - purchase journey pages and components.

The most important ones:

- **Title Case** for all visible text: headings, buttons, labels, nav.
- **Tokens only.** Never a raw hex, `rgba()` or px value in component CSS or inline styles. If a value has no token, add one to `css/tokens.css` first.
- **Reuse before you create.** Check `css/components.css` for an existing component or add a modifier.
- **Describe the role, never the colour** ("the primary button", not "the green button").
- **Check every theme** (Parcel2Go, Smart Send and Parcel Monkey) before handing over.
- **Logo files** are named by use: `<brand>-<type>-<background>.svg`, e.g. `p2g-logo-on-light.svg`.

---

## 5. How to Make a Change

These are guidelines, not gates: you can put your own work live, and anything wrong can be undone in a minute.

1. **Get the latest:** `git checkout main` then `git pull`.
2. **Make a branch** named after you and the change, e.g. `yourname/new-hero-concept`.
3. **Make your changes** and check them locally in every theme.
4. **Commit and push** the branch.
5. **Open a pull request** into `main`, saying what changed and why. Include:
   - **Brand Guide Changes** if you changed Cargo (what in the guides is affected, or "none"), or
   - **Cargo Check** if you changed a brand guide (anything that doesn't match Cargo, with a suggested fix).
6. **Check the Netlify preview** in every theme, if you have one.
7. **Merge on GitHub** when you're happy. Merging is what puts it live.
8. **Pull again** so your copy is up to date.

**Cache versions are automatic.** Never add or bump `?v=N` numbers by hand: the Netlify build stamps every CSS and JS link with a fingerprint of the file, so browsers fetch a file again exactly when it changes.

**Undoing a change:** in Netlify, publish the last good deploy; or on GitHub, use the Revert button on the pull request.

---

## 6. Adding a Future Concept

Future Concepts is the design team's idea archive: micro-interactions, component changes, patterns and landing page concepts. It's live but unlisted, so only people with the link see it.

1. Check the design against Cargo first (tokens, Title Case, existing components, every theme, accessibility). Flag anything that clashes and agree a fix.
2. Copy any page in `future-concepts/`, name it after your concept, and fill in every block.
3. Add its card to the top of `future-concepts/index.html`, with your name as the designer.
4. It starts as **Proposed**. Never delete a concept; Rejected and Shipped stay as history.

---

## 7. Instructions for Your Claude

- Always work on a branch with a pull request; pull the latest `main` first.
- Follow `CLAUDE.md`, `CONTRIBUTING.md` and the two structure files exactly.
- Before creating any class, search `css/components.css` for an existing one.
- Run the cross-check from `CONTRIBUTING.md` on every change and write the summary in the pull request.
- Flag mismatches; never silently pick a side. Never delete files as a side effect.
- Treat everything as confidential company material. Never put customer data in the repo.
- Claude's memory is personal to each computer. Decisions the team needs go in the repo or the pull request, not only in your Claude's notes.

**Optional:** the `skills/` folder holds the two Cargo skills. Run `python3 skills/build-skills.py` and upload the zips from `skills/dist/` to claude.ai (Customise > Skills) so the rules are available outside this repo too.

---

Questions: ask Angela (Cargo design system) or Matt (brand guides).
