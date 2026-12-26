import {
  CHRISTMAS_COUPON_CODE,
  CHRISTMAS_DISCOUNT_PERCENT,
  CHRISTMAS_ENDS_AT,
  CHRISTMAS_MIN_ORDER_INR,
  EVERGREEN_COUPON_CODE,
  EVERGREEN_DISCOUNT_PERCENT,
} from "@/components/ui/promotion";

// Site offers that also apply to custom portraits. The percentage comes off the
// full portrait price, and the 10% deposit is taken on what is left. It is NOT
// sent to WooCommerce as a coupon line: that would discount only the deposit.
// The code and the reduced price are recorded on the order so the team invoices
// the right balance.

export type PortraitDiscount = { code: string; percent: number };

export const findPortraitDiscount = (
  rawCode: string,
  fullPrice: number,
  now: number = Date.now()
): { ok: true; discount: PortraitDiscount } | { ok: false; message: string } => {
  const code = rawCode.trim().toUpperCase();
  if (!code) return { ok: false, message: "Enter a code." };

  if (code === EVERGREEN_COUPON_CODE) {
    return { ok: true, discount: { code, percent: EVERGREEN_DISCOUNT_PERCENT } };
  }
  if (code === CHRISTMAS_COUPON_CODE) {
    if (now >= CHRISTMAS_ENDS_AT) return { ok: false, message: "That code has expired." };
    if (fullPrice < CHRISTMAS_MIN_ORDER_INR) {
      return {
        ok: false,
        message: `${code} works on portraits of ₹${CHRISTMAS_MIN_ORDER_INR.toLocaleString("en-IN")} or more.`,
      };
    }
    return { ok: true, discount: { code, percent: CHRISTMAS_DISCOUNT_PERCENT } };
  }
  return { ok: false, message: "That code isn't valid for custom portraits." };
};
