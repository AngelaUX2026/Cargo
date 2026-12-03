---
name: cargo-purchase-journey
description: "Rules for building and editing Cargo Design System purchase journey pages and components. Use whenever creating or editing journey panels, form steps, address or parcel pages, upsell panels, CTA rows, the Step 3 order summary page (summary cards, pricing breakdown, order total), the order summary sidebar, or any page inside the purchase journey flow."
---

# Purchase Journey - Structure Rules

Rules for building and editing purchase journey pages and components.

---

## Page layout

The journey uses a two-column layout at 1200px max-width, based on a 12-column / 24px gutter grid.

```
┌─────────────────────────────────┐ ┌──────────────┐
│  journey-main  (form steps)     │ │journey-sidebar│
│  ~792px (≈ 8 columns)           │ │ 360px fixed  │
└─────────────────────────────────┘ └──────────────┘
```

```html
<div class="journey-layout">
  <div class="journey-shell">
    <main class="journey-main">
      <!-- journey panels stacked here -->
    </main>
    <aside class="journey-sidebar">
      <!-- order summary -->
    </aside>
  </div>
</div>
```

- `journey-layout` - outer page wrapper, `background: var(--surface-bg)`, padding `var(--space-40)` desktop / `var(--space-24)` mobile
- `journey-shell` - `max-width: var(--layout-max-width)`, `grid-template-columns: 1fr 360px`, `gap: var(--space-32)`

**At ≤960px (mobile/tablet):** single column, sidebar moves below main, gap reduces to `var(--space-24)`.

---

## Journey panel

Every form step is wrapped in a `journey-panel`:

```html
<div class="journey-panel">
  <h3 class="journey-panel__heading">Panel title</h3>
  <!-- content -->
</div>
```

| Property | Token | Value |
|----------|-------|-------|
| Background | `--surface-base` | #ffffff |
| Border radius | `--radius-md` | 8px |
| Box shadow | `--shadow-card` | — |
| Padding (desktop) | `--space-32` | 32px |
| Padding (mobile ≤960px) | `--space-24` | 24px |
| Border | `--border-width-sm` solid `--border-subtle` | — |

---

## Typography inside journey panels

These rules apply to content placed inside `journey-panel` - not to form field labels, hints, or input text (those inherit from the form components).

| Element | Token | Size |
|---------|-------|------|
| Panel title (`journey-panel__heading`) | `--font-size-h3` | 28px bold |
| Sub-headings | `--font-size-subtitle-2` | 18px bold |
| Body / descriptive paragraphs | `--font-size-body-2` | 14px |
| Small print / legal / footnotes | `--font-size-caption` | 12px |

---

## Casing rule

Docs site headings, nav links, and buttons (e.g. "Copy", "On this page") follow the casing rules defined in the p2g-tone-of-voice skill. See that skill for the full rule and examples.

---

## Alerts inside journey panels

Use the canonical `alert alert--info` or `alert alert--warning` component. Always add spacing when an alert appears between form sections:

```html
<div class="alert alert--info" role="alert" style="margin-top:var(--space-24);margin-bottom:var(--space-24);">
  <!-- icon + content -->
</div>
```

- `margin-top: var(--space-24)` — separates the alert from content above it
- `margin-bottom: var(--space-24)` — separates the alert from content below it (e.g. a code block or the next form section)
- Never add inline `margin-bottom` to the alert when it is the last element in a panel — the panel's own padding handles the gap

---

## Form fields inside journey panels

Wrap groups of related fields in `form-stack` with a `max-width` constraint:

```html
<div class="form-stack" style="max-width:var(--content-width-form);">
  <div class="form-group">...</div>
  <div class="form-group">...</div>
</div>
```

- Standard field groups: `var(--content-width-form)` (400px)
- Wider panels (e.g. business customs fields): `var(--content-width-xs)` (560px)
- Never add `margin-bottom` to individual `form-group` elements inside a `form-stack`

### Checkbox with hint text (`ds-form-check`)

When a checkbox needs a hint line below the label, use `ds-form-check` instead of `form-check`:

```html
<label class="ds-form-check">
  <input class="form-check-input" type="checkbox" id="field-id">
  <span class="ds-form-check__body">
    <span class="ds-form-check__label">Check this box if the recipient is receiving this for business purposes</span>
    <span class="ds-form-check__hint">This helps us determine what customs information is required.</span>
  </span>
</label>
```

---

## Panel section divider

Use an HR to separate distinct sections within a single journey panel (e.g. between address fields and the business checkbox):

```html
<hr style="border:none;border-top:var(--border-width-sm) solid var(--border-subtle);margin:var(--space-24) 0;">
```

---

## Upsell panel placement

The upsell panel is always nested **inside** the relevant `journey-panel` — never placed as a standalone block after it. It sits after all form fields and before the CTA row:

```html
<div class="journey-panel">
  <h3 class="journey-panel__heading">Delivery details</h3>
  <!-- form fields -->
  <div class="upsell-panel">
    <!-- upsell items -->
  </div>
  <div class="journey-cta">...</div>
</div>
```

---

## Stacking multiple panels

When a journey step contains more than one panel, stack them with `gap: var(--space-24)`. The `journey-main` container already applies this gap automatically.

---

## Journey CTA row

The CTA row sits at the bottom of each panel, inside `journey-panel`:

```html
<div class="journey-cta">
  <a href="#" class="btn btn--tertiary btn--sm">Back</a>
  <button class="btn btn--primary btn--sm">Continue</button>
</div>
```

Every button inside `journey-cta` carries `btn--sm` alongside its variant class — this applies to all buttons in the journey, including secondary actions like Duplicate Parcel (`btn btn--secondary btn--sm`) or Add Another Parcel (`btn btn--secondary btn--sm`), not just Back/Continue.

- `journey-cta` uses `display: flex; justify-content: space-between` — secondary/back action on the left, primary/continue on the right
- `margin-top: var(--space-32)` above the CTA row
- **At mobile:** CTAs stack vertically (full-width buttons, column direction)

---

## Links

All links inside purchase journey pages use `ds-link ds-link--body-2`. Never use a different size modifier within the journey — not `ds-link--body-1`, `ds-link--subtitle`, or `ds-link--caption`.

```html
<!-- Single link -->
<a href="#" class="ds-link ds-link--body-2">Manual entry</a>

<!-- Grouped links -->
<div class="ds-links">
  <a href="#" class="ds-link ds-link--body-2">Manual entry</a>
  <span class="ds-links__sep ds-link--body-2">|</span>
  <a href="#" class="ds-link ds-link--body-2">Use saved address</a>
</div>

<!-- Mixed (plain text + link) -->
<div class="ds-links">
  <span class="ds-link-plain ds-link--body-2">32 x 21 x 10 cm</span>
  <span class="ds-links__sep ds-link--body-2">|</span>
  <a href="#" class="ds-link ds-link--body-2">Edit</a>
</div>
```

---

## Quote Results page (first step)

Quote Results is where the journey starts: the customer compares services and chooses one. It does **not** use `journey-shell`; it uses `quote-layout` inside `journey-layout`, with the filter on the left and results on the right.

```html
<div class="journey-layout">
  <div class="quote-layout">
    <aside class="quote-layout__filter"><!-- quote-filter --></aside>
    <main class="quote-layout__results">
      <div class="quote-layout__bar">
        <h1 class="quote-layout__heading">9 Services Found</h1>
        <button class="btn btn--secondary btn--sm quote-layout__trigger">Customise Results</button>
      </div>
      <!-- quote-promos (Small promo panels), then quote-list of quote-card and promo-panel--banner -->
    </main>
  </div>
</div>
```

- Filter column is `calc(var(--space-80) * 4)` wide. At ≤960px it hides and `quote-layout__trigger` opens the same filter in a `drawer`. `quote-layout--drawer` uses the drawer on desktop too.
- Move the one filter element into the drawer and back - never render two filters, so choices carry over.

| Component | Class | Notes |
|-----------|-------|-------|
| Quote Result Card | `quote-card` | Container-query layout: Default ≥960px, Compact 640-959px, Stacked <640px. Force with `--default`, `--compact`, `--stacked`. Collection and Delivery always stack label over date. Buttons: Book Service / Book & Protect |
| Quote Tags | `quote-tag--promo`, `--warning`, `--social`, `--feature` | Title Case in markup, shown in capitals. Documented on the Badges & Tags page |
| Filter | `quote-filter` | Forms page Select and Unit Input for fields. Each group is a `fieldset` with `quote-filter__legend`. Clear Filter unticks groups only |
| Promo Panel | `card card--content promo-panel` + courier modifier | A Content Card variant (also shown on the Cards page). Small = `card--image-top`, Large = `card--image-left promo-panel--lg`. Services From = `card promo-panel--group` (a `<details>`), Banner = `card card--brand promo-panel--banner`. Title stays 24px; shadow comes from the card (`--shadow-soft`) |

- Show VAT is not live yet: every price box shows the price exc VAT, with the inc VAT price (20% added) underneath in caption text, e.g. `£2.15` then `£2.58 Inc VAT`. Leave the Show VAT toggle out of the live page (`filter({ vatToggle: false })`).
- Promotion tags: `--promo` uses `--color-warning`, `--warning` uses `--color-error`, `--social` uses `--color-success` (contrast fixes to follow).
- Recommended offers above the results use Small promo panels in a `quote-promos` grid: three panels, two when the results column is under 760px, one under 480px (extra panels are hidden, never wrapped). Order them by priority, since the last ones drop first. The Services From variant exists but is not used on the live page.
- Courier colours (`--courier-*`) are only for promo panel brand bands, never for UI. Every partner with a logo in `assets/partners/couriers/` has a token and a `promo-panel--<courier>` modifier (DHL, DPD, Evri, FedEx, InPost, Multi Courier, Parcelforce, Post Office, Royal Mail, UPS, UPS Access Point). Yodel is part of InPost, so it has none.

---

## Order Summary page (Step 3)

Step 3 does **not** use the two-column `journey-shell` layout. It is a single full-width column with no sidebar — the pricing breakdown at the bottom replaces the sticky order summary.

```html
<div class="journey-layout">
  <div class="summary-shell">
    <!-- summary-card per order -->
    <!-- pricing-breakdown -->
    <!-- order-options -->
    <!-- pricing-total -->
    <!-- journey-cta -->
  </div>
</div>
```

### Naming: two different components share the name "Order Summary"

| Thing | Class prefix | Where | Docs |
|-------|--------------|-------|------|
| Sticky sidebar on Steps 1–2 | `order-summary` | `journey-sidebar` | `pages/order-summary.html` (Templates) |
| Full-width Step 3 page | `summary-*` | `summary-shell` | `pages/order-summary-page.html` |

Never mix the two prefixes. If you need a card that wraps an order, use `summary-card` — not `order-summary`.

### Step 3 components

| Component | Class | Notes |
|-----------|-------|-------|
| Summary Accordion | `summary-card` | One per order. Header is a `<div>`, not a button — it holds Edit Parcel, delete, and a separate `summary-card__toggle` |
| Delivery Overview | `delivery-overview` | Icon + label + value + edit link rows |
| Listed Items | `listed-items` | Parcels, Boxes, Pallets variants |
| Inclusions & Extras | `inclusions` | Green tick = included, blue plus = available to add |
| Pricing Breakdown | `pricing-breakdown` | Live Help + itemised charge rows |
| Additional Order Options | `order-options` / `option-row` | Discount Codes and Refer a Friend |
| Order Total | `pricing-total` | Solid blue bar, always inc VAT |

**Never nest interactive elements.** `summary-card__header` must stay a `<div>`. Making it a button silently reflows Edit Parcel, delete, and the toggle out of it — breaking both layout and keyboard order.

---

## Order summary sidebar

The sidebar is sticky (`position: sticky; top: var(--space-24)`) on desktop, static on mobile.

Uses the `order-summary` component. Key rules:
- Always sits in `journey-sidebar`, never inline within `journey-main`
- On mobile (≤960px): `position: static`, renders below all journey panels
- Stacking order on mobile: form panels first, order summary below

---

## Prev/next page navigation (automated)

Purchase journey docs pages use the same automated prev/next nav as Foundations and Components. Add this placeholder as the last element inside `ds-content-body` (or just before `</main>` on overview pages like `address-details.html` and `parcel-details.html` that don't use `ds-content-body`):

```html
<div id="ds-page-nav-auto"></div>
```

The sequence is the full flat order from `partials/nav.html` — both `ds-nav-link` parent pages (Address Details, Parcel Details) and `ds-nav-subitem` child pages flow together in one continuous sequence. To add a new page, add it to `partials/nav.html` in the right position. Never hardcode a `<nav class="ds-page-nav">` block.

---

## Grid reference

Based on 12-column / 24px gutter grid at 1200px:

| Columns | Width |
|---------|-------|
| 1 col | 78px |
| 4 cols (sidebar reference) | 384px |
| 8 cols (main reference) | 792px |
| 12 cols (full width) | 1200px |

Column width formula: `(1200 - 11 × 24) / 12 = 78px`
