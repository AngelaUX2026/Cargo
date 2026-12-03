# Design System - Docs Site Rules

Rules for building and editing pages in the Cargo Design System documentation site.

---

## Scripts

Every docs page must include **only** these three scripts at the bottom of `<body>`, in this order:

```html
<script src="../js/nav.js"></script>
<script src="../js/site-header.js"></script>
<script src="../js/docs.js"></script>
```

Never add `search-index.js`, `search.js`, or any other scripts unless explicitly asked.

---

## Site header (shared with the brand guides)

One header runs across the whole site: `js/site-header.js`. It needs only `css/tokens.css`, so the brand guide pages (`brand/parcel2go/` and `brand/smartsend/`: index, story, brand-guide, examples, ad-examples) load it too.

- **Links:** Brand Identity · Our Story · Brand Guide · Example Pages · Ad Examples · Design System, then the Theme dropdown. Below 1100px the links fold into a menu.
- **Theme dropdown:** on a brand guide page it switches brand, opening the same page in the other guide (or its home page). In the design system it re-themes the page in place. The choice is kept for the tab.
- **Themes** are found automatically: every `[data-brand="<id>"]` block in `css/tokens.css` that sets `--brand-name` appears in the dropdown, labelled with that name. A brand with a guide is also listed in `BRAND_GUIDES` at the top of `site-header.js` (`<id>: '/brand/<folder>/'`); a white-label theme (e.g. Evri, DHL) has no guide and appears in the design system only.
- **+ Add Theme:** in the design system the dropdown ends with + Add Theme, which opens the Theme Builder (`/theme-builder/`, unlisted and `noindex`). It never appears on brand guide pages.
- **Logo:** follows the active theme (see Theme-Aware Page Text), so every theme needs a `<brand>-logo-on-dark.svg`.
- Never build another header into a page. Brand guide example pages (`brand/*/example-pages/`) and Cargo example pages keep their own product mock-up headers.
- The site opens on `/brand/parcel2go/`; the design system overview is `/design-system/index.html`. Breadcrumb "Home" links point there.

---

## Stylesheets

Every docs page links the three stylesheets in this order:

```html
<link rel="stylesheet" href="../css/tokens.css">
<link rel="stylesheet" href="../css/components.css">
<link rel="stylesheet" href="../css/docs.css">
```

## Cache versions are automatic

**Never add or bump `?v=N` numbers by hand.** Pages in the repo link stylesheets and scripts without them. On Netlify, `scripts/build.py` stamps every local `.css` / `.js` link in the published copy with a fingerprint of that file's contents (e.g. `tokens.css?v=421b5664`), so a browser fetches a file again exactly when it has changed. Pull requests therefore only show the files that really changed.

- **Preview locally with `python3 scripts/serve.py`** (http://localhost:8765). It switches browser caching off, so every reload shows your latest CSS and JS. A plain `python3 -m http.server` can serve stale files.
- Private prototypes in `prototypes/` keep their own old `?v=` numbers; they aren't published.

---

## Menu and site header are built into each page

On Netlify, `scripts/build.py` (run by `netlify.toml` before publishing) writes `partials/nav.html` into every page's empty `<nav class="ds-sidebar" id="sidebar"></nav>`, with the current page marked active, and replaces `<div id="site-header"></div>` with `partials/site-header.html`. The menu is then part of the page, so it appears instantly. Files in git are not changed, and locally (`localhost:8765`) `nav.js` still downloads the partials.

- Keep the placeholders exactly as written above, so the build can find them.
- Edit the menu only in `partials/nav.html`. Never paste the menu into a page.
- Test the build locally with `python3 scripts/build.py --dry-run` (prints how many pages it would fill).
- **Only the website is published.** The build copies `index.html` and the `design-system`, `pages`, `brand`, `css`, `js`, `assets`, `partials`, `future-concepts` and `theme-builder` folders into `dist/` (`prototypes/` is deliberately private), skipping `.md`, `.docx`, `.py`, `.txt`, `.zip` and `.toml` files. Netlify publishes `dist/`, so Word documents, the audit, CLAUDE.md, the rules docs, the skills and the scripts are never on the live site. A new top-level folder that should be public must be added to `PUBLISH_DIRS` in `scripts/build.py`.

## Sidebar keeps its place

`nav.js` saves the sidebar's scroll position for the browser tab when you leave a page and restores it as soon as the menu is drawn (desktop only), the same technique as Astro Starlight. If there's no saved position, or the menu has changed since, it scrolls the current page's link into view instead. Opening the mobile menu also shows the current page.

- The scrolling element must stay `<div class="ds-sidebar__nav" id="ds-sidebar-nav">` in `partials/nav.html`.
- Never scroll the sidebar from page scripts or reset its `scrollTop`.

---

## Prev/next page navigation (automated)

Every page gets a prev/next nav (`ds-page-nav`) automatically — **never hardcode it**. Add this placeholder as the last element inside `ds-content-body`:

```html
<div id="ds-page-nav-auto"></div>
```

`initPageNav()` in `docs.js` reads the sidebar nav order from `partials/nav.html` after it loads and injects the correct prev/next links into the placeholder at runtime. If the page is not found in any nav group, the placeholder is silently removed.

**To add a new page to the prev/next sequence:** add it to `partials/nav.html` in the correct position under the right section group. No other changes are needed — the prev/next links on all surrounding pages update automatically.

**Never:**
- Hardcode a `<nav class="ds-page-nav">` block in any page
- Manually set `href` values for prev/next
- Place the placeholder outside `ds-content-body`

---

## Page structure

Every component docs page follows this layout exactly:

```html
<div class="ds-content-with-nav">
  <div class="ds-content-body">
    <!-- sections go here -->
  </div>
  <nav class="ds-on-page-nav" aria-label="On this page">
    <div class="ds-on-page-nav__title">On this page</div>
    <a href="#section-id" class="ds-on-page-nav__link">Section name</a>
  </nav>
</div>
```

The `ds-on-page-nav` is always the **right-hand column** inside `ds-content-with-nav`. Never place it as a block element above or below the content.

---

## Section patterns

### Do / Don't

```html
<div class="ds-do-dont">
  <div class="ds-do-dont__col ds-do-dont__col--do">
    <div class="ds-do-dont__label">Use when</div>
    <ul class="ds-do-dont__list">...</ul>
  </div>
  <div class="ds-do-dont__col ds-do-dont__col--dont">
    <div class="ds-do-dont__label">Do not use when</div>
    <ul class="ds-do-dont__list">...</ul>
  </div>
</div>
```

Never use `ds-guidelines`, `ds-guideline--do`, or `ds-guideline--dont` - those classes do not exist.

### Demo + code block

The `ds-code-block` is always a **separate sibling element after** `ds-demo`. Never nest it inside `ds-demo`.

```html
<div class="ds-demo">
  <div class="ds-demo__canvas" style="background:var(--surface-bg);">
    <!-- live component demo -->
  </div>
  <div class="ds-demo__label">Label text</div>
</div>

<div class="ds-code-block">
  <div class="ds-code-block__header">
    <span class="ds-code-block__lang">HTML</span>
    <button class="ds-code-block__copy" onclick="copyCode(this)">Copy</button>
  </div>
  <pre><code>...escaped HTML...</code></pre>
</div>
```

### Variants with tabs

When a component has multiple variants, use the JS-driven tabbed pattern from `pages/your-details.html`. A single `ds-section#variants` contains all variants - not one section per variant.

The pattern uses:
- `.tag` / `.tag--active` buttons with `data-variant` attributes
- `id="[prefix]-variant-description"` paragraph updated by JS
- `id="[prefix]-demo-canvas"` div updated by JS via `innerHTML`
- `id="[prefix]-demo-code"` element updated by JS via `textContent`
- Inline `<script>` IIFE with `VARIANTS` object, `render()` function, click handlers, and `render('default')` initialiser

### Anatomy and Tokens tables

Every token table on every page uses the Tokens page layout:

- **Colour tokens:** `Token · Value · Swatch · Description`, with the `ds-token-colour-table` class.
- **Everything else** (spacing, radius, type, shadows): `Token · Value · Description`.
- A table that mixes both uses the colour layout and leaves the swatch cell empty on non-colour rows.

```html
<div class="table-wrapper">
  <table class="table ds-token-colour-table">
    <thead><tr><th>Token</th><th>Value</th><th>Swatch</th><th>Description</th></tr></thead>
    <tbody>
      <tr>
        <td><code class="ds-token-name">--color-secondary</code></td>
        <td class="ds-token-value">#0054A9</td>
        <td><span class="ds-token-swatch" style="background:var(--color-secondary);"></span></td>
        <td>Secondary action</td>
      </tr>
    </tbody>
  </table>
</div>
```

- Mark every token name `<code class="ds-token-name">` and every Value cell `class="ds-token-value"`. These give the shared styling (names blue, values grey), click-to-copy, and values that follow the active theme.
- Write hex values in uppercase. Never write a hex value in brackets next to a token name - it goes in the Value column.
- The swatch always uses `var(--token)`, never a hex value.
- A see-through colour names its base token and strength, e.g. Token `--color-white` at 70%, Value `color-mix(in srgb, var(--color-white) 70%, transparent)`, with the same `color-mix()` as the swatch. Never `rgba()`.
- A value with no token yet goes in a row with `<span class="badge badge--neutral">No Token</span>` in the Token column, so it's easy to find and fix.
- Describe the role, never the colour: "Secondary action", not "Secondary action blue".

Never use `ds-anatomy`, `ds-anatomy__list`, or other custom anatomy patterns.

---

## Theming

Cargo supports brand themes. Parcel2Go is the default; any other brand (currently Smart Send) is a block in `css/tokens.css` that only changes token values. A component built from tokens works in every theme automatically - there is never a per-brand version of a component.

### Building a component

- **Semantic tokens only** - `--text-*`, `--surface-*`, `--border-*`, `--icon-*`, `--color-secondary` etc. Never hex, `rgba()` or named colours (`white`): they stay the same in every theme.
- **Avoid the raw tints** (`--tint-brand-*`, `--tint-neutral-*`) in component CSS. They still theme, but skip a theme's role re-points - e.g. `--color-secondary` is navy in Smart Send while `--tint-brand-600` is its blue.
- **Pair every coloured fill with its text token** - `--text-on-primary` on a `--color-primary` fill, `--text-on-secondary` on a `--color-secondary` / `-strong` fill. Never `--text-body-inverse` on a fill: Smart Send's green CTA needs navy text.
- **Transparency** - use `color-mix(in srgb, var(--token) N%, transparent)`, never `rgba()`.
- **Form control borders** (text fields, selects, checkboxes, radios, select boxes, the search box) use `--form-border`, and `--form-border-hover` on hover or mouse focus. Parcel2Go and Smart Send keep their brand-tinted border; **every other theme defaults to neutrals** (`--tint-neutral-400`, hover `--tint-neutral-500`) unless the brand says otherwise. The Theme Builder writes these by default and lets them be changed. The ticked fill of checkboxes and radios stays `--form-border-active`.
- **Overlays:** anything that dims the page behind a layer (Drawer and Modal backdrops, their demos, the mobile menu overlay, and any future lightbox or banner) uses `--surface-overlay`: the darkest neutral (`--tint-neutral-800`) at 50%, the same in every theme. Never `rgba()`, black or a brand colour. Image scrims (shading on a photo so text stays readable) are a separate job and don't use it.
- **Secondary and Tertiary CTAs** use `--button-secondary*` and `--button-tertiary*`, which default to `--color-secondary`. The Secondary CTA's text has its own `--button-secondary-text` (defaults to the button colour), and the Primary CTA's text is `--text-on-primary`. A theme can re-point them without changing links or headings.
- **Ticks** use `--color-success` in every theme. Brand green (`--color-primary`, `--color-brand-logo`) is for the CTA and the logo only.
- **Check it in every theme** with the Theme dropdown in the site header before handing over.

### Token sets

Every theme has the same sets, so semantic tokens always have something to point at:

- **Neutral 100-800** - a greyscale, white to near-black.
- **Brand 100-800** - one hue, light to dark.
- Each step darker than the one before. No duplicates, and never a colour from one set placed in the other.
- **Alerts are locked to Parcel2Go's colours in every theme** (decided 22 October 2026): success, warning and error must mean the same thing to a customer whichever brand they use, and the values are contrast-checked. `--alert-info-light` is a fixed value for this reason. The Theme Builder shows them in its preview, for reference, but can't change them. Revisit only if a white-label client needs its own status colours, and contrast-check any change.
- **Shared across brands** (do not override in a theme): status colours, alert backgrounds, the success pill, disabled text, focus ring, VIP gold and courier brand colours (`--courier-*`). The one exception is `--courier-multi` (Multi Courier, the brand's own service), which follows the theme's dark brand colour.
- **Couriers table:** courier tokens are documented in their own Couriers table (Tokens and Promo Panel pages), wrapped in `data-theme-only="parcel2go smartsend parcelmonkey"`. Themes that sell these courier services are listed there; a white-label theme with its own services is left out, so the table hides for it. Every courier in the table has a `promo-panel--<courier>` modifier.

### Adding a brand

The easiest route is the **Theme Builder** (`/theme-builder/`, or + Add Theme in the Theme dropdown): a designer picks the brand colour, button colour, typeface and logos, sees a live preview and the contrast checks, then downloads `theme-<id>.css` and the renamed logo files. It also sets the Primary and Secondary CTA font colours, the Secondary and Tertiary CTAs, and the heading and body text colours (each a step from the brand or neutral scale, defaulting to the mapped tokens), and shows a live preview including the quote box. Claude adds them with the steps below. The Theme Builder only produces files - it never changes the site itself.

**Neutral Colours** (above Typeface) sets the theme's greyscale, step by step, like the brand scale. It starts as the Parcel2Go greys; **Tint With Brand Colour** gives each grey a little of the brand's hue at the same lightness, and **Reset to Parcel2Go Greys** puts them back. Step 100 stays white (every card and page surface), and each step must be darker than the one before. A theme that keeps the Parcel2Go greys writes no neutral overrides. One that changes them writes all eight, and pins `--text-body-disabled` and `--surface-overlay` back to the Parcel2Go values, because disabled text and the overlay are the same in every theme.

**Custom Colour…** ends every colour dropdown in the Theme Builder (Secondary Colour, the CTA button and font colours, Heading, Body and the form borders), for when the generated scale doesn't suit the brand. It shows a picker and hex field below the dropdown; the colour applies to that setting only, the checks still apply, and the theme file writes it as its value with the comment `/* custom colour, not on the brand scale */` (hover and pressed shades are darkened from it). Prefer a brand step where one fits, so the theme stays on its scale.

**Fill From Website** (top of the Theme Builder): enter a client's website and the builder fills in the form from it - name, main brand colour, Primary CTA colour, logo accent, secondary step (the first brand step that passes 4.5:1 on white), Google font and any SVG logo and site icon it finds. Colours are scored by where the site uses them (theme-color tag, brand-named CSS variables, buttons, header, links, logo). A brand colour too light to be step 600 (e.g. yellow) becomes the CTA and accent, and the scale is built from the next colour that fits. A summary lists what was found and what's still to do; every field stays editable and the checks still apply.

- The browser can't read another site directly, so `/api/fetch?url=` reads it: `netlify/functions/fetch-site.mjs` on Netlify and `scripts/serve.py` locally. **Keep the two in step** - same limits (http(s) only, public internet only with every redirect checked, 3 MB, 10 seconds, text and SVG only).
- Sites that block automated visits (e.g. Royal Mail, Parcelforce) or draw everything with JavaScript can't be read; the builder says so and the form is filled by hand.

1. Copy the Smart Send block in `css/tokens.css`, rename the `data-brand` value and change the values.
2. Override only: primitives, `--text-on-*` where fills need dark text, the few semantic tokens that hold a raw value, and any role re-points (e.g. `--color-secondary: var(--tint-brand-800)`). Keep re-points few and commented.
3. Nothing to add for the dropdown: the theme appears once its block sets `--brand-name`. Only if it has a brand guide, add it to `BRAND_GUIDES` in `js/site-header.js`.
4. Check contrast on the Colours page - its badges recalculate for the active theme.
5. Set `--brand-name` and `--brand-logo` in its block (e.g. `--brand-name: "Evri"; --brand-logo: "evri";`) and add its logo files to `assets/logos/`, named by the logo naming convention below, so brand names and logos in the docs follow the theme.
6. If the brand has its own typeface, set `--font-family` in its block and add the font to the Google Fonts `@import` at the top of `tokens.css`. Pages pick up the new name automatically - see below.

### Logo file naming

Logo files in `assets/logos/` are named by where they're used, never by their colours: `<brand>-<type>-<background>.svg`.

| Part | Values |
|------|--------|
| brand | `p2g`, `smartsend`, `parcelmonkey` (matches the theme's `--brand-logo`); a new brand adds its own, e.g. `evri` |
| type | `logo` (main wordmark), `app` (app icon), `vip` |
| background | `on-light` (white or light backgrounds), `on-dark` (dark backgrounds), `mono` (one flat colour, transparent, for photos or coloured backgrounds) |

Examples: `p2g-logo-on-light.svg`, `smartsend-logo-on-dark.svg`, `p2g-app-mono.svg`. Every brand uses the same endings, so `data-theme-logo="logo-on-dark"` finds the right file for any theme. A brand without a version (e.g. no Smart Send VIP logo) keeps the Parcel2Go file.

### Theme-aware page text

Text written into a page does not change with the theme on its own. Wherever a page names something a theme can change, mark it so `docs.js` rewrites it for the active theme:

| Content | Markup |
|---------|--------|
| A brand name that should follow the theme | `<span data-theme-name>Parcel2Go</span>` (shows the theme's `--brand-name` token, e.g. Smart Send; works on example pages too) |
| A logo image and its text alternative | `<img src="../assets/logos/p2g-logo-on-light.svg" alt="Parcel2Go" data-theme-logo="logo-on-light" data-theme-alt="{brand}">` (needs a matching `<--brand-logo>-logo-on-light.svg` file) |
| An aria-label naming the brand | `data-theme-aria-label="{brand} home"` |
| A logo download link | `<a href="../assets/logos/p2g-logo-on-light.svg" download="p2g-logo-on-light.svg" data-theme-logo-link="logo-on-light">` (href and file name follow the brand) |
| Content that only applies to some brands (e.g. VIP, Parcel2Go only) | `data-theme-only="parcel2go"` (space-separated theme ids); hidden in every other theme |
| A typeface name in prose, labels or demos | `<span data-theme-font="name">Plus Jakarta Sans</span>` |
| The Google Fonts import snippet | `<code data-theme-font="import">...</code>` |
| A `font-family` declaration in a code snippet | `<span data-theme-font="family">...</span>` |
| The site header logo | Automatic: `site-header.js` shows the theme's `<--brand-logo>-logo-on-dark.svg` with `--brand-name` as its alt text, and Home goes to the theme's brand guide (Parcel2Go's for a theme without one) |
| A colour value in a token table | `ds-token-value` on a row with one `ds-token-name` (automatic) |
| A colour swatch | `ds-swatch` with `data-token="--token-name"` (automatic) |
| Any other inline value | `<span data-token-value="--token-name">` |
| Example pages opened from the docs (e.g. View Live Page) | Automatic: `nav.js` adds `?theme=<id>` to any link into `example-pages/` as it's used, and a page opened with `?theme=` saves it for the tab, so a new tab opens in the active theme. Parcel2Go adds nothing. A `?theme=` link can also be shared to open a page in a given theme |

Never describe a theme-specific value in prose (e.g. "Plus Jakarta Sans is geometric") - describe the role instead.

### What a theme does not change

Spacing, type sizes, layout and radius are shared by every theme (block 4 of `tokens.css`). Spacing token names hold their value (`--space-16` is 16px), so they must never vary by brand.

---

## Future Concepts

Future Concepts is the design team's archive of ideas - micro-interactions, component changes, patterns and landing page concepts. It lives in its own area, **`/future-concepts/`**, owned by Angela.

- **Unlisted.** It's live, but nothing on the site links to it: not the header, sidebar, search or prev/next. It's reached by its direct address and marked `noindex`. Unlisted is not private - anyone with the address can open it. To add it to the header later, set `SHOW_FUTURE_CONCEPTS = true` in `js/site-header.js`.
- **Archive page** (`future-concepts/index.html`): every concept as a card, newest first, with filters by designer and by type that work together.
- **One page per concept** (`future-concepts/<concept-name>.html`), e.g. `copy-confirmation.html`.
- The six current concepts are fictional samples showing the format.

### Recording a concept

1. **Check it against Cargo first** - tokens only, Title Case, existing components and modifiers reused, every brand theme, accessibility. **If anything clashes, flag it to the designer with suggested fixes and wait for their decision before publishing.** Never silently change or publish a non-compliant design.
2. **Create its page** by copying any concept page in `future-concepts/`, and fill in every block.
3. **Add its card to the top of the archive** grid (newest first), with its type, status, area, summary, author and date, and `data-fc-type` / `data-fc-author` on the card. Add a new designer to the Designer list, and update the counts.
4. Status starts as **Proposed**. Update it only when the design team says so. **Never delete** a concept - Rejected and Shipped stay as history. When a concept ships, update the Guidelines page of the component too.

| Type | Use for |
|------|---------|
| Micro-Interaction | A small motion or feedback moment (e.g. a Copied confirmation) |
| Component Change | A new variant or a change to an existing component |
| Pattern | How components combine to solve a recurring problem (e.g. an empty state) |
| Landing Page | A whole page or page section concept |

| Status | Badge |
|--------|-------|
| Proposed | `badge badge--neutral` |
| In Review | `badge badge--info` |
| Approved | `badge badge--success` |
| Shipped | `badge badge--primary` |
| Rejected | `badge badge--error` |

### Concept page format

Each page is an `article.ds-concept` with an `id` of `concept-YYYY-MM-DD-short-name`, containing in this order:

- `ds-concept__header` - `ds-concept__component` (type · area), `h1.ds-concept__title`, status badge
- `dl.ds-concept__meta` - Author, Role, Date Added (`13 Oct 2026` format), Figma link
- `ds-concept__block` sections with `h2.ds-concept__block-title`: **Current vs Proposed** (two `ds-demo` in `ds-concept__compare`), **Explanation**, **Reasoning**, **What's Changed** (table: Area | Current | Proposed), **Cargo Check** (table: Rule | Result, with Pass / Flagged badges and how any flag was resolved), **Code** (`ds-code-block`)

Record staff names and roles only - never customer data. If a concept needs CSS that doesn't exist yet, add it to the Future Concepts block in `css/docs.css`, scoped under `.ds-concept` so it can never affect live components, and still built from tokens. Move it into `css/components.css` only when the concept ships.

---

## Components - use existing, never create new

Before adding any CSS class, confirm it already exists in `css/components.css`. Common existing patterns that must be used instead of custom classes:

| Need | Use this | Never create |
|------|----------|--------------|
| Group of stacked form fields | `form-stack` wrapping `form-group` elements | Custom gap/margin overrides on individual fields |
| Read-only pre-filled field | `form-input[disabled]` | Custom display class |
| Checkbox with hint | `form-check` + `form-hint` | Custom business/toggle class |
| Optional field label | `form-label__optional` span inside `form-label` | Custom suffix class |
| Warning / info message | `alert alert--warning` / `alert--info` | Custom inline message class |
| Address radio rows | `select-box` (One Line variant) | `select-box--address` or any custom modifier |

### form-stack

Wrap any group of related `form-group` elements in `form-stack` to control spacing between fields. This removes the default `margin-bottom` from each `form-group` inside and replaces it with a consistent `gap: var(--space-16)`.

```html
<div class="form-stack">
  <div class="form-group">
    <label class="form-label" for="field-a">Label</label>
    <input class="form-input" type="text" id="field-a">
  </div>
  <div class="form-group">
    <label class="form-label" for="field-b">Label</label>
    <input class="form-input" type="text" id="field-b">
  </div>
</div>
```

- Always use `form-stack` when two or more `form-group` elements appear together
- For horizontal layouts (e.g. side-by-side selects), use the `form-stack--row` CSS modifier class — never `style="flex-direction:row"` inline — so the responsive column-stack breakpoint (≤480px) applies automatically
- No field in a row gets narrower than `--form-field-min-width` (100px): fields wrap onto the next line instead of squashing. The same rule applies to Quote Box fields (`qb__field`)
- Never add `margin-bottom` to individual `form-group` elements inside a `form-stack`

### Select Box variants

Always use the exact variants documented on `pages/select-box.html`. Never create new modifier classes. The documented variants are:

| Variant | Classes | When to use |
|---------|---------|-------------|
| One Line | `select-box` + `select-box__label` | Simple single-label choice |
| With Heading | `select-box` + `select-box__content` + `select-box__heading` + `select-box__support` | Option with a bold title and a secondary description row |
| Disabled | `select-box select-box--disabled` | Unavailable option |
| Error | `select-box select-box--error` + `select-box__error` | Validation error state |

### Links

Use the `ds-link` component for all hyperlinks and inline navigation. Full documentation at `pages/links.html`.

| Need | Classes | Notes |
|------|---------|-------|
| Single link | `ds-link ds-link--{size}` | Optionally add leading/trailing SVG chevron inside the `<a>` |
| Non-link label | `ds-link ds-link--label ds-link--{size}` | Renders in body colour, no underline, not interactive |
| Grouped links | `ds-links` wrapper + `ds-link` items + `ds-links__sep` dividers | Horizontal by default; add `ds-links--stacked` for vertical |
| Mixed (text + link) | `ds-links` wrapper + `ds-link-plain` for plain segments + `ds-link` for the link | All segments share the same size modifier |

Size modifiers: `ds-link--subtitle` (18px, Single only) · `ds-link--body-1` (16px) · `ds-link--body-2` (14px) · `ds-link--caption` (12px)

Apply the same size modifier to `ds-links__sep` and `ds-link-plain` elements in the same row so font size and line height stay consistent.

### Alert With Action

An alert can carry CTAs in an `alert__actions` row under `alert__body` (documented on `pages/alerts.html`, Alert With Action). Never build the row with inline styles.

- **Maximum two CTAs.** A text link counts as one of the two.
- **Any button type, chosen by what it does:** Primary only when the customer can't continue without acting (keep it rare, as it competes with the page's main CTA); Secondary to amend something; Tertiary to decline or dismiss (Not Now, No Thanks, Cancel).
- **Allowed combinations:** Primary + Secondary, Primary + Tertiary, Secondary + Tertiary, Primary alone, Secondary alone, Tertiary alone, or a button + a text link.
- **Never two of the same weight** (two Primaries or two Secondaries).
- **Text link vs Tertiary:** a text link (`ds-link ds-link--body-2`) goes somewhere, sits flush with the text and can go inside a sentence; a Tertiary button does something in place and carries button padding and height.
- **Never a Tertiary dismiss and the close (X) button on the same alert.**
- **Small buttons only** (`btn--sm`), most important first, on the left. Verb-led labels in Title Case.

### Quote Box

The Quote Box (`pages/quote-box.html`) matches the live parcel2go.com quote box.

- **Send UK to UK:** Send To, Length, Weight. Length and Weight are `qb__trigger` buttons styled as fields (`form-field qb__trigger` with `data-qb-open`); they open the Length and Weight quote drawers (Drawer component, `quote-drawer` content: Select Boxes, a kg field, and Confirm Length / Confirm Weight). The chosen value fills the field.
- **Send Internationally:** Send From, Send To, Length, Width, Height, Weight (Weight last).
- **Multiple Parcels:** Send From, Send To, Quantity (1 to 50) and the "Parcels Are the Same Size and Weight" checkbox (regular weight). Rows are drawn from the Quantity into `qb__parcel-rows` (Length, Width, Height, Weight; numbered 1, 2, 3…, or one `x3` row when ticked). `initQuoteBoxes()` in `docs.js` wires the drawers and rows.
- **Responsive by its own width** (container queries on `.qb`): Default, Compact (≤760px: two fields per row, parcel rows 2 × 2) and Stacked (≤500px: one column, tabs become a select).
