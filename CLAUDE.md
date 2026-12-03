# Cargo Design System - Claude Rules

@CONTRIBUTING.md
@design-system-structure.md
@purchase-journey-structure.md

## Sole Owner
Angela is the only person working on this repo and verifies every change herself. Follow `CONTRIBUTING.md` (loaded above) before any change: ask before committing or pushing (pushing to `main` goes live), and the one-way rule - Cargo is the source of truth for UI/UX, so changes flow Cargo → brand guides only.

## Default Entry Point
The site opens on the Parcel2Go brand guide (`/` redirects to `/brand/parcel2go/index.html`). The Cargo design system's overview is `design-system/index.html`. When asked to "open the design system", navigate to `http://localhost:8765/design-system/index.html`; for "open the site" or the brand guides, use `http://localhost:8765/`.

## Casing
All visible UI text must use Title Case - headings, buttons, nav links, tab labels, table headers, section titles, and on-page nav. Never sentence case. See the p2g-tone-of-voice skill for the full rule.

## Form Hints
Never add an icon inside a `form-hint` span. Hint text appears as plain text only, no SVG icon prefix.

## Styling
Never use hardcoded hex values or px values directly in component CSS or inline styles. Always reference a token from `css/tokens.css`. If a value doesn't have a token, add one there first.

## Form Stack Row Layout
Every `form-group` inside a row `form-stack` (i.e. `form-stack form-stack--row`) must have `flex:1` so fields fill the container width proportionally. Never use hardcoded pixel widths on individual fields inside a row layout. Use the `form-stack--row` CSS modifier class — never `style="flex-direction:row"` inline — so the responsive column-stack breakpoint (≤480px) applies automatically.

## Purchase Journey CTA Buttons
All buttons inside `journey-cta` must use the `btn--sm` size modifier alongside their variant class. Examples: `btn btn--primary btn--sm`, `btn btn--secondary btn--sm`, `btn btn--tertiary btn--sm`. This applies to all buttons in the journey — Back, Continue, Duplicate Parcel, Add Another Parcel, etc.

## Component Reuse & Anti-Duplication Rules
- NEVER create a new component if an existing one can be used or extended.
- All component styles live in `css/components.css`. Check this file before writing any new CSS classes.
- Before building a new page or section, scan `css/components.css` for matching patterns (buttons, cards, form fields, alerts etc.). If unsure whether something already exists, ask before creating.
- If a variation is needed, add a CSS modifier class to the existing component (e.g. `btn--tertiary`) rather than creating a new standalone class.
