"""
Icons — every icon on the page is the real asset file from the Cargo Design
System's icon library, referenced directly from ../../../assets/icons/
(this prototype now lives inside the design system repo, at
prototypes/tracking-promo/, so it points straight at the real assets/
folder rather than keeping its own copy). Solid navy (#002060) fills at a
fixed 40x40 viewBox, referenced as <img> the same way the design system's
own docs pages do — not recoloured or redrawn.

Exceptions: ICON_LAYERS / ICON_CLOSE, used only by the demo switcher bar,
which is a prototype review tool and deliberately NOT styled from the
design system (see demo-switcher.css).
"""

ASSETS = "../../../assets"


def _img(name, size=24, alt=""):
    return f'<img src="{ASSETS}/icons/{name}.svg" width="{size}" height="{size}" alt="{alt}" style="display:block;">'


# Tracking status icons
ICON_PARCEL_TRUCK = lambda size=28: _img("ParcelTruck", size)  # out for delivery / in transit
ICON_PARCEL_CONFIRM = lambda size=28: _img("ParcelConfirm", size)  # delivered

# Courier tracking number "copy" action
ICON_DUPLICATE = lambda size=16: _img("Duplicate", size)

# Alert / info notice icon
ICON_INFO = lambda size=20: _img("InfoCircle", size)

# Header basket icon
ICON_BASKET = lambda size=24: _img("Basket", size)

# Promo card icons
ICON_DELIVERY_GUARANTEE = lambda size=24: _img("DeliveryGuarantee", size)  # trust/reassurance card
ICON_PARCEL = lambda size=24: _img("Parcel", size)  # upsell/cross-sell card
ICON_REWARD = lambda size=24: _img("Reward", size)  # promo code/discount card


# ── Demo switcher only — not part of the page design, see demo-switcher.css ──

def _stroke_icon(paths, stroke, size, extra=""):
    return (
        f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" '
        f'stroke="{stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" {extra}>'
        f'{paths}</svg>'
    )

ICON_LAYERS = lambda stroke="#ffffff", size=18: _stroke_icon(
    '<path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="M3 13l9 5 9-5"/><path d="M3 18l9 5 9-5"/>', stroke, size)

ICON_CLOSE = lambda stroke="#9aa3ad", size=16: _stroke_icon('<path d="M5 5l14 14M19 5 5 19"/>', stroke, size)
