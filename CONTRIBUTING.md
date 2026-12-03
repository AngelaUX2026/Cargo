# Contributing to the Cargo Design System

This repo is shared by Angela (Cargo design system) and Matt (Parcel2Go and Smart Send brand guides). Everything merged into `main` goes live on https://parcel2go-brand.netlify.app within about a minute.

These are the guidelines we work to. Both of our Claudes read this file and follow it too.

---

## Who owns what

| Area | Owner | Covers |
|------|-------|--------|
| **Cargo design system** | Angela | Colours, typography, spacing, corner radius, shadows, components, and the token files (`css/tokens.css`, `css/components.css`, `css/docs.css`) |
| **Brand guides** | Matt | Tone of voice, photography, logo rules, ad and marketing layouts |
| **Future Concepts** | Angela and Matt | The design team's idea archive at `/future-concepts/` (unlisted). Both have full access |

## How changes flow

**Cargo is the source of truth for UI and UX.** It already reflects the stakeholder-approved brand guidelines, so changes flow **Cargo → brand guides**. These are guidelines we've agreed, not gates: either of us can put a change live, and anything wrong can be undone in a minute (see Undoing a Change).

**When Angela changes Cargo:** her Claude scans the brand guides for anything the change affects (colours, type, spacing, radius, shadows, components, tokens), updates the guides to match using Cargo's tokens, and writes a **Brand Guide Changes** summary in the pull request so Matt knows what changed. If nothing in the guides is affected, the summary says so.

**When Matt changes the brand guides:** his Claude reviews the change against Cargo and tells Matt about anything that doesn't match, with a suggested fix that uses Cargo's tokens. It notes the result under a **Cargo Check** heading in the pull request. Cargo files are changed in Cargo by Angela, then flow into the guides.

## Workflow

1. **Get the latest:** `git checkout main` then `git pull`.
2. **Make a branch** named after you and the change, e.g. `angela/quote-results`, `matt/smartsend-guide`.
3. **Make your changes, commit and push the branch.** Preview locally with `python3 scripts/serve.py` (http://localhost:8765). Cache version numbers (`?v=`) are added automatically when the site is built, so never add or bump them.
4. **Open a pull request** into `main` with the Brand Guide Changes or Cargo Check summary.
5. **Check the Netlify preview** in every theme (Parcel2Go, Smart Send and Parcel Monkey).
6. **Merge on GitHub** when you're happy. Each of us merges our own pull requests; the other is welcome to comment. Merging is the go-live decision.
7. **Pull again**, so your copy is up to date.

**Watch the repo** (Watch → All Activity) so you're notified about every pull request and merge.

## Undoing a change

Something wrong going live isn't a problem:

- **Fastest:** in Netlify, open Deploys, pick the last good deploy and click Publish deploy. The live site is restored straight away.
- **Properly:** revert the merge on GitHub (the pull request has a Revert button). Nothing is lost; the work stays in the history.

## Working copies

- **Each of us works from our own copy cloned from GitHub.** Never share a working folder through OneDrive, Dropbox or similar alongside git: the sync and git overwrite each other and work gets lost.
- GitHub is the only place we sync through.

## Rules for our Claudes

- Follow `CLAUDE.md`, `design-system-structure.md`, `purchase-journey-structure.md` and the skills in `skills/`.
- Work on a branch with a pull request, and run the cross-check in How Changes Flow on every change.
- Pull the latest `main` before starting.
- Flag mismatches; never silently pick a side.
- Don't delete files as a side effect. List anything that looks orphaned and ask.
- Treat the approved brand guides as approved. Raise changes as proposals.
- Treat all content as confidential company material. Preview links can be opened by anyone who has the link.
- **Claude's memory is personal.** Anything one of our Claudes "remembers" is only on that person's computer. Decisions we both need belong in this repo (this file, the rules files, or the pull request conversation), not only in one Claude's notes.

## Proposals

Concepts and proposals that aren't approved yet go in `prototypes/`, each clearly labelled "Proposal, not approved", so they're never mistaken for the approved system.
