"""
Reusable page components for the tracking-page promo prototype.

Each function returns an HTML string. Nothing here is view-specific beyond
its explicit parameters — the tracking card and the promo card are each
written once and reused across all 8 output pages.
"""

from icons import ICON_BASKET, ICON_DUPLICATE, ICON_LAYERS, ICON_CLOSE
from content import (
    STATUS, STATUS_TONE, REFS, SHARE_TRACKING_LABEL, MORE_DETAILS_LABEL,
    HIDE_DETAILS_LABEL, GATED_PANEL, get_tracking_history, PROMO_CARDS, PROMO_ORDER,
    PROMO_ZONE_EYEBROW,
)

# Drives the three-tier demo switcher: pick a device size, an audience, and
# a variant — (label, filename key) pairs, combined client-side as
# "{audience}-{variant}-{device}.html" (see build.py). Audience and variant
# are independent axes (per Angela, 2026-09-16) — any combination is a real
# built page, e.g. Sender + Delivered. DEMO_VARIANTS is deliberately the
# group expected to grow (Angela: "this one I may add to").
DEMO_DEVICES = [("Desktop", "desktop"), ("Mobile", "mobile")]
DEMO_AUDIENCES = [("Recipient", "recipient"), ("Sender", "sender")]
DEMO_VARIANTS = [("In-Transit", "in-transit"), ("Delivered", "delivered"), ("Promo", "promo")]


def _parse_current(filename):
    """Split 'recipient-delivered-desktop.html' into
    ('recipient', 'delivered', 'desktop')."""
    if not filename:
        return None, None, None
    for _, device in DEMO_DEVICES:
        suffix = f"-{device}.html"
        if filename.endswith(suffix):
            rest = filename[: -len(suffix)]
            for _, audience in DEMO_AUDIENCES:
                prefix = f"{audience}-"
                if rest.startswith(prefix):
                    return audience, rest[len(prefix):], device
            return None, None, device
    return None, None, None


# Real nav, straight from the Cargo Design System header doc — "Track a
# Parcel" marked active since every one of these templates is a tracking page.
HEADER_NAV_LINKS = [
    ("Smart Send", False),
    ("Get a Quote", False),
    ("Services", False),
    ("Track a Parcel", True),
    ("Seller Hub", False),
    ("Help", False),
    ("My Account", False),
]


def header(breakpoint):
    """The 'Default' variant of the real Cargo Design System header
    component (pages/header.html): wordmark + nav + basket + Sign In on
    desktop; app mark + basket + Sign In + hamburger (nav collapsed) on
    mobile. Structure and classes copied verbatim from that doc."""
    mobile = breakpoint == "mobile"

    if mobile:
        logo = '<img src="../../../assets/logos/p2g-app-on-light.svg" width="36" height="36" alt="Parcel2Go">'
        nav_html = ""
        hamburger_html = (
            '<button class="site-header__hamburger" aria-label="Open menu" aria-expanded="false">'
            '<span></span><span></span><span></span></button>'
        )
    else:
        logo = '<img src="../../../assets/logos/p2g-logo-on-light.svg" alt="Parcel2Go" style="height:40px;">'
        links = "\n        ".join(
            f'<a href="#" class="site-header__nav-link{" site-header__nav-link--active" if active else ""}">{label}</a>'
            for label, active in HEADER_NAV_LINKS
        )
        nav_html = f'<nav class="site-header__nav" aria-label="Main navigation">\n        {links}\n      </nav>'
        hamburger_html = ""

    header_cls = "site-header site-header--mobile" if mobile else "site-header"

    return f"""
  <header class="{header_cls}">
    <a href="#" class="site-header__logo" aria-label="Parcel2Go home">{logo}</a>
    {nav_html}
    <div class="site-header__actions">
      <a href="#" class="site-header__basket" aria-label="Basket">{ICON_BASKET()}</a>
      <a href="#" class="btn btn--primary btn--lg">Sign In</a>
      {hamburger_html}
    </div>
  </header>"""


def footer(breakpoint):
    """Placeholder only — stands in for the real (much larger) .site-footer
    component, out of scope per the brief ("existing footer, unchanged").
    Deliberately named .proto-footer so it can't collide with the real
    .site-footer class when this page merges in."""
    cls = "desktop" if breakpoint == "desktop" else "mobile"
    return f"""
  <footer class="proto-footer">
    <div class="proto-footer__inner proto-footer__inner--{cls}">
      <div class="proto-footer__logo">Parcel2go</div>
      <div class="proto-footer__note">Existing footer content continues, unchanged</div>
    </div>
  </footer>"""


def _gated_panel():
    """Plain heading + postcode field + CTA — no alert/card chrome (per
    Angela, 2026-09-15). Hidden by default; revealed by clicking More
    Details (see tracking_card()). Heading reuses the real .subtitle-2
    utility class rather than a bespoke heading style. The Show History
    button also reveals the Tracking History section below (see
    tracking_history()'s gated param) — data-show-history-trigger is what
    that section's own script hooks into."""
    g = GATED_PANEL
    return f"""
        <div class="tracking-card__postcode" data-more-details-panel hidden>
          <p class="subtitle-2 tracking-card__postcode-heading">{g['heading']}</p>
          <div class="tracking-card__postcode-form">
            <input class="form-input" type="text" placeholder="{g['placeholder']}">
            <button class="btn btn--secondary btn--lg" data-show-history-trigger>{g['cta_label']}</button>
          </div>
        </div>"""


def tracking_card(status_key, breakpoint, show_more_details=False):
    """status_key: key into content.STATUS. show_more_details: Recipient
    template only (per Angela, 2026-09-15) — adds the More Details button,
    which reveals the postcode panel on click. Every other template gets
    Share Tracking only; the postcode feature isn't scoped for them yet."""
    s = STATUS[status_key]
    mobile = breakpoint == "mobile"
    card_cls = "tracking-card tracking-card--mobile" if mobile else "tracking-card"

    tone = STATUS_TONE[status_key]
    eta_box_cls = f"tracking-card__eta-box tracking-card__eta-box--{tone}"

    actions_html = f'<button class="btn btn--secondary btn--sm">{SHARE_TRACKING_LABEL}</button>'
    gated_html = ""
    toggle_script = ""
    if show_more_details:
        actions_html += (
            f'\n          <button class="btn btn--secondary btn--sm" '
            f'data-more-details-toggle>{MORE_DETAILS_LABEL}</button>'
        )
        gated_html = _gated_panel()
        toggle_script = f"""
  <script>
  (function () {{
    var btn = document.querySelector('[data-more-details-toggle]');
    var panel = document.querySelector('[data-more-details-panel]');
    if (!btn || !panel) return;
    btn.addEventListener('click', function () {{
      var wasHidden = panel.hidden;
      panel.hidden = !wasHidden;
      btn.textContent = wasHidden ? '{HIDE_DETAILS_LABEL}' : '{MORE_DETAILS_LABEL}';
    }});
  }})();
  </script>"""

    return f"""
    <section class="{card_cls}">
      <div class="tracking-card__refs">
        <div class="tracking-card__courier">
          <img class="tracking-card__courier-logo" src="../../../assets/partners/couriers/Royal%20Mail.svg" alt="Royal Mail">
          <div>
            <div class="tracking-card__ref-label">Courier</div>
            <div class="tracking-card__ref-value">{REFS['courier']}</div>
          </div>
        </div>
        <div class="tracking-card__refs-secondary">
          <div>
            <div class="tracking-card__ref-label">Order</div>
            <div class="tracking-card__ref-value">{REFS['order']}</div>
          </div>
          <div>
            <div class="tracking-card__ref-label">Courier Tracking</div>
            <div class="tracking-card__ref-value tracking-card__ref-value--copy">
              <span>{REFS['courier_tracking']}</span>
              {ICON_DUPLICATE()}
            </div>
          </div>
        </div>
      </div>

      <div class="tracking-card__divider"></div>

      <div class="tracking-card__status">
        <div class="tracking-card__status-icon">{s['icon']}</div>
        <div class="tracking-card__status-body">
          <h1 class="tracking-card__headline">{s['headline']}</h1>
          <p class="tracking-card__description">{s['description']}</p>
        </div>
        <div class="{eta_box_cls}">
          <div class="tracking-card__ref-label">{s['eta_label']}</div>
          <div class="tracking-card__eta-date">{s['eta_date']}</div>
          <div class="tracking-card__eta-time">{s['eta_time']}</div>
        </div>
      </div>

      <div class="tracking-card__divider"></div>

      <div>
        <div class="tracking-card__actions">
          {actions_html}
        </div>
      </div>

      {gated_html}
    </section>{toggle_script}"""


def _tracking_event(event, hideable=False):
    """One row in the tracking history timeline. hideable=True marks the
    "Show More" rows — starts hidden, toggled in tracking_history()."""
    active_cls = " tracking-history__event--active" if event.get("active") else ""
    attrs = " data-history-more-item hidden" if hideable else ""
    return f"""
        <li class="tracking-history__event{active_cls}"{attrs}>
          <span class="tracking-history__dot"></span>
          <div class="tracking-history__event-body">
            <p class="tracking-history__event-title">{event['title']}</p>
            <p class="tracking-history__event-meta">{event['time']} &middot; {event['location']}</p>
          </div>
          <span class="badge badge--{event['badge_style']}">{event['badge_label']}</span>
        </li>"""


def tracking_history(status_key, breakpoint, gated=False):
    """New section, directly under the tracking card — the full tracking
    timeline. Structural/visual reference: a tracking-page screenshot Angela
    shared (2026-09-15); content adapted to this page's own story, and badge
    colours corrected to the REAL documented mapping in pages/badges.html's
    "Status Badges (Real Examples)" section rather than the reference
    image's colours (see the comment on content.TRACKING_HISTORY).

    status_key picks the right timeline via content.get_tracking_history() —
    the Delivered template needs its own version so the last event is an
    actual delivery, not "Attempted Delivery" (per Angela, 2026-09-15).

    gated=True (Recipient only, per Angela 2026-09-15): the whole section
    starts hidden and is revealed by clicking Show History inside the
    postcode panel (see _gated_panel()'s data-show-history-trigger). Reuses
    the same show_more_details flag as tracking_card(), since postcode and
    "the full history behind it" are the same feature and currently only
    ever appear together."""
    h = get_tracking_history(status_key)
    mobile = breakpoint == "mobile"
    section_cls = "tracking-history tracking-history--mobile" if mobile else "tracking-history"
    gated_attrs = " data-tracking-history hidden" if gated else ""

    events_html = "\n        ".join(_tracking_event(e) for e in h["events"])
    more_events_html = "\n        ".join(
        _tracking_event(e, hideable=True) for e in h["events_more"]
    )

    reveal_script = ""
    if gated:
        reveal_script = """
    <script>
    (function () {
      var trigger = document.querySelector('[data-show-history-trigger]');
      var section = document.querySelector('[data-tracking-history]');
      if (!trigger || !section) return;
      trigger.addEventListener('click', function () { section.hidden = false; });
    })();
    </script>"""

    return f"""
    <section class="{section_cls}"{gated_attrs}>
      <h2 class="h3">{h['title']}</h2>
      <p class="tracking-history__intro">{h['intro']}</p>
      <div class="tracking-history__ref">
        <span>{REFS['courier_tracking']}</span>
        {ICON_DUPLICATE()}
      </div>

      <ol class="tracking-history__timeline">
        {events_html}
        {more_events_html}
      </ol>

      <button class="ds-link ds-link--body-2 tracking-history__more" type="button" data-history-more-toggle>{h['show_more_label']}</button>

      <div class="tracking-history__footer">
        <button class="btn btn--secondary btn--lg">{h['local_tracking_cta']}</button>
        <p class="tracking-history__disclaimer">{h['local_tracking_disclaimer']}</p>
      </div>
    </section>
    <script>
    (function () {{
      var btn = document.querySelector('[data-history-more-toggle]');
      var items = Array.prototype.slice.call(document.querySelectorAll('[data-history-more-item]'));
      if (!btn || !items.length) return;
      btn.addEventListener('click', function () {{
        var willShow = items[0].hidden;
        items.forEach(function (li) {{ li.hidden = !willShow; }});
        btn.textContent = willShow ? '{h["show_less_label"]}' : '{h["show_more_label"]}';
      }});
    }})();
    </script>{reveal_script}"""


def promo_card(card_key, breakpoint):
    """Vertical card layout — icon, then heading, then body, then CTA — laid
    out as a 3-column grid by promo_zone() (see .promo-stack in
    prototype.css). Replaced the original horizontal-row layout (Angela,
    2026-09-16, after comparing both side by side)."""
    c = PROMO_CARDS[card_key]
    mobile = breakpoint == "mobile"
    card_cls = "promo-card promo-card--mobile" if mobile else "promo-card"

    cta = c["cta"]
    if cta["style"] == "link":
        cta_html = f'<a href="{cta["href"]}" class="ds-link ds-link--body-2 promo-card__cta">{cta["label"]} &rarr;</a>'
    else:
        btn_cls = "btn--primary" if cta["style"] == "primary" else "btn--secondary"
        cta_html = f'<button class="btn {btn_cls} btn--sm promo-card__cta">{cta["label"]}</button>'

    return f"""
        <div class="{card_cls}">
          <div class="promo-card__icon">{c['icon']}</div>
          <div class="promo-card__body">
            <div class="promo-card__heading">{c['heading']}</div>
            <div class="promo-card__text">{c['body']}</div>
          </div>
          {cta_html}
        </div>"""


def promo_zone(card_keys, breakpoint):
    cards_html = "\n".join(promo_card(k, breakpoint) for k in card_keys)
    return f"""
    <section class="promo-zone">
      <div class="caption eyebrow">{PROMO_ZONE_EYEBROW}</div>
      <div class="promo-stack">
        {cards_html}
      </div>
    </section>"""


def demo_switcher(current_filename):
    """Sticky bar pinned to the top of the page for jumping between all 12
    templates while demoing. Three independent tiers — device, audience,
    variant — combined client-side as "{audience}-{variant}-{device}.html"
    (see build.py). Changing any one tier keeps the other two as they are
    (e.g. Sender/Delivered/Desktop -> click Mobile -> Sender/Delivered/Mobile,
    no second click needed). Audience reuses the device tier's segmented-
    control look (both are simple binary toggles); variant reuses the old
    pill-link-list look, since it's the group expected to grow ("this one I
    may add to" — Angela, 2026-09-16). Deliberately styled off-brand and
    placed above the real site header (see demo-switcher.css) — a review
    tool, not part of the page design."""

    current_audience, current_variant, current_device = _parse_current(current_filename)

    device_buttons = "\n      ".join(
        f'<button type="button" class="demo-switcher-bar__device" data-device="{key}">{label}</button>'
        for label, key in DEMO_DEVICES
    )
    audience_buttons = "\n      ".join(
        f'<button type="button" class="demo-switcher-bar__device" data-audience="{key}">{label}</button>'
        for label, key in DEMO_AUDIENCES
    )
    variant_links = "\n      ".join(
        f'<a class="demo-switcher-bar__link" data-variant="{key}" href="#">{label}</a>'
        for label, key in DEMO_VARIANTS
    )

    return f"""
  <div class="demo-switcher-bar" data-demo-bar data-current-audience="{current_audience or ''}" data-current-variant="{current_variant or ''}" data-current-device="{current_device or ''}">
    <span class="demo-switcher-bar__label">{ICON_LAYERS(size=14)} Demo</span>
    <span class="demo-switcher-bar__divider"></span>
    <div class="demo-switcher-bar__devices" data-demo-devices>
      {device_buttons}
    </div>
    <span class="demo-switcher-bar__divider"></span>
    <div class="demo-switcher-bar__devices" data-demo-audiences>
      {audience_buttons}
    </div>
    <span class="demo-switcher-bar__divider"></span>
    <div class="demo-switcher-bar__types" data-demo-variants>
      {variant_links}
    </div>
    <button class="demo-switcher-bar__close" type="button" data-demo-close aria-label="Hide demo bar">{ICON_CLOSE()}</button>
  </div>
  <script>
  (function () {{
    var bar = document.querySelector('[data-demo-bar]');
    if (!bar) return;
    var closeBtn = bar.querySelector('[data-demo-close]');
    var deviceBtns = Array.prototype.slice.call(bar.querySelectorAll('[data-device]'));
    var audienceBtns = Array.prototype.slice.call(bar.querySelectorAll('[data-audience]'));
    var variantLinks = Array.prototype.slice.call(bar.querySelectorAll('[data-variant]'));
    var currentAudience = bar.getAttribute('data-current-audience');
    var currentVariant = bar.getAttribute('data-current-variant');
    var currentDevice = bar.getAttribute('data-current-device') || 'desktop';

    function goTo(audience, variant, device) {{
      if (!audience || !variant) return;
      window.location.href = audience + '-' + variant + '-' + device + '.html';
    }}

    deviceBtns.forEach(function (btn) {{
      var device = btn.getAttribute('data-device');
      btn.classList.toggle('demo-switcher-bar__device--active', device === currentDevice);
      btn.addEventListener('click', function () {{
        if (device === currentDevice) return;
        goTo(currentAudience, currentVariant, device);
      }});
    }});

    audienceBtns.forEach(function (btn) {{
      var audience = btn.getAttribute('data-audience');
      btn.classList.toggle('demo-switcher-bar__device--active', audience === currentAudience);
      btn.addEventListener('click', function () {{
        if (audience === currentAudience) return;
        goTo(audience, currentVariant, currentDevice);
      }});
    }});

    variantLinks.forEach(function (a) {{
      var variant = a.getAttribute('data-variant');
      a.setAttribute('href', currentAudience + '-' + variant + '-' + currentDevice + '.html');
      a.classList.toggle('demo-switcher-bar__link--current', variant === currentVariant);
    }});

    if (closeBtn) closeBtn.addEventListener('click', function () {{ bar.setAttribute('hidden', ''); }});
  }})();
  </script>"""


# Bump whenever prototype.css or demo-switcher.css changes — these static
# pages have no build-time cache busting otherwise. Only applied to this
# prototype's OWN stylesheets; the real tokens.css/components.css are linked
# unversioned since their cache-busting is the design system's own concern,
# not this prototype's to manage.
CSS_VERSION = 6


def page(title, breakpoint, main_html, current_filename=None):
    css_links = (
        # The real thing — this prototype has no copy of its own.
        '<link rel="stylesheet" href="../../../css/tokens.css">\n'
        '  <link rel="stylesheet" href="../../../css/components.css">\n'
        # This prototype's own additions layered on top (new components +
        # the couple of scoped fixes/overrides noted in prototype.css).
        f'  <link rel="stylesheet" href="../css/prototype.css?v={CSS_VERSION}">\n'
        f'  <link rel="stylesheet" href="../css/demo-switcher.css?v={CSS_VERSION}">'
    )
    container_cls = "page-container page-container--desktop" if breakpoint == "desktop" else "page-container page-container--mobile"
    viewport = "width=device-width, initial-scale=1"
    switcher_html = demo_switcher(current_filename) if current_filename else ""

    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>{title}</title>
  <meta name="viewport" content="{viewport}">
  {css_links}
</head>
<body>
  <div class="page-shell">
  {switcher_html}
{header(breakpoint)}
    <main class="{container_cls}">
{main_html}
    </main>
{footer(breakpoint)}
  </div>
</body>
</html>
"""
