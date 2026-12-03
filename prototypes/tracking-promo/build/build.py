"""
Generates the static tracking-page promo templates into ../pages/.

Run: python3 build.py
Output files are fully static HTML — no build step or JS needed to view them.

Templates are the full cross of three axes (per Angela, 2026-09-16):
  - AUDIENCES:  Recipient / Sender    -> which actions show (More Details +
                gated Tracking History is a Recipient-only feature, applied
                consistently across every status, including Delivered)
  - VARIANTS:   In-Transit / Delivered / Promo  -> which status + promo-zone
                layout. "Promo" reuses In-Transit's status copy (they've
                always shared identical copy, see content.STATUS) but shows
                only a single promo card instead of the full three-card zone.
                Extensible — more variants can be added to this list.
  - DEVICES:    Desktop / Mobile

Filenames follow "{audience}-{variant}-{device}.html", e.g.
"recipient-delivered-mobile.html". "Out For Delivery" as a standalone status
has been retired — it was already content-identical to "in_transit", which
is what every "In-Transit" variant page now uses.
"""

import os
from components import tracking_card, tracking_history, promo_zone, page
from content import PROMO_ORDER

OUT_DIR = os.path.join(os.path.dirname(__file__), "..", "pages")

AUDIENCES = [
    dict(key="recipient", title="Recipient", show_more_details=True),
    dict(key="sender", title="Sender", show_more_details=False),
]

VARIANTS = [
    dict(key="in-transit", title="In-Transit", status="in_transit", promo_cards=PROMO_ORDER),
    dict(key="delivered", title="Delivered", status="delivered", promo_cards=PROMO_ORDER),
    dict(key="promo", title="Promo", status="in_transit", promo_cards=["trust"]),
]

DEVICES = [
    dict(key="desktop", title="Desktop"),
    dict(key="mobile", title="Mobile"),
]

TEMPLATES = [
    dict(
        filename=f"{audience['key']}-{variant['key']}-{device['key']}.html",
        title=f"Tracking - {audience['title']} / {variant['title']} ({device['title']})",
        status=variant["status"],
        breakpoint=device["key"],
        show_more_details=audience["show_more_details"],
        promo_cards=variant["promo_cards"],
    )
    for variant in VARIANTS
    for audience in AUDIENCES
    for device in DEVICES
]


def build():
    os.makedirs(OUT_DIR, exist_ok=True)
    for t in TEMPLATES:
        card_html = tracking_card(t["status"], t["breakpoint"], show_more_details=t["show_more_details"])
        history_html = tracking_history(t["status"], t["breakpoint"], gated=t["show_more_details"])
        promo_html = promo_zone(t["promo_cards"], t["breakpoint"])
        main_html = card_html + "\n" + history_html + "\n" + promo_html
        html = page(t["title"], t["breakpoint"], main_html, current_filename=t["filename"])

        out_path = os.path.join(OUT_DIR, t["filename"])
        with open(out_path, "w") as f:
            f.write(html)
        print(f"wrote {t['filename']}")


if __name__ == "__main__":
    build()
