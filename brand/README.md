# Brand guides

The Parcel2Go and Smart Send brand guides, served from the Cargo site:

| Guide | Folder | URL on the site |
|-------|--------|-----------------|
| Parcel2Go | `brand/parcel2go/` | `/brand/parcel2go/` |
| Smart Send | `brand/smartsend/` | `/brand/smartsend/` |

Owner: Angela (see `CONTRIBUTING.md`). Base: the CMO-approved guides of 6 October 2026, with Matt's photo restores of 12 October.

## How the guides follow Cargo

Cargo is the source of truth for colour and type (the one-way rule). The guides don't keep their own copies:

1. **Every guide page links `css/tokens.css` first**, with the same `?v=N` as the docs pages, so the site-wide version bump in `design-system-structure.md` covers the guides too.
2. **Each guide's token block points at Cargo.** In `brand.css` (and the example pages' `styles.css` / `app.css`), a guide token with a Cargo equivalent is written as `--cta: var(--color-primary); /* Cargo, was #038e00 */`. Change the Cargo token and the guide follows on the next deploy.
3. **Smart Send pages set `<html data-brand="smartsend">`**, so they pick up Cargo's Smart Send theme (Inter, green CTA with navy text, navy secondary).
4. **The colour swatches are live.** `token-sync.js` reads each swatch's token and writes its real hex into the label and the click-to-copy value. The colour section can't show a stale hex.

A guide token holding a literal value (no `var()`) has no Cargo equivalent and stays guide-only: hero gradients, the grid ground, on-navy tints, elevation, the guides' display type scale, radius and spacing, ad sizes and the Smart Send chart palette (`charts.css`).

## Known gaps

- **Hex values written into the page markup don't follow Cargo yet.** Examples: the colour ratio bar, the pairing chips, hex in running text, and ad mockups. Most of these are navy `#002060`, which matches Cargo today. Turning them into tokens is a follow-up.
- **Guide tokens with no Cargo equivalent**: P2G `--navy-2` `#16325c` and `--surface-mid` `#e5ebf0`; Smart Send `--grey-200` `#E0E0E0` and `--grey-300` `#C8C8C8`.
- **Colours that changed when the guides moved onto Cargo** (Cargo's value now applies):
  - P2G: CTA `#038e00` → `#038800`, disabled text `#464646` → `#595959`, journey grey border `#e3e7ec` → `#edeef0`.
  - Smart Send: body text `#444444` → `#1c2936`, greys onto Cargo's neutral scale, status colours onto Cargo's shared set (success `#197a3a`, info `#031ba1`, warning `#ff6f00`, error `#b01515`), gold `#ffc700`, focus ring `#ffd801`, border `#afc2d3`.
  - Smart Send's typeface follows Cargo, which now uses Plus Jakarta Sans for Smart Send. The approved guide says Inter, and its type section still says Inter.
  - The Smart Send footer becomes grey `#323c46`, because Cargo's Smart Send theme doesn't override `--surface-footer`. If it should stay navy, that's a one-line override in Cargo's Smart Send theme block.

## Updating media

Drop new images and video in under the same filenames (`imagery/`, `sven/`, `courier-logos/`, `partner-logos/`). No markup change is needed.

## Not brought across

These were left out when the guides moved onto Cargo (they stayed in Matt's former working copy, not in this repo):

- The P2G guide's old 32-page copy of Cargo (`design-system-site/`). Its "Design system" links now open the real Cargo site.
- The guides' own Netlify `_headers` and the zip `READ-ME.txt`. Netlify only reads `_headers` at the site root, so they did nothing here.
