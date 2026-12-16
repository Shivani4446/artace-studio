// Shared constants for the site-wide offer (PromotionBar + PromotionModal +
// the Samora festive section). Every code here must exist in WooCommerce as
// a percentage coupon, or checkout will reject it.

// Evergreen offer: runs whenever no seasonal campaign is live. A 15%
// percentage coupon with no usage limit.
export const EVERGREEN_COUPON_CODE = "ARTACE15";
export const EVERGREEN_DISCOUNT_PERCENT = 15;

// Christmas 2026: CHRISTMAS26, 26% off orders of ₹5,000 or more, until
// midnight on Christmas Eve, India time. These mirror the WooCommerce coupon
// (expiry 2026-12-25 00:00 IST, minimum spend ₹5,000): change them together,
// or the site advertises a code that checkout refuses.
export const CHRISTMAS_COUPON_CODE = "CHRISTMAS26";
export const CHRISTMAS_DISCOUNT_PERCENT = 26;
export const CHRISTMAS_MIN_ORDER_INR = 5000;
export const CHRISTMAS_ENDS_AT = Date.parse("2026-12-25T00:00:00+05:30");

export type Promotion = {
  kind: "christmas" | "evergreen";
  code: string;
  percent: number;
  /** Epoch ms when the offer ends, or null for the evergreen offer. */
  endsAt: number | null;
};

/** The offer live at `now`: Christmas until it ends, then the evergreen one. */
export const getActivePromotion = (now: number = Date.now()): Promotion =>
  now < CHRISTMAS_ENDS_AT
    ? {
        kind: "christmas",
        code: CHRISTMAS_COUPON_CODE,
        percent: CHRISTMAS_DISCOUNT_PERCENT,
        endsAt: CHRISTMAS_ENDS_AT,
      }
    : {
        kind: "evergreen",
        code: EVERGREEN_COUPON_CODE,
        percent: EVERGREEN_DISCOUNT_PERCENT,
        endsAt: null,
      };

// Fired by the bar's "Get your code" button; the modal listens for it.
export const OPEN_PROMOTION_EVENT = "artace:open-promotion";

// Session flag: the visitor has seen/closed the popup, so it won't auto-open
// again this session (the bar button can still open it).
export const PROMOTION_SEEN_STORAGE_KEY = "hasSeenArtaceOfferModal";
