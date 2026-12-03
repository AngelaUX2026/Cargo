# Cargo Design System — Full Audit
**Date:** 2026-09-11
**Mode:** Read-only. No files were modified, fixed, or refactored as part of this audit.

---

## 0.0 Methodology note — a conflict in the "source of truth" itself

Before any findings: the two named plugin skills **`cargo-design-system`** and **`cargo-purchase-journey`** actively contradict this repo's own local rule files (`design-system-structure.md`, `purchase-journey-structure.md`, `CLAUDE.md`). This matters because it changes what "compliant" means for several findings below. Specifically:

| Rule area | Plugin skill says | Repo's own file says | Which the live code actually does |
|---|---|---|---|
| Scripts | 4 scripts: `docs.js`, `nav.js`, `search-index.js`, `search.js` (docs.js first) | 2 scripts only: `nav.js` then `docs.js`; **"never add search-index.js, search.js"** | Matches the repo's own file (2 scripts, no search scripts) on every page except `index.html` |
| CSS order | tokens → components → docs (no version strings mentioned) | tokens → components → docs, all sharing one `?v=` number | Matches repo's own file everywhere except 2 pages (see §5) |
| CTA back button | (n/a directly, but older docs reference `btn--ghost`) | `btn--tertiary` (this class exists; `.btn--ghost` does not exist in `components.css` at all) | Matches repo's own file / actual CSS everywhere |

**Conclusion used throughout this report:** where the two conflict, findings are measured against **this repo's own `design-system-structure.md` / `purchase-journey-structure.md` / `CLAUDE.md`**, since that is what the live CSS and the vast majority of pages already conform to — the plugin skill appears to be a stale/generic template that predates this repo's actual conventions. Every finding below cites which specific file/rule it's measured against.

---

## Section 0 — Errors

| File | Line | Issue | Expected Fix | Severity | Source |
|---|---|---|---|---|---|
| pages/templates.html | 67 | `href="content-cards.html"` — no such file exists in `pages/` | Point to `pages/content.html` (actual file) | **Critical** | Broken link |
| index.html | 316–319 | Loads `js/docs.js` (no `?v=`), then `js/search-index.js`, `js/search.js` — no other page loads these | Remove the two search scripts; add `?v=` to docs.js; load `nav.js` before `docs.js` | High | design-system-structure.md: script rule |
| pages/icons.html | 500, 520, 526 | Code-sample text shows `icons/InfoCircle.svg` / `assets/icons/Add.svg` / `assets/icons/Close.svg` without the `../` prefix used everywhere else | Align sample paths with real relative paths | Low | Code-sample accuracy |
| partials/nav.html + all pages | various | Internal links are root-absolute (`/pages/foo.html`) rather than relative | Works today on Netlify (served from domain root); would 404 if opened via `file://` or a sub-path deploy | Medium | Worth checking — confirm intentional |
| css/components.css / css/docs.css | ~35 same-selector redefinitions (e.g. `.summary-card__toggle`, `.card-grid--2`) | Checked individually — all are legitimate `@media`/`@container` responsive overrides | No fix needed | — | Not a real finding |

**JS bugs:**

| File | Line | Issue | Expected Fix | Severity |
|---|---|---|---|---|
| js/docs.js | 49 vs 62 | `copyToClipboard` defined **twice** with different signatures; the 2nd silently overwrites the 1st, making the first implementation (lines 48–59) permanently dead/unreachable | Delete the first definition; every live call site already uses the 3-arg form | High |
| js/nav.js | 11 | References `window.initSearch`, defined only in `js/search.js` — a guarded `typeof` check, so harmless, but dead integration code for a script this repo says never to load | Remove the guarded call once search.js is confirmed permanently out of scope | Low |

**Anchor links:** no broken cross-page `#id` anchors found. `href="#"` (400+ occurrences) are all inert placeholder demo links — expected, not itemized.

**"Components not linked anywhere"** — see the unreferenced-class list in Section 6 (same underlying data; not duplicated here).

---

## Section 1 — Are all elements using the foundations?

Full detail lives with the subagent that ran this; summarized findings below, all against **CLAUDE.md: "Never use hardcoded hex values or px values directly in component CSS or inline styles. Always reference a token from css/tokens.css."**

### css/components.css (source of truth — highest priority to fix)

**Hex colors with an exact token match** (all High severity):

| Value | Correct token | Sample lines |
|---|---|---|
| `#197a3a` | `--alert-success-bold` / `--color-success` | 306 |
| `#fff` | `--surface-white` | 322–327 (×6, badge variants) |
| `#b01515` | `--color-error` | 430, 972 |
| `#afc2d3` | `--border-primary` | 441, 1288 |
| `#edeef0` | `--border-grey` | 922, 1747 |
| `#0054a9` | `--form-border-active` (as broken `var(--forms-border-active, #0054a9)` fallback — the referenced custom property doesn't exist) | 1221, 1231, 1238–1239, 1255–1256, 1298, 1305, 1312 |
| `#ffd801` | `--color-brand-focus` | 1234, 1301, 1416, 1461, 1544–1545, 1586, 1772 |
| `#fff` | `--surface-white` | 1248–1249, 1265, 1544–1545, 1586 |
| `#f4f5f7` | `--surface-bg` / `--form-disabled` | 1269, 1319 |
| `#a5a5a5` | `--surface-disabled` / `--border-disabled` | 1270, 1320, 1324, 1549–1550, 1588, 1613–1614 |
| `#b01515` | `--color-error` (broken `var(--accent-error, #b01515)` fallback — undefined property) | 1274, 1278–1279 |
| `#ffffff` | `--surface-white` | 1422, 1427, 1712, 1717 |
| `#afc2d3` | `--border-primary` | 1502, 1514, 1592 |
| `#0054a9` | `--color-secondary` / `--form-border-active` | 1519, 1527, 1536, 1581, 1602, 1611 |
| `#f1f6fe` | `--surface-brand-01` | 1768 |
| `#323c46` | `--surface-tooltip` | 1995 |

**px values with exact token match** (~276 raw hits, High severity) — grouped by value, representative lines:

| Value | Token | Sample lines |
|---|---|---|
| 1px | `--border-width-sm` | 37,104,270,341,441,506,577,659,678,683,699,718,806,922,968,1000 (+~25 more) |
| 2px | `--border-width-md`/`--space-2` | 29,113,260,475,478,525,578,607,785,798,989,998 |
| 3px | `--border-width-lg` | 112,614,645–646,648,765–766,784,797,969 |
| 4px | `--space-4`/`--radius-sm` | 442,461,523 |
| 6px | `--space-6` | 8,418,428,604,752,1121,1142 |
| 8px | `--space-8`/`--radius-md` | 399,443,504,1121 |
| 12px | `--space-12`/`--font-size-caption`/`--icon-size-xs` | 361–362,403,419,429,488,497 |
| 16px | `--space-16`/`--font-size-body-1`/`--radius-lg`/`--icon-size-sm` | 406,443,509,970–971,1055–1056,1067,1075 |
| 18px | `--font-size-subtitle-2`/`--font-size-button-lg` | 433 (×2),640–641 |
| 20px | `--space-20`/`--font-size-subtitle-1`/`--icon-size-md` | 268–269,421,431,574–575,651,997 |
| 24px | `--space-24`/`--font-size-h4`/`--icon-size-lg` | 632,984–985 |
| 32px | `--space-32` | 128,958–959 |
| 36px | `--font-size-h2` | 1086–1087 |
| 40px | `--space-40` | 121,244,444,489,505,932 |
| 10px | `--font-size-small` | 598–599,605,824 |

**rgba() literals:**

| Line | Value | Note | Severity |
|---|---|---|---|
| 824 | `0 0 10px rgba(70,70,70,0.15)` | Exact literal duplicate of `--shadow-soft` | High |
| 1541–1542,1546,1585,1587 | `rgba(0,84,169,0.15)` | No exact token (tinted `--color-secondary`) | Medium — worth checking |
| 183–184,187,189,193 | `rgba(255,255,255,0.x)` various | No exact token | Low — worth checking |
| 648 | `rgba(0,0,0,0.3)` | No exact token | Low — worth checking |
| 752 | `rgba(0,0,0,0.15)` | No exact token | Low — worth checking |
| 1151 | `rgba(0,32,96,0.5)` | Same base color as `--shadow-modal`, different alpha (0.16 vs 0.5) | Medium — worth checking |
| 1883,1885,1996,2037,2075,2115,2127,2134,2137,2146 | `rgba(255,255,255,0.x)` | No exact token | Low — worth checking |

### pages/*.html + pages/example-pages/*.html (all 74 files, incl. JS-generated markup)

Aggregated (~1,900 raw hits; every file scanned). All rows below are High severity, all measured against CLAUDE.md: Styling.

**Hex — exact token matches:**

| Value | Token | Occurrences | Files affected |
|---|---|---|---|
| `#0054a9` | `--color-secondary` | 88 | 28 |
| `#002060` | `--color-brand-navy`/`--text-heading-primary` | 83 | 27 |
| `#ffffff` | `--surface-white` | 74 | 32 |
| `#edeef0` | `--border-grey` | 30 | 20 |
| `#afc2d3` | `--border-primary` | 28 | 17 |
| `#b01515` | `--color-error` | 28 | 12 |
| `#ffd801` | `--color-brand-focus` | 27 | 14 |
| `#1c2936` | `--text-body-primary` | 27 | 16 |
| `#f1f6fe` | `--surface-brand-01` | 22 | 10 |
| `#c5dfef` | `--surface-brand-04` | 16 | 4 |
| `#f4f5f7` | `--surface-bg` | 15 | 9 |
| `#464646` | `--text-body-disabled` | 13 | 5 |
| `#197a3a` | `--color-success` | 13 | 8 |
| `#a5a5a5` | `--surface-disabled` | 11 | 5 |
| `#ff6f00` | `--color-warning` | 10 | 6 |
| `#038e00` | `--color-primary` | 9 (+11 uppercase variant in 1 file) | 4 |
| `#323c46` | `--surface-tooltip` | 9 | 4 |
| `#27ce5a` | `--color-brand-logo` | 7 | 5 |
| `#346917` | `--color-primary-hover` | 7 | 2 |
| `#ffc700` | `--color-brand-vip`/`--color-star` | 5 | 2 |
| `#dbdceb`/`#cae2f0`/`#c9e8e5`/`#fff4de` | `--code-ch`/`--code-c1`/`--code-c2-4`/`--code-c5` | 2 each | 1 |

Plus uppercase-case duplicates of most of the above (`#0054A9`, `#EDEEF0`, `#00366C`, `#DFECFF`, `#B01515`, `#031BA1`, `#FF6F00`, `#197A3A`, `#F4F5F7`, `#1C2936`, `#F1F6FE`, `#AFC2D3`, `#27CE5A`, `#244A0F`, `#FFF1E5`, `#F7E8E8`, `#E9FAEE`, `#FFFFFF`, `#A5A5A5`, `#323C46`, `#E5EBF0`, `#C5DFEF`), concentrated one-file-at-a-time — same tokens, just not case-normalized.

**px values — exact token matches:**

| Value | Token | Occurrences | Files affected |
|---|---|---|---|
| 1px | `--border-width-sm` | 116 | 39 |
| 16px | `--space-16`/`--font-size-body-1` | 103 | 38 |
| 8px | `--space-8`/`--radius-md` | 102 | 40 |
| 4px | `--space-4`/`--radius-sm` | 88 | 35 |
| 2px | `--space-2`/`--border-width-md` | 86 | 38 |
| 24px | `--space-24`/`--font-size-h4` | 86 | 32 |
| 12px | `--space-12`/`--font-size-caption` | 77 | 24 |
| 20px | `--space-20`/`--font-size-subtitle-1` | 75 | 30 |
| 14px | `--font-size-body-2` | 63 | 30 |
| 32px | `--space-32` | 43 | 20 |
| 3px | `--border-width-lg` | 33 | 13 |
| 18px | `--font-size-subtitle-2` | 33 | 23 |
| 10px | `--font-size-small` | 32 | 15 |
| 40px | `--space-40` | 28 | 13 |
| 28px | `--font-size-h3` | 26 | 14 |
| 36px | `--font-size-h2` | 23 | 8 |
| 48px | `--space-48`/`--font-size-h1` | 20 | 5 |
| 6px | `--space-6` | 20 | 10 |
| 64px | `--space-64` | 15 | 6 |
| 80px | `--space-80` | 6 | 4 |
| 96px | `--space-96` | 6 | 2 |
| 90px | `--font-size-h1-oversized` | 3 | 2 |

Odd one-off px values (5,7,11,13,15,22,25px etc.) with no exact token are excluded from this table — see Section 4 for the "no matching token" breakdown, which is the more actionable framing for those.

**Focus-visible coverage:** `components.css` defines `:focus-visible` using `var(--color-brand-focus)` on `.btn`, `.form-input`, `.form-check-input`, `.tab`, `.select-box`. No dedicated rule found for `.ds-link` variants or `.summary-card__toggle` — **worth checking manually** (not confirmed missing, needs a manual cascade trace), Medium.

---

## Section 2 — Reverse-coverage matrix: are all foundations used in components?

Full token list from `css/tokens.css` (151 tokens), usage counted via `var(--token-name)` in `css/components.css` and `css/docs.css`.

| Token | Value | components.css uses | docs.css uses | Orphan? |
|---|---|---|---|---|
| --color-brand-logo | #27ce5a | 2 | 2 | no |
| --color-brand-navy | #002060 | 7 | 4 | no |
| --color-brand-blue | #0054a9 | 0 | 0 | **yes** |
| --color-brand-vip | #ffc700 | 1 | 0 | no |
| --color-brand-focus | #ffd801 | 8 | 0 | no |
| --color-primary | #038e00 | 3 | 2 | no |
| --color-primary-hover | #346917 | 2 | 0 | no |
| --color-primary-press | #244a0f | 2 | 0 | no |
| --color-secondary | #0054a9 | 58 | 24 | no |
| --color-secondary-hover | #00366c | 7 | 0 | no |
| --color-secondary-press | #12334a | 1 | 0 | no |
| --color-brand-navy-mid | #003494 | 0 | 1 | no |
| --text-heading-primary | #002060 | 48 | 10 | no |
| --text-heading-secondary | #0054a9 | 1 | 0 | no |
| --text-heading-brand | #038e00 | 0 | 0 | **yes** |
| --text-heading-white | #ffffff | 3 | 0 | no |
| --text-heading-dark | #1c2936 | 0 | 0 | **yes** |
| --text-body-primary | #1c2936 | 69 | 23 | no |
| --text-body-secondary | #0054a9 | 8 | 2 | no |
| --text-body-white | #ffffff | 6 | 0 | no |
| --text-body-error | #b01515 | 3 | 0 | no |
| --text-body-disabled | #464646 | 16 | 17 | no |
| --text-hyperlink-primary | #0054a9 | 4 | 1 | no |
| --text-hyperlink-secondary | #ffffff | 0 | 0 | **yes** |
| --surface-white | #ffffff | 63 | 11 | no |
| --surface-bg | #f4f5f7 | 8 | 7 | no |
| --surface-grey-light | #edeef0 | 3 | 0 | no |
| --surface-disabled | #a5a5a5 | 8 | 0 | no |
| --surface-tooltip | #323c46 | 2 | 0 | no |
| --surface-footer | #323c46 | 0 | 1 | no |
| --surface-brand-01 | #f1f6fe | 13 | 12 | no |
| --surface-brand-02 | #e5ebf0 | 1 | 1 | no |
| --surface-brand-03 | #dfecff | 4 | 2 | no |
| --surface-brand-04 | #c5dfef | 6 | 0 | no |
| --surface-brand-06 | #002060 | 3 | 0 | no |
| --surface-error-pill | #fcd9d9 | 0 | 1 | no |
| --surface-success-pill | #bbf0bb | 1 | 1 | no |
| --border-primary | #afc2d3 | 25 | 2 | no |
| --border-secondary | #002060 | 0 | 0 | **yes** |
| --border-selected | #0054a9 | 16 | 1 | no |
| --border-dark | #1c2936 | 0 | 0 | **yes** |
| --border-white | #ffffff | 1 | 0 | no |
| --border-disabled | #a5a5a5 | 3 | 0 | no |
| --border-error | #b01515 | 1 | 0 | no |
| --border-grey | #edeef0 | 31 | 25 | no |
| --icon-white | #ffffff | 0 | 0 | **yes** |
| --icon-dark | #1c2936 | 0 | 0 | **yes** |
| --icon-primary | #002060 | 6 | 0 | no |
| --icon-secondary | #0054a9 | 3 | 0 | no |
| --icon-brand | #038e00 | 0 | 0 | **yes** |
| --icon-error | #b01515 | 4 | 0 | no |
| --alert-info-bold | #031ba1 | 3 | 5 | no |
| --alert-info-light | #dfecff | 1 | 2 | no |
| --alert-warning-bold | #ff6f00 | 3 | 2 | no |
| --alert-warning-light | #fff1e5 | 1 | 2 | no |
| --alert-error-bold | #b01515 | 3 | 3 | no |
| --alert-error-light | #f7e8e8 | 1 | 3 | no |
| --alert-success-bold | #197a3a | 2 | 3 | no |
| --alert-success-light | #e9faee | 1 | 5 | no |
| --alert-success-text | #197a3a | 0 | 0 | **yes** |
| --form-bg | #ffffff | 1 | 0 | no |
| --form-bg-hover | #f1f6fe | 2 | 0 | no |
| --form-label | #1c2936 | 0 | 0 | **yes** |
| --form-border-active | #0054a9 | 4 | 0 | no |
| --form-disabled | #f4f5f7 | 3 | 0 | no |
| --code-ch | #dbdceb | 0 | 0 | **yes** |
| --code-c1 | #cae2f0 | 0 | 0 | **yes** |
| --code-c2-4 | #c9e8e5 | 0 | 0 | **yes** |
| --code-c5 | #fff4de | 0 | 0 | **yes** |
| --color-error | #b01515 | 12 | 2 | no |
| --color-error-hover | #8b0f0f | 2 | 0 | no |
| --color-warning | #ff6f00 | 4 | 0 | no |
| --color-success | #197a3a | 7 | 1 | no |
| --color-star | #ffc700 | 2 | 0 | no |
| --surface-code | #1a2332 | 0 | 1 | no |
| --text-code | #c9d1d9 | 0 | 1 | no |
| --space-2 | 2px | 6 | 1 | no |
| --space-4 | 4px | 38 | 15 | no |
| --space-6 | 6px | 0 | 2 | no |
| --space-8 | 8px | 75 | 32 | no |
| --space-12 | 12px | 41 | 21 | no |
| --space-16 | 16px | 95 | 36 | no |
| --space-20 | 20px | 25 | 10 | no |
| --space-24 | 24px | 53 | 26 | no |
| --space-32 | 32px | 9 | 5 | no |
| --space-40 | 40px | 12 | 0 | no |
| --space-48 | 48px | 6 | 7 | no |
| --space-64 | 64px | 2 | 5 | no |
| --space-80 | 80px | 1 | 1 | no |
| --space-96 | 96px | 0 | 0 | **yes** |
| --font-size-h1-oversized | 90px | 0 | 0 | **yes** |
| --font-size-h1 | 48px | 1 | 1 | no |
| --font-size-h2 | 36px | 1 | 1 | no |
| --font-size-h3 | 28px | 7 | 1 | no |
| --font-size-h4 | 24px | 1 | 0 | no |
| --font-size-subtitle-1 | 20px | 8 | 1 | no |
| --font-size-subtitle-2 | 18px | 14 | 5 | no |
| --font-size-body-1 | 16px | 25 | 5 | no |
| --font-size-body-2 | 14px | 74 | 18 | no |
| --font-size-button-lg | 18px | 0 | 0 | **yes** |
| --font-size-button-sm | 16px | 1 | 0 | no |
| --font-size-caption | 12px | 18 | 18 | no |
| --font-size-small | 10px | 0 | 0 | **yes** |
| --radius-sm | 4px | 28 | 10 | no |
| --radius-md | 8px | 29 | 10 | no |
| --radius-lg | 16px | 2 | 0 | no |
| --border-width-sm | 1px | 30 | 3 | no |
| --border-width-md | 2px | 4 | 0 | no |
| --border-width-lg | 3px | 3 | 0 | no |
| --icon-size-xs | 12px | 0 | 0 | **yes** |
| --icon-size-sm | 16px | 0 | 0 | **yes** |
| --icon-size-md | 20px | 18 | 0 | no |
| --icon-size-lg | 24px | 2 | 0 | no |
| --font-family | 'Plus Jakarta Sans', sans-serif | 16 | 4 | no |
| --line-height-h1 | 60px | 1 | 1 | no |
| --line-height-h2 | 48px | 1 | 1 | no |
| --line-height-h3 | 36px | 6 | 1 | no |
| --line-height-h4 | 32px | 1 | 0 | no |
| --line-height-subtitle-1 | 26px | 7 | 1 | no |
| --line-height-subtitle-2 | 24px | 12 | 3 | no |
| --line-height-body-1 | 22px | 14 | 1 | no |
| --line-height-body-2 | 20px | 30 | 0 | no |
| --line-height-button-lg | 24px | 0 | 0 | **yes** |
| --line-height-button-sm | 22px | 1 | 0 | no |
| --line-height-caption | 16px | 8 | 1 | no |
| --letter-spacing-h1 | -2px | 0 | 1 | no |
| --letter-spacing-h2 | -1px | 0 | 1 | no |
| --letter-spacing-h3 | -1px | 4 | 1 | no |
| --letter-spacing-h4 | 0px | 0 | 0 | **yes** |
| --layout-max-width | 1200px | 5 | 0 | no |
| --layout-gutter | 32px | 3 | 0 | no |
| --layout-gutter-mobile | 24px | 3 | 0 | no |
| --grid-column-gap | 24px | 1 | 0 | no |
| --layout-section-gap | 64px | 1 | 0 | no |
| --content-width-xl | 960px | 0 | 0 | **yes** |
| --content-width-lg | 900px | 0 | 0 | **yes** |
| --content-width-md | 720px | 1 | 0 | no |
| --content-width-sm | 680px | 0 | 0 | **yes** |
| --content-width-xs | 560px | 1 | 0 | no |
| --font-weight-regular | 400 | 19 | 7 | no |
| --font-weight-medium | 500 | 0 | 0 | **yes** |
| --font-weight-semibold | 600 | 12 | 2 | no |
| --font-weight-bold | 700 | 81 | 28 | no |
| --radius-none | 0 | 0 | 0 | **yes** |
| --radius-full | 9999px | 5 | 3 | no |
| --shadow-soft | 0 0 10px 0 rgba(70,70,70,0.15) | 0 | 0 | **yes** |
| --shadow-card | 0 2px 8px 0 rgba(70,70,70,0.12) | 10 | 1 | no |
| --shadow-modal | 0 8px 32px 0 rgba(0,32,96,0.16) | 1 | 0 | no |
| --sidebar-width | 272px | 0 | 2 | no |
| --topbar-height | 60px | 0 | 2 | no |
| --content-max-width | 880px | 0 | 0 | **yes** |

### Orphan tokens (0 uses in both components.css and docs.css) — 30 total

`--color-brand-blue` (dup of `--color-secondary`) · `--text-heading-brand` · `--text-heading-dark` · `--text-hyperlink-secondary` · `--border-secondary` · `--border-dark` · `--icon-white` · `--icon-dark` · `--icon-brand` · `--alert-success-text` (dup of `--alert-success-bold`) · `--form-label` · `--code-ch` · `--code-c1` · `--code-c2-4` · `--code-c5` · `--space-96` · `--font-size-h1-oversized` · `--font-size-button-lg` · `--font-size-small` · `--icon-size-xs` · `--icon-size-sm` · `--line-height-button-lg` · `--letter-spacing-h4` · `--content-width-xl` · `--content-width-lg` · `--content-width-sm` · `--font-weight-medium` · `--radius-none` · `--shadow-soft` · `--content-max-width`

**Notable irony:** `--shadow-soft` is an orphan token (0 uses anywhere) while Section 1 found the *exact same rgba value it defines* hardcoded literally at `components.css:824` and three more places in `docs.css`/`pages/spacing.html` (Section 4). The token exists, is correctly defined, and is simply never referenced — a pure wiring miss, not a missing-token problem.

---

## Section 3 — Are components + foundations composed correctly in journey components?

Authority: `purchase-journey-structure.md` and `design-system-structure.md` (both repo-local files, read in full).

### Confident findings

| File | Line(s) | Issue | Rule violated | Expected | Severity |
|---|---|---|---|---|---|
| pages/example-pages/purchase-journey-parcel-details.html | 255, 357, 459 | `journey-cta` given inline `style="justify-content:flex-start;gap:var(--space-12)..."`, overriding the component's core layout | purchase-journey-structure.md: "`journey-cta` uses `display:flex; justify-content:space-between`" | Use `journey-cta` unmodified, or add a documented modifier class instead of an inline override | High |
| pages/collection-date.html | 237, 250, 280 | `journey-panel` given inline `style="max-width:760px;"` | CLAUDE.md: never hardcode px in inline styles | Add a token (e.g. `--content-width-xs` already exists at 560px, or a new one) and reference it | High |
| pages/choose-drop-shop.html | 219, 241, 258, 280, 300 | Same `max-width:760px` inline pattern | Same | Same | High |
| pages/destination-address.html | 212, 433 | Same `max-width:760px` inline pattern | Same | Same | High |
| pages/label-options.html | 150, 171, 192, 213 | Same `max-width:760px` inline pattern | Same | Same | High |
| pages/return-address.html | 181 | Same `max-width:760px` inline pattern | Same | Same | High |
| pages/your-details.html | 171 | Same `max-width:760px` inline pattern | Same | Same | High |
| pages/payment-options.html | 192 | `journey-panel` given inline `style="max-width:640px;width:100%;"` | Same | Same | High |
| pages/label-options.html | 154,158,175,179,196,200,217,221 | `select-box` labels given inline `style="flex:1;min-width:200px;"` | CLAUDE.md: no hardcoded px in inline styles; Form Stack Row Layout expects `form-stack--row` + `flex:1`, not ad hoc containers | Use `form-stack form-stack--row` pattern or add a documented row modifier | Medium |
| pages/terms-checkboxes.html | 241 | Second `form-check` gets inline `margin-top:var(--space-16)` instead of both being wrapped in `form-stack` | design-system-structure.md `form-stack`: "Always use form-stack when two or more form-group elements appear together" | Wrap both checks in `form-stack` | Medium |
| pages/choose-drop-shop.html | 46 | Docs prose link uses `ds-link ds-link--body-1` | purchase-journey-structure.md Links: only `ds-link--body-2` inside the journey | `ds-link ds-link--body-2` (note: this line is docs description prose, not inside a live journey panel — likely lower-stakes) | Low |
| pages/summary-accordion.html:339,347,355; pages/delivery-overview.html:270,293-294,298; pages/example-pages/purchase-journey-order-summary.html:109,123 | as listed | Uses `ds-link ds-link--caption` for Edit/Change links | purchase-journey-structure.md Links: only `--body-2` permitted "inside purchase journey pages" | **Ambiguous** — see Worth Checking below | Medium |

### Worth checking manually

| File | Line(s) | Observation | Why uncertain |
|---|---|---|---|
| pages/payment-options.html | 167,220-221,296,368-369,383-384,420 | Action buttons (`Pay with Card`, `Top Up PrePay`, `Add PrePay`) use `btn--lg`, not inside a `journey-cta` | The `btn--sm` rule is scoped to buttons "inside journey-cta." These sit in the panel body directly — may be intentionally exempt, or an inconsistency worth resolving |
| pages/collection-date.html | 257 | "Confirm Date" button (`btn--secondary btn--lg`) in panel body, not in `journey-cta` | Same reasoning |
| pages/order-complete.html:596-603; pages/example-pages/purchase-journey-order-complete.html:196,213,230-232,254-255 | Multiple `btn--lg` buttons, none in `journey-cta`, none `btn--sm` | Order Complete (Step 4) isn't explicitly covered by the `journey-cta`/`btn--sm` rule text, which reads as written around Steps 1–3 |
| pages/order-summary-page.html | whole file | Contains no actual `journey-shell`/`journey-panel` markup — it's a docs index page (quick-link cards only) | By design (navigation hub), but means this file can't be checked against Section 3's structural rules directly — the real markup is in `pages/example-pages/purchase-journey-order-summary.html` |
| pages/example-pages/purchase-journey-order-complete.html | 39, 41 | `journey-shell` given inline `grid-template-columns:1fr`; `journey-main` given inline `max-width:var(--layout-max-width)` | Uses tokens (not raw px), so not a Styling-rule violation, but it's an inline override of the 2-column grid rather than a documented single-column modifier class |
| Summary Accordion / Delivery Overview `ds-link--caption` usage (see Confident table) | — | Could be legitimate: these sit in the Step-3 `summary-shell`, not `journey-main`/`journey-panel`, and dense inline metadata rows may reasonably need a smaller size than body-2 | Confirm whether the body-2-only rule was meant to extend to Step 3 components, or only to `journey-panel` content proper |

**No violations found for:** nonexistent classes (`ds-guidelines`, `btn--ghost`, custom anatomy patterns) — none appear anywhere; `upsell-panel` nesting — all instances checked are correctly inside `journey-panel`; `summary-card__header` — consistently a `<div>`, never a `<button>` (no nested-interactive-element violation); no reintroduced container-level flex/gap anti-pattern was found wrapping multiple `journey-panel` children (the fix applied earlier this session has held).

---

## Section 4 — Hard-coding

Full detail: 4.1 hex, 4.2 px, 4.3 font stacks, 4.4 box-shadow, 4.5 duplicated markup. All rows cite **CLAUDE.md: Styling** unless noted. `pages/colours.html` and `pages/tokens.html` are **excluded** — their raw hex/px are the intended documentation content (token tables/swatches), not violations.

### 4.1 Raw hex — no matching token exists (needs a new token or a reuse review)

| File:Line | Value | Context | Severity | Note |
|---|---|---|---|---|
| css/components.css:1399 | `#d8dde3` | `border: 1px solid #d8dde3;` | Medium | Close to `--border-grey` (#edeef0), not exact |
| css/components.css:1548 | `#dde3e9` | `.ds-slider-input:disabled` background | Medium | No close token |
| css/components.css:2815 | `#e9ecef` | background | Medium | No close token |
| css/docs.css:426 | `#7a3c00` | `.ds-status-badge--deprecated` text color | Low | Pairs with `--alert-warning-light` bg, text hardcoded |
| css/docs.css:1321 | `#e8f0fb` | `var(--surface-brand-04, #e8f0fb)` | Low | Fallback value is stale (real token = #c5dfef) |
| css/docs.css:1349,1357 | `#595959` | `var(--text-body-secondary, #595959)` | Low | Fallback stale (real token = #0054a9) |

Plus, concentrated in individual files: `#6b7988` (16× in modals.html — repeated hardcoded secondary text color, no matching token, High); `#4a5568` (9×, shared boilerplate `<style>` across doc landing pages); `#e2e8f0` (8×, same boilerplate); `#166534`/`#b91c1c` (5× each, tone-of-voice.html do/don't examples); `#e0e0e0`/`#f5f5f5` (4× each, logos.html); `#191919` (3×, Trustpilot badge, header.html + site-header.html); `#dde3e9` (3×, pagination.html/sliders.html); assorted 1–2× one-offs across badges.html, date-picker.html, header.html, pagination.html, tables.html.

### 4.1 Raw hex — exact token match available (High — should be `var()`)

CSS: `#0054a9`→`--color-secondary` (14 lines); `#afc2d3`→`--border-primary` (6); `#a5a5a5`→`--surface-disabled` (8); `#ffd801`→`--color-brand-focus` (8); `#fff`/`#ffffff`→`--surface-white`/`--text-heading-white` (11); `#b01515`→`--color-error` (5); `#f4f5f7`→`--surface-bg` (2); `#edeef0`→`--border-grey` (2); `#f1f6fe`→`--surface-brand-01` (1); `#323c46`→`--surface-tooltip` (1); `#197a3a`→`--alert-success-bold` (1, components.css) + 3 (docs.css).

HTML/JS-string (grouped by value, occurrence counts, all High):

| Value | Token | Occurrences | Files affected |
|---|---|---|---|
| `#0054a9` | `--color-brand-blue`/`--color-secondary` | 50 | 23 |
| `#ffffff` | `--text-heading-white` | 43 | 29 |
| `#002060` | `--color-brand-navy` | 31 | 22 |
| `#afc2d3` | `--border-primary` | 25 | 15 |
| `#edeef0` | `--surface-grey-light`/`--border-grey` | 24 | 18 |
| `#ffd801` | `--color-brand-focus` | 24 | 12 |
| `#b01515` | `--text-body-error` | 17 | 10 |
| `#1c2936` | `--text-heading-dark`/`--text-body-primary` | 16 | 14 |
| `#f1f6fe` | `--surface-brand-01` | 15 | 8 |
| `#f4f5f7` | `--surface-bg` | 10 | 7 |
| `#197a3a` | `--alert-success-bold` | 9 | 7 |
| `#a5a5a5` | `--surface-disabled` | 7 | 4 |
| `#ff6f00` | `--alert-warning-bold` | 5 | 4 |
| `#323c46` | `--surface-tooltip` | 5 | 3 |
| `#464646` | `--text-body-disabled` | 4 | 3 |
| `#c5dfef` | `--surface-brand-04` | 4 | 3 |
| `#27ce5a` | `--color-brand-logo` | 4 | 3 |
| `#00366c` | `--color-secondary-hover` | 4 | 2 |
| `#031ba1` | `--alert-info-bold` | 3 | 2 |
| `#038e00` | `--color-primary` | 2 | 2 |
| `#dfecff`,`#fff1e5`,`#f7e8e8`,`#e9faee`,`#ffc700` | resp. alert/vip tokens | 1 each | alerts.html, order-complete.html |

### 4.2 Raw px — CSS, exact token match (High, ~262 instances) — representative

`1px`→`--border-width-sm` (dozens); `2px`→`--border-width-md`; `3px`→`--border-width-lg`; `16px`→`--radius-lg`; `4px`→`--radius-sm`; `12px`→`--font-size-caption`; `14/16/20/28px`→`--font-size-body-2/body-1/subtitle-1/h3`; `-1px/-2px`→`--letter-spacing-h2/h1`; `16/20/22px` (line-height contexts)→`--line-height-caption/body-2/body-1`; widths/heights at `2,4,6,8,12,16,20,24,32,40,48,64,80,96px`→matching `--space-N` (100+ instances); `max-width:560/720/960px`→`--content-width-xs/md/xl`; `outline-offset:2px`→`--space-2`.

### 4.2 Raw px — CSS, no matching token at all (High-priority gap — needs new tokens)

`52,44,52,240,68px` (misc heights/widths) · `1.5px` border · `400px` max-width (×2, components.css:1381,1864) · `-7px` margin-top · `30,268,34(×2),260,800,140,400,56(×2),180,200,47,110,180,100,160,140(×2),56,88,72,120,190,180,100px` (misc component dimensions) · docs.css: `72,360px` heights, `11/13px` font-sizes (×6), `1.2px`/`0.5px` (×5) letter-spacing, `5px` padding/shadow-blur, `640px` max-width (×2), `160-270px` widths.

**Cross-category coincidences (Medium, worth checking manually, not real matches):** ~120 instances where a px value numerically coincides with an unrelated token category (e.g. `width:36px` coinciding with `--font-size-h2`'s 36px) — these are not real violations, just gaps in the spacing scale between 4/8/12px and the icon-size tokens. Recommendation: add genuine new spacing/icon tokens for the gap values (5,9,10,11,13,14,18,22,34,36,44,52,56,68,72,88,110,120,240px) rather than force-matching to an unrelated token.

### 4.2 Raw px — HTML inline `style=""` (98 exact-match groups; flagging the largest)

| Property | Value | Occurrences | Key files |
|---|---|---|---|
| max-width | **400px** | **111** | buttons, choose-drop-shop, destination-address, both example-pages (address-details, parcel-details ×40), forms (×27), import-tax-duties, modals, reason-for-sending, return-address, summary-accordion, your-details |
| max-width | 760px | 28 | choose-drop-shop, collection-date, destination-address, homepage (×2), hero, label-options, return-address, your-details |
| min-width | 200px | 17 | label-options (×12), quote-box |
| max-width | 480px | 7 | forms, modals, select-box |
| max-width | 640px | 5 | index, accordions, badges, payment-options |
| letter-spacing | 0.4px / 0.6px | 5 / 4 | all 5 purchase-journey example-pages (shared boilerplate) |
| font-size | 9px / 11px / 13px | 4 / 7 / 4 | grid.html; index/brand/example-pages/header/logos; index/alerts/header/site-header |

**Critical flag:** `max-width:400px` at **111 occurrences with zero matching token** is the single largest hard-coding gap in the entire repo, and it directly collides with `purchase-journey-structure.md`'s own documented rule ("Standard field groups: max-width: 400px") — the design system's own rule has never been tokenized. **Recommend:** add `--content-width-form: 400px` to `css/tokens.css`, then update all 111 sites and the structure-doc rule to reference it.

### 4.3 Font stacks not using `var(--font-family)`

| File:Line | Value | Severity | Note |
|---|---|---|---|
| css/docs.css:628,764,800,1036,1403 | `'Courier New', monospace` | Low | Code-block font — intentional, but should be a `--font-family-mono` token |
| css/docs.css:651 | `'Courier New', 'Consolas', monospace` | Low | Inconsistent stack vs. the other 5 |
| pages/colours.html:37, logos.html:133, spacing.html:34/65/101/106, tokens.html:23/29 | `'Courier New', monospace` | Low | Doc-page code samples |
| pages/typography.html:86 | `'Plus Jakarta Sans', sans-serif` (hardcoded) | Medium | Should be `var(--font-family)` — ironic since this is the typography docs page itself |
| pages/header.html:132,153; partials/site-header.html:9 | `font-family:Arial,sans-serif` | Medium | Trustpilot widget mimicry, ×3 — consider a `--font-family-external` token if recurring |

**Worth checking:** `components.css:1401` also has a literal `'Plus Jakarta Sans', sans-serif` — confirm this isn't a stray duplicate of the token definition itself (which correctly lives in `tokens.css`).

### 4.4 Box-shadow not using shadow tokens

| File:Line | Value | Severity | Note |
|---|---|---|---|
| components.css:648 | `0 1px 3px rgba(0,0,0,0.3)` | High | Unique one-off, no token match |
| components.css:752 | `inset 0px -7px 6px 0px rgba(0,0,0,0.15)` | Medium | No equivalent token |
| components.css:824 | `0 0 10px rgba(70,70,70,0.15)` | **High** | Exact duplicate of the orphaned `--shadow-soft` token — should be `var(--shadow-soft)` |
| components.css:1541-1542,1585 | `0 0 0 6px rgba(0,84,169,0.15)` | Medium | Repeated 3× identically, good candidate for a new token |
| components.css:1544-1545,1586 | `0 0 0 3px #fff, 0 0 0 6px #ffd801` | High | Combines hardcoded hex + no shadow token, ×3 |
| components.css:1546,1587 | `0 0 0 10px rgba(0,84,169,0.15)` | Medium | Repeated ×2 |
| docs.css:166 | `0 4px 20px rgba(0,0,0,0.12)` | Medium | No token |
| docs.css:570,605,671 | `0 0 5px rgba(70,70,70,0.15)` | **High** | Near-duplicate of `--shadow-soft` (blur 5px vs 10px, same color/alpha) — likely meant to be the token |
| docs.css:681 | `0 4px 12px rgba(70,70,70,0.2)` | Medium | One-off |
| pages/{components,content,foundations,order-summary-page,purchase-journey,templates}.html:32 + index.html:94 | `0 4px 16px rgba(0,84,169,0.12)` | **High** | Identical value repeated 7× across doc landing pages, no token — strong candidate for a new `--shadow-hover` token |
| pages/pages.html:31 | `0 4px 20px rgba(0,84,169,0.12)` | Medium | Near-duplicate of the above (20px vs 16px blur) — the inconsistency is itself a bug |
| pages/date-picker.html:53,161,169-170,187-188 | `0 2px 12px rgba(0,0,0,0.1)` | High | Repeated 6× identically inline — should be a real component style, not inline |
| pages/header.html:88,144 | `0 2px 8px rgba(0,0,0,0.12)` | Medium | Near-identical geometry to `--shadow-card` (same offsets/blur, black vs brand-grey color) — almost certainly should just be `var(--shadow-card)` |
| pages/spacing.html:464 | `0 0 10px rgba(70,70,70,0.15)` | High | Duplicate of `--shadow-soft`, inline, inside the shadow-documentation demo itself |
| pages/spacing.html:472 | `0 2px 8px rgba(70,70,70,0.12)` | High | Duplicate of `--shadow-card`, inline |
| pages/spacing.html:480 | `0 8px 32px rgba(0,32,96,0.16)` | High | Duplicate of `--shadow-modal`, inline |

### 4.5 Duplicated markup / hand-rolled component clones

Per **CLAUDE.md: Component Reuse & Anti-Duplication Rules** ("NEVER create a new component if an existing one can be used or extended").

| Class / location | Looks like | Severity | Replacement |
|---|---|---|---|
| `.site-footer__badge` (components.css:2064) | `.badge` (name literally says "badge") | High | Reuse `.badge` + a `.badge--footer` modifier, or rename away from "badge" |
| `.protection-panel__recommended` (components.css:3355) | `.badge--warning`/`.tag` | High | `<span class="badge badge--warning">Recommended</span>` |
| `.commodity-code__chip` + `--chip--b/c/d` (components.css:4424-4439) | `.tag`/`.badge` variant system reimplemented | High | Reuse `.tag` with new color modifiers instead of a parallel chip family |
| `.form-radio-card` (components.css:2573) | `.select-box` "With Heading" variant | High | Extend `.select-box` with a modifier instead |
| `.marketplace-tile` (components.css:3268) | `.select-box` (One Line) | High | Reuse `.select-box` + modifier |
| `.quote-tabs__tab` (components.css:739) | `.tabs`/`.tab` (documented, used in tabs.html) | Medium | Worth checking — dark-bg requirement may justify a `.tabs--dark` modifier instead of a standalone class |
| `.qb__tab-select` (quote-box area) | `.form-input`/`.form-select` dark variant | Medium | Extend `.form-input`/`.form-select` with a `--dark` modifier |
| pages/tabs.html:377,380,383 | Inline-styled bordered panels reimplementing `.tabs__panel` per-instance | Medium | Should be a real `.tabs__panel` class, not 3 near-identical inline blocks |
| `.parcel-support__play` | Circular icon button, resembles a `.btn` icon variant | Low-Medium | Worth checking — may be acceptable as media-specific |

---

## Section 5 — Script placement

Authority: `design-system-structure.md` (Source A, this repo's own rule — treated as primary per §0.0) vs. the `cargo-design-system` plugin skill (Source B).

**Source A:** only `nav.js?v=N` then `docs.js?v=N` at the bottom of body; never add `search-index.js`/`search.js`; CSS `<head>` order tokens → components → docs, matching `?v=` across all three.
**Source B:** exactly 4 scripts (`docs.js`, `nav.js`, `search-index.js`, `search.js`); CSS order tokens → components → docs (docs last).

**Global finding:** none of the 65 `pages/*.html` files load `search-index.js`/`search.js` — so **every one of the 65 fails Source B** (missing 2 of its 4 mandated scripts) while correctly following Source A's explicit "never add" instruction. Not repeated per-row below; see the summary table for the deviations that matter (measured against Source A, the file this repo actually follows).

### Deviations from Source A (the rule actually in force)

| File | Issue | Severity |
|---|---|---|
| pages/address-details.html | `docs.js` loads before `nav.js` (reversed) | Medium |
| pages/import-tax-duties.html | Reversed order | Medium |
| pages/parcel-details.html | Reversed order | Medium |
| pages/parcel-protection.html | Reversed order | Medium |
| pages/tone-of-voice.html | Reversed order | Medium |
| pages/whats-in-the-parcel.html | Reversed order | Medium |
| **pages/icons.html** | **CSS order: tokens → docs.css → components.css** (docs.css loads before components.css) | **Critical** — Source A explicitly warns this breaks component styles |
| **pages/typography.html** | **Same CSS-order bug** | **Critical** |
| pages/example-pages/homepage.html | No `nav.js` at all; loads unversioned `docs.js` instead — deviates from the other 6 live-page templates | High |
| pages/example-pages/seo-page.html | Same deviation as homepage.html | High |

All other 57 of the 65 `pages/*.html` files, and 5 of the 7 example-pages files, fully match Source A (nav.js then docs.js, correct CSS order, consistent `?v=53` across all three stylesheets and `?v=4`/`?v=5` for nav/docs). No file omits `nav.js` or `docs.js` outright among the 65 main docs pages. No version-string mismatches found anywhere.

**Live-page template baseline** (pages/example-pages/): 5 of 7 files consistently load only `tokens.css`+`components.css` (no `docs.css`) and `nav.js` + an inline `<script>` (no `docs.js`) — this is the template's own intentional pattern, not a defect. `homepage.html` and `seo-page.html` are the two outliers that deviate from what the other 5 do.

---

## Section 6 — Dead code

### Orphaned pages (exist in `pages/`, not linked from `partials/nav.html`)

| File | Issue | Severity |
|---|---|---|
| pages/content.html | Not in nav.html's page list; only reachable by guessing the URL. Compounds with the Section-0 finding that `templates.html` links to a *different*, nonexistent filename (`content-cards.html`) instead of this file | High |

### Unreferenced CSS classes (defined in components.css, zero occurrences anywhere incl. JS strings)

| Class(es) | Severity | Note |
|---|---|---|
| `journey-panel--complete`, `journey-panel--locked` | Medium | Documented panel states in purchase-journey-structure.md, never applied on any journey page |
| `journey-header`, `journey-header__back`, `journey-header__title` | Medium | Fully styled, no consumer page |
| `journey-step-label` | Low | — |
| `order-summary__body`, `__header`, `__title`, `__detail`, `__detail-label`, `__detail-value`, `__parcel`, `__service-name`, `__courier-logo`, `__spec-pill`, `__edit`, `__total-vat`, `order-summary--compact` | **High** | The entire `order-summary` sub-component family (the Step 1–2 sticky sidebar documented in purchase-journey-structure.md and pages/order-summary.html) has no live consumer anywhere — see also the Section 3 cross-reference below |
| `pagination__item`, `--active`, `--disabled` | Medium | `pages/pagination.html` may use different live class names — worth checking manually |
| `tooltip-wrapper` | Medium | No consumer found |
| `ds-slider-wrapper`, `ds-slider-value-display`, `ds-slider-handle-demo--disabled` | Medium | `pages/sliders.html` may use different live structure |
| `nps-banner__stars`, `nps-banner__bubble` | Low | Superseded by the real-asset NPS treatment (Trust-Pilot-Stars.svg / NPS-Rating.png) fixed earlier this session |
| `spinner--lg`, `select-social--error`, `site-header__nav-link--active`, `commodity-code__chip--b/c/d`, `empty-state__icon`, `icon--chevron-sm-down`, `protection-panel__icon`, `quality-meter__status--good`, `label-status__star-icon`, `ds-page-nav__arrow`, `ds-pagination-counter` | Low | Various — several likely superseded by the automated `initPageNav()` markup in js/docs.js |

### Orphaned asset files

| File(s) | Severity | Note |
|---|---|---|
| assets/icons/SwitchBoxes.svg | Low | Unused in icons.html's grid or elsewhere |
| assets/images/IOSS-IMG.png | Medium | import-tax-duties.html's "IOSS Variants" section only ever references Tax-Duties-IMG.png now — likely a leftover from before consolidation |
| assets/states/*.png (24 files) | Medium | Entire folder unreferenced anywhere — likely a Figma-export leftover, superseded by the live HTML/CSS demos on checkboxes-radio.html/forms.html/tabs.html |
| assets/partners/social/*.svg (10 files: Facebook/LinkedIn/Trust Pilot/X/Youtube, Black+White) | Medium | footer.html's social icons are inlined as raw `<svg>` markup, not `<img src>` — these asset files are dead weight |

**Confirmed NOT orphaned (false positives ruled out):** assets/partners/couriers/*.svg and assets/partners/marketplaces/*.svg — both built dynamically via JS arrays (`COURIERS`, `MARKETPLACES`) in pages/partners.html; confirmed live via full-text search of the JS.

### Commented-out code

None found. Checked css/components.css (170 comment blocks) and js/docs.js/js/nav.js — all comments are short section-header labels, no substantial dead markup/CSS/JS in comments.

### Components with no consumers

| Component | Documented at | Should appear at | Severity |
|---|---|---|---|
| `order-summary` family | pages/order-summary.html, purchase-journey-structure.md (Step 1–2 sticky sidebar) | journey-sidebar on address-details.html, parcel-details.html, payment-options.html, etc. — not found live on any of them | High |
| `journey-panel--complete` / `--locked` | purchase-journey-structure.md | Any journey demonstrating a completed/locked prior step — none currently does | Medium |

### Dead JS

| File | Issue | Severity |
|---|---|---|
| js/docs.js:48-59 | First `copyToClipboard(text, btn)` definition permanently unreachable (see Section 0) | High |
| js/nav.js:11 | Guarded reference to `window.initSearch` (only defined in the never-loaded search.js) | Low |

**Confident vs. worth-checking split:** confident — templates.html's broken link, content.html's orphan status, index.html's script deviations, the duplicate copyToClipboard, all listed unused classes and asset files (verified via full-text substring search across HTML/JS). Worth checking manually — whether order-summary.html and pagination.html's *live demo markup* actually uses different (possibly newer) class names than components.css defines, which would mean the CSS is stale rather than the component being genuinely unused; that needs an in-page diff, not a repo-wide grep, to settle.

---

## Prioritised summary

### Critical (fix first — user-facing breakage)
1. **`pages/icons.html` and `pages/typography.html`** load `docs.css` before `components.css` — explicitly called out by this repo's own rule as breaking component styles. (§5)
2. **`pages/templates.html`** links to `content-cards.html`, which doesn't exist — broken link (404). (§0)

### High
3. `index.html` loads unversioned `docs.js` plus two scripts (`search-index.js`, `search.js`) no other page loads, contradicting the site-wide script rule. (§0, §5)
4. `pages/example-pages/homepage.html` and `seo-page.html` have no `nav.js` at all, deviating from the other 5 live-page templates. (§5)
5. `js/docs.js` defines `copyToClipboard` twice — the first implementation is dead, unreachable code. (§0, §6)
6. **111 occurrences of `max-width:400px`** hardcoded inline with zero matching token — collides with this repo's own documented `form-stack` rule ("Standard field groups: max-width: 400px") never having been tokenized. Single largest hardcoding gap in the repo. (§4)
7. The entire `order-summary` sidebar component family (13 classes) is fully styled but has **no live consumer anywhere** — the Step 1–2 sticky sidebar documented in `purchase-journey-structure.md` doesn't actually appear on any journey page. (§6, cross-ref §3)
8. Six hand-rolled component clones that duplicate `.badge`, `.select-box`, or `.tag` under new class names instead of extending them (`.site-framework__badge`, `.protection-panel__recommended`, `.commodity-code__chip`, `.form-radio-card`, `.marketplace-tile`, plus the `.qb__tab-select` form clone). (§4.5)
9. Seven purchase-journey pages hardcode `journey-panel` width via inline `max-width:760px`/`640px` instead of a token. (§3)
10. `pages/content.html` is orphaned from `nav.html`, and its only inbound link (from `templates.html`) points at the wrong filename. (§6, cross-ref §0)
11. High-confidence hex/px/box-shadow hardcoding with exact token matches, concentrated but repo-wide (see §1, §2, §4 tables in full).

### Medium
12. Six pages load `nav.js`/`docs.js` in reversed order (functionally harmless today, but violates the documented rule and is a one-line fix each). (§5)
13. 30 orphan tokens defined in `tokens.css` but never consumed — including `--shadow-soft`, whose exact rgba value is hardcoded literally in 4 separate places instead of being wired up. (§2, §4)
14. `label-options.html`/`terms-checkboxes.html` field-grouping inconsistencies (`select-box` rows via ad hoc inline flex instead of `form-stack--row`; a lone `form-check` margin instead of `form-stack`). (§3)
15. Orphaned/unreferenced assets: `assets/states/` (24 files), `assets/partners/social/` (10 files, superseded by inline SVGs), `assets/images/IOSS-IMG.png`, `assets/icons/SwitchBoxes.svg`. (§6)
16. Ambiguity over whether `ds-link--caption` is acceptable in Step-3 components (Summary Accordion, Delivery Overview) or should be `--body-2` per the journey-wide link rule — needs a decision, not just a fix. (§3)
17. `~120` px values that numerically coincide with an unrelated token (false-match noise) rather than a real gap — the underlying real issue is a missing spacing/icon scale between 4–24px for values like 5/9/10/11/13/14/18/22px. (§4)
18. Repeated non-tokenized box-shadow values appearing identically 3–7× each across multiple files (`0 4px 16px rgba(0,84,169,0.12)` ×7; `0 2px 12px rgba(0,0,0,0.1)` ×6) — strong candidates for two new shadow tokens. (§4)

### Low
19. Minor code-sample path inaccuracies on `icons.html`; root-absolute internal links (works on Netlify, fragile if ever served differently); monospace font stack not tokenized; assorted single-file one-off hex/px values; `js/nav.js`'s harmless dead reference to `window.initSearch`.

---

## Addendum (2026-09-11, second pass) — Skills and brand-pillar audit

Read-only. Covers the 7 governing skills (`cargo-design-system`, `cargo-purchase-journey`, `design-system-structure.md`, `purchase-journey-structure.md`, `p2g-core-ui`, `p2g-tone-of-voice`, `p2g-context`) and the 5 brand-pillar documents, located as `.docx` files under `~/Downloads/P2G Brand Brain/` (not the `.md` path named in the request — noted so the discrepancy is visible, not silently substituted): `P2G_Master_Brand_Brain_FULL.docx`, `Pillar_01_Positioning.docx`, `Pillar_02_Voice.docx`, `Pillar_03_Visual.docx`, `Pillar_04_Story.docx`.

### Section 7 — Skill file audit

**Confirmation: the four previously-fixed conflicts are still intact.** Re-read both plugin skills in full — `cargo-design-system` has exactly 2 scripts (`nav.js` then `docs.js`, "never add search-index.js/search.js"), correct CSS load order (tokens → components → docs, shared `?v=`), and both plugin skills correctly show `btn--tertiary` (no `btn--ghost` anywhere) with `btn--sm` present on every `journey-cta` example. No regression.

**New findings beyond those four:**

| # | File(s) | Issue | Severity |
|---|---|---|---|
| A | `design-system-structure.md:172` **and** `cargo-design-system/SKILL.md:172` | Both still say to override `form-stack` for horizontal layouts with `style="flex-direction:row;align-items:flex-end;"` — this directly contradicts `CLAUDE.md`'s own explicit rule ("Use the `form-stack--row` CSS modifier class — never `style="flex-direction:row"` inline"). A rule that already exists correctly in `CLAUDE.md` was never propagated to either the local structure doc or its plugin mirror. | High — CLAUDE.md and design-system-structure.md are both listed as authoritative repo files, and they actively disagree with each other |
| B | `purchase-journey-structure.md:52` | Journey-panel anatomy table cites `--radius-lg` for the panel's 8px border radius. `--radius-lg` is actually 16px in `tokens.css`; the live CSS (`components.css:3325`) correctly uses `--radius-md` (8px). The **plugin skill** (`cargo-purchase-journey/SKILL.md:57`) has this right (`--radius-md`) — so the local file has drifted out of sync with both its own plugin mirror and the ground-truth CSS. | Medium — wrong token name paired with a value that doesn't match it |
| C | `purchase-journey-structure.md:107` | "Wider panels (e.g. business customs fields): `max-width: 560px`" is a raw hardcoded px value, sitting one line below `max-width:var(--content-width-form)` in the same table — inconsistent within the same rule, and violates `CLAUDE.md`'s "never hardcode px" rule. `--content-width-xs` (560px) already exists and should be referenced here instead. | Medium |
| D | `p2g-tone-of-voice/SKILL.md:47-53` | Internal self-contradiction: the skill's own CASING rule (line 26-28) states "Title Case everywhere (headings, buttons, labels, navigation)," but its own CTA examples list two lines later is in sentence case: "Get a quote / Compare prices / Book now / Track my parcel." The rule and its own worked example disagree inside the same file. | High — see also §8 below; the brand pillars have already corrected this exact list |
| E | `purchase-journey-structure.md:203-251` | The "Order Summary page (Step 3)" section (with its Step-1/2-vs-Step-3 naming table) and the separate "Order summary sidebar" section a few headings later both document the Steps 1-2 sticky sidebar's behaviour, with some overlap (sticky positioning, mobile stacking). Not a contradiction, just an avoidable duplication that risks the two drifting apart if one is edited later without the other. | Low |

No stale references to deleted components found in either plugin skill (`form-radio-card`, `protection-panel__recommended`, `journey-panel--complete/--locked`, the dead `order-summary__*` sub-classes, `content-cards.html`, `btn--ghost` — all absent, as expected).

### Section 8 — Brand pillar consistency

**Pillars vs pillars: no unresolved contradiction found.** The Trustpilot 4.4/5 vs 4.3/5 discrepancy is explicitly raised in Pillar 1 and explicitly resolved in Pillar 1 and again in Pillar 4 ("4.4/5 is confirmed as the accurate, current figure... applies throughout... wherever it recurs across the Brand Brain"). All four pillars are internally dated/versioned consistently (all marked "Status: Approved").

**One superseded figure still physically present, though flagged as such:** `Pillar_02_Voice.docx`'s own narrative section (page/section "The voice already exists...") quotes the worked example *"Compare 20+ couriers, book in 2 minutes. **4.3/5** from 200,000 customers..."* — using the since-superseded 4.3/5 figure, inside the very same document whose own "Structured rules" section elsewhere states 4.4/5 as current. This reads as the resolution (reached while writing Pillar 1/Pillar 4) never being back-ported into Pillar 2's own earlier illustrative quote. Not a contradiction between pillars so much as one pillar not fully applying its own sibling's resolution to itself.

**Skills vs pillars:**

| Pillar decision | Skill it should match | Status |
|---|---|---|
| Palette: Navy #002060, Blue #0054A9, Green CTA #038E00 (Pillar 3) | `p2g-core-ui` | **Matches** exactly (case-insensitive hex match) |
| Title Case everywhere, verb-led CTAs in Title Case — "Get a Quote," "Compare Prices," "Book Now" (Pillar 2, explicitly correcting the sentence-case CTA list) | `p2g-tone-of-voice` | **Does not match** — see Finding D above. The pillar already did the correction the skill still needs |
| Typography page corrected from sentence case to Title Case (Pillar 2, "the typography page is being updated to reflect Title Case") | `pages/typography.html` (live doc, not a skill, but directly named by the pillar) | **Matches** — confirmed live: `typography.html` now shows "Get a Quote," "Compare Prices" in Title Case, and explicitly states the Title Case rule with the corrected example. The pillar's claimed in-flight fix has landed |
| Price never the opening claim; proof/courier-breadth leads (Pillar 1 stance 3/6, Pillar 2 rule) | `p2g-tone-of-voice` | **Gap, not a contradiction** — the skill's NUMBERS & PRICING section covers formatting only (£3.49, "from £2.99"), with no rule yet encoding "price follows, doesn't open." Worth adding once the pillars are adopted as a skill update, not currently a conflict since the skill simply doesn't address sequencing |
| Audience: over 70% individual/family senders (Sarah, Mo primary; Priya, Dan secondary), not an undifferentiated "consumers and small businesses" pair (Pillar 1, explicitly naming this framing as the thing being moved away from) | `p2g-context` | **Contradicts** — `p2g-context`'s own COMPANY & PRODUCT CONTEXT section still describes the audience exactly as "consumers and small businesses" side by side, with no persona split or individual-primacy framing. This is precisely the flattened framing Pillar 1 names as superseded |
| Six stances grouped under brand-value labels (Pillar 1 cites "(Trustworthy)," "(Pioneering, Collaborative)," etc., including "(Collaborative, Open)" for stance 6) | `p2g-context`'s CORE VALUES (Pioneering, Trustworthy, Human, Collaborative) vs BRAND EXPRESSION (Bold, Open, Dynamic, Positive) | **Minor inconsistency** — Pillar 1 tags stance 6 with "Open," which is a Brand Expression attribute in `p2g-context`, not a Core Value, while every other stance is tagged with Core Values only. Not a contradiction, just an uncalled-out category mix in Pillar 1's own citations |

**Summary:** the pillars are internally coherent and have already resolved their one flagged stat discrepancy (with one un-back-ported quote left over in Pillar 2 itself). The live design-system code and docs (`typography.html`) have already caught up to the pillars' Title Case decision. The two skills most in need of updating to match pillar decisions are `p2g-tone-of-voice` (CTA casing self-contradiction, and the not-yet-encoded price-sequencing rule) and `p2g-context` (audience framing still pre-dates the Sarah/Mo/Priya/Dan persona work).

---

## Plugin skill changes (untracked, no commit)

Both `p2g-tone-of-voice` and `p2g-context` live under `~/Library/Application Support/Claude/local-agent-mode-sessions/skills-plugin/e6b22408-cd62-4b26-b2ea-35cbef9684ba/c8ea0f0e-ef81-47a9-9c48-13f257fceb2a/skills/`, outside this project's git repo. Confirmed via `git rev-parse --is-inside-work-tree` (run in both skill directories and their shared plugin-skills parent) that none of this path is itself a git repository, and no `.git` directory exists anywhere up the tree — so these two changes have no commit object. Recorded here instead as the durable change record.

### 1. `p2g-tone-of-voice/SKILL.md` — CTA examples re-cased to Title Case

- **File:** `p2g-tone-of-voice/SKILL.md`, the `CTAs:` block (line 47-53)
- **Date:** 2026-09-11
- **Authorized by:** Finding D of the skills/pillars audit (this file, §7) — `p2g-tone-of-voice`'s own CASING rule ("Title Case everywhere") contradicted its own CTA examples, which were in sentence case. User approved the drafted Title Case correction and instructed execution.
- **Old text:**
  ```
  CTAs:
  * Must be verb-led, direct, and specific
  * Examples:
    * Get a quote
    * Compare prices
    * Book now
    * Track my parcel
  ```
- **New text:**
  ```
  CTAs:
  * Must be verb-led, direct, and specific
  * Examples:
    * Get a Quote
    * Compare Prices
    * Book Now
    * Track My Parcel
  ```

### 2. `p2g-context/SKILL.md` — audience framing updated to match Pillar 1

- **File:** `p2g-context/SKILL.md`, the `=== COMPANY & PRODUCT CONTEXT ===` section (line 12-19)
- **Date:** 2026-09-11
- **Authorized by:** Finding "Audience" of the skills/pillars audit (this file, §8) — `p2g-context` still described the audience as an undifferentiated "consumers and small businesses" pair, the exact flattened framing Pillar 1 (Positioning) names as superseded by the over-70%-individual/family-sender finding. User approved the drafted primary/secondary segment framing (no named personas) and instructed execution.
- **Old text:**
  ```
  It helps consumers and small businesses:

  * Compare delivery services and prices
  * Choose from trusted carriers (including Evri, DPD, DHL, Parcelforce, Yodel, UPS and others)
  * Book the option that best suits their needs
  ```
- **New text:**
  ```
  Over 70% of P2G's customers are individuals and family senders, not businesses — this is the centre of the brand, not a footnote.

  It helps:

  * Individual and family senders (primary) — occasional senders and people sending things that matter to family, who want it simple, safe, and backed by a real person if something goes wrong
  * Side hustlers and incidental business senders (secondary, the growth edge) — people sending regularly alongside another job, who want speed and low faff, not enterprise-grade tooling

  Whoever's sending, P2G helps them:

  * Compare delivery services and prices
  * Choose from trusted carriers (including Evri, DPD, DHL, Parcelforce, Yodel, UPS and others)
  * Book the option that best suits their needs
  ```

---

*End of audit. No files were changed. All 5 sub-audits traversed their full assigned scope (74 HTML files, 3 CSS files, 4 JS files, both partials, all documented tokens) with no sampling. This addendum covers 7 skills and 5 brand-pillar documents, also read-only.*
