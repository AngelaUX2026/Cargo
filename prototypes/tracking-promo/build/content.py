"""
Placeholder copy for the tracking-page promo prototype.

Everything here stands in for fields that will actually live in Contentful —
lengths are realistic (headline ~4-8 words, supporting line ~12-20 words) but
none of this copy is final. Casing follows p2g-tone-of-voice (Title Case for
headings, labels and buttons).
"""

from icons import (
    ICON_PARCEL_TRUCK, ICON_PARCEL_CONFIRM, ICON_DELIVERY_GUARANTEE, ICON_PARCEL, ICON_REWARD,
)

# ---- Tracking status states -------------------------------------------------

STATUS = {
    "out_for_delivery": {
        "icon": ICON_PARCEL_TRUCK(),
        "headline": "Out For Delivery",
        "description": (
            "Your parcel is with the driver and on its way. "
            "It should arrive today between 9am – 6pm."
        ),
        "eta_label": "Estimated Delivery",
        "eta_date": "Today, 14 Sept",
        "eta_time": "By 6:00pm",
    },
    "in_transit": {
        # Headline/description deliberately match "out_for_delivery" verbatim
        # (per Angela, 2026-09-15) — the In-Transit template's distinguishing
        # feature is the gated postcode panel below, not a different status
        # message. Only the icon and ETA date/time still differ.
        "icon": ICON_PARCEL_TRUCK(),
        "headline": "Out For Delivery",
        "description": (
            "Your parcel is with the driver and on its way. "
            "It should arrive today between 9am – 6pm."
        ),
        "eta_label": "Estimated Delivery",
        "eta_date": "Tomorrow, 15 Sept",
        "eta_time": "By 6:00pm",
    },
    "delivered": {
        "icon": ICON_PARCEL_CONFIRM(),
        "headline": "Delivered",
        "description": (
            "Your parcel was delivered today. Thanks for sending with "
            "Parcel2Go, we hope it arrived safely."
        ),
        "eta_label": "Delivered",
        "eta_date": "Today, 15 Sept",
        "eta_time": "At 2:14pm",
    },
}

# ---- Status -> alert colour tone --------------------------------------------
# Drives the tracking-card__eta-box border colour, using the same tone system
# as the real .alert component (info/warning/error/success). Issues, Delays
# and Held At Customs are mapped here so the rule is documented, even though
# only the statuses above have a built page template so far.

STATUS_TONE = {
    "out_for_delivery": "info",
    "in_transit": "info",
    "delivered": "success",
    "issues": "warning",
    "delays": "warning",
    "held_at_customs": "error",
}

# ---- Tracking card reference row --------------------------------------------

REFS = {
    "courier": "Royal Mail Tracked 24",
    "order": "P2G147611741",
    "courier_tracking": "MZ549537487GB",
}

# ---- View-specific action rows ----------------------------------------------
# Recipient: actions that change what happens to the physical delivery.
# Sender: no redirect/neighbour options (they don't control the doorstep) —
# kept to actions relevant to whoever booked the order: chasing the courier
# and getting help with the order itself.

# Redirect/Leave With Neighbour/Contact Courier/Get Help are speculative —
# none of these are real features yet (per Angela, 2026-09-15). The only
# delivery-option actions that actually exist today are Share Tracking
# (every template) and More Details (Recipient only, see show_more_details
# in tracking_card()).
SHARE_TRACKING_LABEL = "Share Tracking"
MORE_DETAILS_LABEL = "More Details"
HIDE_DETAILS_LABEL = "Hide Details"  # swaps in for MORE_DETAILS_LABEL while the panel is open

# ---- "More details" postcode-reveal panel (Recipient template only) --------
# Real feature scope, not "in-transit templates" as before — see
# tracking_card()'s show_more_details param. No longer an .alert — just a
# heading, then the input + CTA underneath (per Angela, 2026-09-15).
#
# Heading kept sentence-case exactly as given, NOT Title Case — flagging
# this against CLAUDE.md's "all visible UI text must be Title Case" rule
# rather than silently either breaking the rule or Title-Casing a full
# instructional sentence ("Enter The Delivery Postcode To Unlock The Full
# Tracking History, From Collection Right Up To Today.") into something
# that reads oddly. Revisit if Angela wants it Title-Cased after all.

GATED_PANEL = {
    "heading": (
        "Enter the delivery postcode to unlock the full tracking history, "
        "from collection right up to today."
    ),
    "placeholder": "Delivery postcode",
    "cta_label": "Show History",
}

# ---- Tracking history (full timeline, sits directly under the tracking card) --
# Structure/visual reference: a screenshot of a UPS-style tracking timeline
# Angela shared (2026-09-15). Content adapted to this page's own story rather
# than copied verbatim — same tracking ref as REFS/courier_tracking above, UK
# Royal Mail locations, and dates consistent with the tracking card's own
# "today = 14 Sept" narrative.
#
# Badge colours follow the REAL documented mapping in pages/badges.html's
# "Status Badges (Real Examples)" section, not the reference screenshot's
# colours: badge--error = a problem (a failed/attempted delivery), badge--info
# = in transit, badge--neutral = pending. That page states outright — "Green
# always means delivered. Amber always means delayed. Red always means a
# problem." — so "Attempted Delivery" (a failed attempt) is red, not navy as
# in the reference image. There's no light/pale badge variant in the real
# system, so "Delivery Scheduled" and "In Transit" both use the same solid
# badge--info rather than the two-tone look in the reference.
#
# This is the timeline for every status EXCEPT "delivered" — it tells the
# "attempted delivery, trying again" story that matches the tracking card's
# Out For Delivery / In Transit headline. The Delivered template needs its
# own version (TRACKING_HISTORY_DELIVERED, below) so the timeline's last
# event actually matches a "Delivered" headline instead of ending on a
# failed attempt — see get_tracking_history().

TRACKING_HISTORY = {
    "title": "Tracking History",
    "intro": "With this order you have 1 parcel(s).",
    "events": [
        {
            "title": (
                "The Receiver Was Not Available For Delivery. We'll Make A "
                "Second Attempt The Next Business Day."
            ),
            "time": "14 Sept, 10:15",
            "location": "London E1",
            "badge_label": "Attempted Delivery",
            "badge_style": "error",
            "active": True,
        },
        {
            "title": "Out For Delivery Today",
            "time": "14 Sept, 07:45",
            "location": "London E1 Delivery Office",
            "badge_label": "Delivery Scheduled",
            "badge_style": "info",
        },
        {
            "title": "Arrived At Local Delivery Office",
            "time": "14 Sept, 06:30",
            "location": "London E1 Mail Centre",
            "badge_label": "In Transit",
            "badge_style": "info",
        },
        {
            "title": "Processed At Royal Mail Distribution Centre",
            "time": "13 Sept, 22:10",
            "location": "Northampton Mail Centre",
            "badge_label": "In Transit",
            "badge_style": "info",
        },
        {
            "title": "Accepted At Post Office",
            "time": "13 Sept, 14:05",
            "location": "Manchester Post Office",
            "badge_label": "In Transit",
            "badge_style": "info",
        },
    ],
    # Revealed by "Show More" — see tracking_history() in components.py.
    "events_more": [
        {
            "title": "Parcel Collected",
            "time": "12 Sept, 09:00",
            "location": "Manchester",
            "badge_label": "In Transit",
            "badge_style": "info",
        },
        {
            "title": "Booking Confirmed",
            "time": "12 Sept, 08:15",
            "location": "Online",
            "badge_label": "Pending",
            "badge_style": "neutral",
        },
    ],
    "local_tracking_cta": "View Local Tracking *",
    "local_tracking_disclaimer": (
        "* To view local tracking you will be taken to a third party "
        "website which has no association with Parcel2Go"
    ),
    "show_more_label": "Show More",
    "show_less_label": "Show Less",
}

# ---- Tracking history — Delivered variant ------------------------------------
# Same shape as TRACKING_HISTORY above, but the story actually ends in a
# successful delivery (matching the tracking card's "Delivered" headline and
# "Today, 15 Sept / At 2:14pm" ETA box) instead of "Attempted Delivery".
# Dates are shifted one day later than the default timeline's, since the
# Delivered template's "today" is 15 Sept where out_for_delivery/in_transit's
# is 14 Sept (see STATUS above).

TRACKING_HISTORY_DELIVERED = {
    "title": "Tracking History",
    "intro": "With this order you have 1 parcel(s).",
    "events": [
        {
            "title": "Delivered",
            "time": "15 Sept, 14:14",
            "location": "London E1",
            "badge_label": "Delivered",
            "badge_style": "success",
            "active": True,
        },
        {
            "title": "Out For Delivery Today",
            "time": "15 Sept, 07:45",
            "location": "London E1 Delivery Office",
            "badge_label": "Delivery Scheduled",
            "badge_style": "info",
        },
        {
            "title": "Arrived At Local Delivery Office",
            "time": "15 Sept, 06:30",
            "location": "London E1 Mail Centre",
            "badge_label": "In Transit",
            "badge_style": "info",
        },
        {
            "title": "Processed At Royal Mail Distribution Centre",
            "time": "14 Sept, 22:10",
            "location": "Northampton Mail Centre",
            "badge_label": "In Transit",
            "badge_style": "info",
        },
        {
            "title": "Accepted At Post Office",
            "time": "14 Sept, 14:05",
            "location": "Manchester Post Office",
            "badge_label": "In Transit",
            "badge_style": "info",
        },
    ],
    "events_more": [
        {
            "title": "Parcel Collected",
            "time": "13 Sept, 09:00",
            "location": "Manchester",
            "badge_label": "In Transit",
            "badge_style": "info",
        },
        {
            "title": "Booking Confirmed",
            "time": "13 Sept, 08:15",
            "location": "Online",
            "badge_label": "Pending",
            "badge_style": "neutral",
        },
    ],
    "local_tracking_cta": "View Local Tracking *",
    "local_tracking_disclaimer": (
        "* To view local tracking you will be taken to a third party "
        "website which has no association with Parcel2Go"
    ),
    "show_more_label": "Show More",
    "show_less_label": "Show Less",
}


def get_tracking_history(status_key):
    """Picks the right timeline dataset for a given tracking status — every
    status shares the default (attempted-delivery) story except "delivered",
    which needs its own ending. See the comments on TRACKING_HISTORY and
    TRACKING_HISTORY_DELIVERED above."""
    if status_key == "delivered":
        return TRACKING_HISTORY_DELIVERED
    return TRACKING_HISTORY

# ---- Promo cards -------------------------------------------------------------
# Order matches the approved decision: Trust leads, then Upsell, then Promo
# code — reassurance outweighs discount messaging on this page.

PROMO_CARDS = {
    "trust": {
        "icon": ICON_DELIVERY_GUARANTEE(),
        "heading": "Backed By Our Delivery Guarantee",
        "body": (
            "If anything goes wrong, our UK-based support team is on hand "
            "every day to help put things right."
        ),
        "cta": {"label": "Learn More", "href": "#", "style": "link"},
    },
    "upsell": {
        "icon": ICON_PARCEL(),
        "heading": "Need To Send Another Parcel?",
        "body": (
            "Get an instant quote and book your next delivery in under two "
            "minutes, with the same trusted couriers."
        ),
        "cta": {"label": "Get A Quote", "href": "#", "style": "secondary"},
    },
    "promo": {
        "icon": ICON_REWARD(),
        "heading": "10% Off Your Next Parcel",
        "body": (
            "New customers only. Applied automatically at checkout, "
            "ends 30 September 2026."
        ),
        "cta": {"label": "Claim Offer", "href": "#", "style": "primary"},
    },
}

PROMO_ORDER = ["trust", "upsell", "promo"]

PROMO_ZONE_EYEBROW = "More For You"
