# Contributing to the Cargo Design System

Angela is the sole owner and only person working on this repo (since 3 December 2026). She makes and verifies every change herself; there is no second reviewer.

- **Repo:** https://github.com/AngelaUX2026/Cargo (public, so anyone can read it)
- **Live site:** https://cargo-design-system.netlify.app (Netlify team login required). Everything pushed to `main` goes live within about a minute.

Claude reads this file and follows it too.

---

## What's here

| Area | Covers |
|------|--------|
| **Cargo design system** | Colours, typography, spacing, corner radius, shadows, components, and the token files (`css/tokens.css`, `css/components.css`, `css/docs.css`) |
| **Brand guides** | Parcel2Go and Smart Send guides in `brand/`: tone of voice, photography, logo rules, ad and marketing layouts |
| **Future Concepts** | The idea archive at `/future-concepts/` (unlisted) |

All three are Angela's.

## How changes flow

**Cargo is the source of truth for UI and UX.** It already reflects the stakeholder-approved brand guidelines, so changes flow **Cargo → brand guides**. When Cargo changes, Claude scans the brand guides for anything the change affects (colours, type, spacing, radius, shadows, components, tokens) and updates them to match using Cargo's tokens, then says what changed in the guides (or that nothing did).

## Workflow

1. **Make your changes** and preview locally with `python3 scripts/serve.py` (http://localhost:8765). A session-start hook starts it automatically. Cache version numbers (`?v=`) are added when the site is built, so never add or bump them.
2. **Check every theme** (Parcel2Go, Smart Send and Parcel Monkey) with the Theme dropdown.
3. **Commit and push to `main`.** That is the go-live decision: Netlify rebuilds the live site within a minute.
4. **Want to see it on Netlify before it's live?** Push to a branch and open a pull request instead; Netlify builds a preview link for it. Merge when you're happy.

## Undoing a change

Something wrong going live isn't a problem:

- **Fastest:** in Netlify, open Deploys, pick the last good deploy and click Publish deploy. The live site is restored straight away.
- **Properly:** `git revert` the commit (or use the Revert button on a pull request) and push. Nothing is lost; the work stays in the history.

## Working copy

- Work from this git folder only. Never sync it through OneDrive, Google Drive, Dropbox or similar: the sync and git overwrite each other and work gets lost.
- GitHub is the backup and the only place it syncs through.

## Rules for Claude

- Follow `CLAUDE.md`, `design-system-structure.md`, `purchase-journey-structure.md` and the skills in `skills/`.
- Angela is the only person to report to: no hand-over summaries for anyone else.
- **Ask before committing or pushing.** Pushing to `main` puts the change live.
- Flag mismatches; never silently pick a side.
- Don't delete files as a side effect. List anything that looks orphaned and ask.
- Treat the approved brand guides as approved. Raise changes as proposals.
- **The GitHub repo is public.** Never commit anything that shouldn't be public; once committed, it stays in the history. Keep private files out with `.gitignore`.
- **Claude's memory is personal to this computer.** Decisions that should last belong in this repo (this file or the rules files), not only in Claude's notes.

## Proposals

Concepts and proposals that aren't approved yet go in `prototypes/`, each clearly labelled "Proposal, not approved", so they're never mistaken for the approved system.
