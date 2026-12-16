"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Gift,
  Lock,
  Plus,
  ShieldCheck,
  Tag,
  Truck,
} from "lucide-react";
import { POINT_VALUE_INR } from "@/lib/rewards/constants";
import { useAuthSession } from "@/components/auth/AuthSessionProvider";
import GuestCheckoutNotice from "@/components/checkout/GuestCheckoutNotice";
import { useCart } from "@/components/cart/CartProvider";
import { writePendingCheckout } from "@/utils/checkout-client";
import { trackBeginCheckout } from "@/utils/gtm";
import ApplyPointsBox from "@/components/checkout/ApplyPointsBox";
import RedeemGiftCardBox from "@/components/checkout/RedeemGiftCardBox";
import {
  calculateGiftFee,
  isEligibleForFreeShipping,
  SAMORA_DEFAULT_ITEM_WEIGHT_GRAMS,
  SAMORA_FREE_SHIPPING_THRESHOLD_INR,
} from "@/lib/samora/pricing";

type CheckoutFormState = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  postcode: string;
  country: string;
  customerNote: string;
};

type CheckoutStage = "idle" | "creating" | "paying" | "verifying";

type RazorpayCheckoutPayload = {
  success?: boolean;
  error?: string;
  orderId?: number;
  orderKey?: string;
  orderNumber?: string;
  total?: string;
  currency?: string;
  razorpay?: {
    keyId: string;
    orderId: string;
    amount: number;
    currency: string;
    name: string;
    description: string;
    prefill?: { name?: string; email?: string; contact?: string };
    notes?: Record<string, string>;
  };
};

type PincodeShippingPayload = {
  serviceable?: boolean;
  message?: string;
  locality?: string;
  estimatedDays?: { min: number; max: number };
  freeShippingEligible?: boolean | null;
  shippingFee?: number | null;
};

type CouponValidationPayload = {
  ok?: boolean;
  message?: string;
  coupon?: {
    code: string;
    amount: string;
    discountType: string;
    description: string;
    freeShipping: boolean;
    minimumAmount: string;
    maximumAmount: string;
    expiresAt: string;
  };
};

type RazorpayHandlerResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayInstance = { open: () => void };

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: { name?: string; email?: string; contact?: string };
  notes?: Record<string, string>;
  theme?: { color?: string };
  modal?: { ondismiss?: () => void };
  handler: (response: RazorpayHandlerResponse) => void | Promise<void>;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

const INITIAL_FORM: CheckoutFormState = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  address1: "",
  address2: "",
  city: "",
  state: "",
  postcode: "",
  country: "IN",
  customerNote: "",
};

const getCheckoutProductId = (id: number | string, woocommerceProductId?: number) => {
  if (typeof woocommerceProductId === "number" && woocommerceProductId > 0) {
    return woocommerceProductId;
  }
  if (typeof id === "number" && id > 0) return id;
  const parsedFromPrefix = Number(String(id).split("-")[0]);
  return Number.isFinite(parsedFromPrefix) && parsedFromPrefix > 0 ? parsedFromPrefix : null;
};

const getPayButtonLabel = (stage: CheckoutStage, isReady: boolean) => {
  if (!isReady) return "Loading Payment...";
  if (stage === "creating") return "Preparing Payment...";
  if (stage === "paying") return "Complete Payment in Razorpay";
  if (stage === "verifying") return "Verifying Payment...";
  return "Pay securely";
};

const formatInr = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

const INPUT_CLASS =
  "h-11 w-full rounded-[10px] border border-[#2b2420]/15 bg-white/70 px-3.5 text-[15px] text-[#2b2420] outline-none transition-colors placeholder:text-[#8a7c68] focus:border-[#c1683d] focus:bg-white";

export default function SamoraCheckoutPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status: authStatus, session, refreshSession } = useAuthSession();
  const { items, itemCount, subtotal, isGiftOrder, giftMessage } = useCart();
  const [form, setForm] = useState<CheckoutFormState>(INITIAL_FORM);
  const [checkoutStage, setCheckoutStage] = useState<CheckoutStage>("idle");
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isRazorpayReady, setIsRazorpayReady] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<CouponValidationPayload["coupon"] | null>(null);
  const [shippingQuote, setShippingQuote] = useState<PincodeShippingPayload | null>(null);
  const [isCheckingShipping, setIsCheckingShipping] = useState(false);
  // Artace Rewards + Gift Cards — same shared ledgers/session as the main
  // Artace checkout, now formally extended to Samora too (points already
  // earned on Samora orders regardless; this adds the redemption UI, and lets
  // a gift card bought on either storefront be redeemed on a Samora order).
  const [pointsToRedeem, setPointsToRedeem] = useState(0);
  const [giftCardAmount, setGiftCardAmount] = useState(0);
  const [giftCardCode, setGiftCardCode] = useState("");
  const [isCouponOpen, setIsCouponOpen] = useState(false);
  const [isNoteOpen, setIsNoteOpen] = useState(false);

  const totalWeightGrams = useMemo(
    () =>
      items.reduce(
        (sum, item) =>
          sum + (item.weightKg ? item.weightKg * 1000 : SAMORA_DEFAULT_ITEM_WEIGHT_GRAMS) * item.quantity,
        0
      ),
    [items]
  );

  const giftFee = useMemo(() => calculateGiftFee(itemCount, isGiftOrder), [itemCount, isGiftOrder]);

  // Real-time Delhivery-quoted shipping — refetched whenever the PIN code
  // (or the gift-fee-affected total) changes, debounced so we're not hitting
  // the API on every keystroke.
  useEffect(() => {
    if (!/^[1-9][0-9]{5}$/.test(form.postcode)) {
      setShippingQuote(null);
      return;
    }

    const timeoutId = window.setTimeout(async () => {
      setIsCheckingShipping(true);
      try {
        const params = new URLSearchParams({
          pincode: form.postcode,
          amount: String(subtotal + giftFee),
          weight: String(Math.round(totalWeightGrams)),
        });
        const response = await fetch(`/api/checkout/pincode?${params.toString()}`, {
          cache: "no-store",
        });
        const data = (await response.json()) as PincodeShippingPayload;
        setShippingQuote(data);
      } catch {
        setShippingQuote({ serviceable: false, message: "Could not calculate shipping right now." });
      } finally {
        setIsCheckingShipping(false);
      }
    }, 500);

    return () => window.clearTimeout(timeoutId);
  }, [form.postcode, subtotal, giftFee, totalWeightGrams]);

  const shippingFee = shippingQuote?.serviceable ? shippingQuote.shippingFee ?? null : null;

  // Estimate only — WooCommerce computes the authoritative discount when the
  // order is actually created; this just keeps the on-screen total honest
  // before the shopper reaches Razorpay.
  const couponDiscount =
    appliedCoupon?.discountType === "percent"
      ? Math.round(subtotal * (Number(appliedCoupon.amount) / 100) * 100) / 100
      : appliedCoupon?.discountType === "fixed_cart"
        ? Number(appliedCoupon.amount) || 0
        : 0;

  const orderTotal = Math.max(0, subtotal - couponDiscount) + giftFee + (shippingFee ?? 0);

  const hasCheckoutReadyItems = useMemo(
    () => items.some((item) => getCheckoutProductId(item.id, item.woocommerceProductId)),
    [items]
  );
  const beginCheckoutTrackingKey = useMemo(
    () =>
      items
        .map((item) =>
          [item.id, item.woocommerceProductId ?? "", item.woocommerceVariationId ?? "", item.quantity].join(":")
        )
        .join("|"),
    [items]
  );

  useEffect(() => {
    if (!hasCheckoutReadyItems || items.length === 0) return;
    trackBeginCheckout(items, {
      value: subtotal,
      dedupeKey: `begin_checkout:${beginCheckoutTrackingKey}`,
    });
  }, [beginCheckoutTrackingKey, hasCheckoutReadyItems, items, subtotal]);

  useEffect(() => {
    if (authStatus !== "authenticated") return;
    setForm((current) => {
      if (current.email || !session?.user?.email) return current;
      return { ...current, email: session.user.email };
    });
  }, [authStatus, session?.user?.email]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.Razorpay) {
      setIsRazorpayReady(true);
      return;
    }

    const existingScript = document.querySelector<HTMLScriptElement>('script[data-razorpay-checkout="true"]');
    if (existingScript) {
      existingScript.addEventListener("load", () => setIsRazorpayReady(true));
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.dataset.razorpayCheckout = "true";
    script.onload = () => setIsRazorpayReady(true);
    script.onerror = () => setCheckoutError("Razorpay checkout failed to load. Refresh and try again.");
    document.body.appendChild(script);
  }, []);

  const handleFieldChange =
    (field: keyof CheckoutFormState) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((current) => ({ ...current, [field]: event.target.value }));
    };

  const handleCheckout = async () => {
    if (checkoutStage !== "idle") return;

    setCheckoutError(null);
    setCheckoutStage("creating");

    try {
      if (!isRazorpayReady || !window.Razorpay) {
        throw new Error("Razorpay checkout is still loading. Please try again.");
      }

      if (shippingQuote?.serviceable === false) {
        throw new Error(
          shippingQuote.message || "This PIN code isn't serviceable by our courier partner."
        );
      }

      const lineItems = items
        .map((item) => {
          const productId = getCheckoutProductId(item.id, item.woocommerceProductId);
          if (!productId) return null;

          const checkoutLineItem: { productId: number; variationId?: number; quantity: number } = {
            productId,
            quantity: item.quantity,
          };
          if (typeof item.woocommerceVariationId === "number") {
            checkoutLineItem.variationId = item.woocommerceVariationId;
          }
          return checkoutLineItem;
        })
        .filter(
          (lineItem): lineItem is { productId: number; variationId?: number; quantity: number } =>
            lineItem !== null
        );

      if (lineItems.length === 0) {
        throw new Error("No valid WooCommerce products found in your cart.");
      }

      const giftNote = isGiftOrder
        ? `Gift order. Message: ${giftMessage.trim() || "(no message provided)"}`
        : "";
      const customerNote = [giftNote, form.customerNote].filter(Boolean).join("\n\n");

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lineItems,
          billing: {
            firstName: form.firstName,
            lastName: form.lastName,
            email: form.email,
            phone: form.phone,
            address1: form.address1,
            address2: form.address2,
            city: form.city,
            state: form.state,
            postcode: form.postcode,
            country: form.country,
          },
          customerNote,
          couponCode: appliedCoupon?.code || undefined,
          storeName: "Samora",
          isGift: isGiftOrder,
          pointsToRedeem: pointsToRedeem > 0 ? pointsToRedeem : undefined,
          giftCardCode: giftCardAmount > 0 ? giftCardCode : undefined,
        }),
      });

      const payload = (await response.json()) as RazorpayCheckoutPayload & { accountCreated?: boolean };
      // Guest checkout created (and signed in) an account — pick up the new
      // session so the header and account pages reflect it.
      if (payload.accountCreated && authStatus !== "authenticated") void refreshSession();

      if (
        !response.ok ||
        !payload.success ||
        !payload.orderId ||
        !payload.orderKey ||
        !payload.orderNumber ||
        !payload.razorpay
      ) {
        throw new Error(payload.error || "Unable to start Razorpay checkout.");
      }

      const orderId = payload.orderId;
      const orderKey = payload.orderKey;
      const orderNumber = payload.orderNumber;

      writePendingCheckout({
        orderId,
        orderKey,
        orderNumber,
        razorpayOrderId: payload.razorpay.orderId,
      });

      const razorpay = new window.Razorpay({
        key: payload.razorpay.keyId,
        amount: payload.razorpay.amount,
        currency: payload.razorpay.currency,
        name: payload.razorpay.name,
        description: payload.razorpay.description,
        order_id: payload.razorpay.orderId,
        prefill: payload.razorpay.prefill,
        notes: payload.razorpay.notes,
        theme: { color: "#c1683d" },
        modal: {
          ondismiss: () => {
            setCheckoutStage("idle");
            setCheckoutError("Payment window closed before completion.");
          },
        },
        handler: async (razorpayResponse) => {
          try {
            setCheckoutStage("verifying");

            const verifyResponse = await fetch("/api/checkout/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId,
                orderKey,
                razorpayOrderId: razorpayResponse.razorpay_order_id,
                razorpayPaymentId: razorpayResponse.razorpay_payment_id,
                razorpaySignature: razorpayResponse.razorpay_signature,
              }),
            });

            const verifyPayload = (await verifyResponse.json()) as { success?: boolean; error?: string };

            if (!verifyResponse.ok || !verifyPayload.success) {
              setCheckoutStage("idle");
              setCheckoutError(
                verifyPayload.error ||
                  "Payment was completed, but we could not verify it yet. Please contact support if the status does not update."
              );
              return;
            }

            router.push(`/samora/checkout/success?orderId=${orderId}&orderKey=${encodeURIComponent(orderKey)}`);
          } catch {
            setCheckoutStage("idle");
            setCheckoutError(
              "Payment was completed, but we could not verify it yet. Please contact support if the status does not update."
            );
          }
        },
      });

      setCheckoutStage("paying");
      razorpay.open();
    } catch (error) {
      setCheckoutStage("idle");
      setCheckoutError(error instanceof Error ? error.message : "Checkout failed. Please try again.");
    }
  };

  const handleApplyCoupon = async (codeOverride?: string) => {
    if (isApplyingCoupon) return;
    const code = (codeOverride ?? couponInput).trim();
    if (!code) {
      setCouponError("Enter a coupon code.");
      return;
    }

    setIsApplyingCoupon(true);
    setCouponError("");

    try {
      // distinctItems: how many different products are in the cart — only
      // meaningful for the hamper-builder coupon (see lib/samora/pricing.ts),
      // harmless to send for any other code.
      const response = await fetch(
        `/api/checkout/coupon?code=${encodeURIComponent(code)}&store=samora&distinctItems=${items.length}`,
        { method: "GET", cache: "no-store" }
      );
      const payload = (await response.json()) as CouponValidationPayload;

      if (!response.ok || !payload.ok || !payload.coupon?.code) {
        setAppliedCoupon(null);
        setCouponError(payload.message || "Unable to apply that coupon right now.");
        setIsApplyingCoupon(false);
        return;
      }

      setAppliedCoupon(payload.coupon);
      setCouponInput(payload.coupon.code);
      setIsApplyingCoupon(false);
    } catch {
      setAppliedCoupon(null);
      setCouponError("Unable to apply that coupon right now.");
      setIsApplyingCoupon(false);
    }
  };

  // Seeded from ?coupon= — the hamper builder sends shoppers here with
  // hamper20 pre-applied instead of making them type it in manually.
  const autoAppliedCouponRef = useRef(false);
  useEffect(() => {
    if (autoAppliedCouponRef.current) return;
    const couponFromUrl = searchParams.get("coupon");
    if (!couponFromUrl || items.length === 0) return;
    autoAppliedCouponRef.current = true;
    setCouponInput(couponFromUrl);
    setIsCouponOpen(true);
    handleApplyCoupon(couponFromUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, items.length]);

  if (items.length === 0) {
    return (
      <main className="mx-auto flex min-h-[70vh] w-full max-w-[1200px] flex-col items-center justify-center px-5 py-16 text-center md:px-10">
        <h1 className="font-samora-display text-[34px] text-[#2b2420] md:text-[42px]">Checkout</h1>
        <p className="mt-4 max-w-xl text-[16px] leading-[1.7] text-[#5c5344]">
          Your cart is empty. Add items before checking out.
        </p>
        <Link
          href="/samora/cart"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#c1683d] px-7 py-3.5 text-[14.5px] font-medium text-white transition-colors hover:bg-[#a8552f]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2} />
          Back to Cart
        </Link>
      </main>
    );
  }

  const pointsDiscount = pointsToRedeem * POINT_VALUE_INR;
  // Gift card and points come off the same estimate the server will charge.
  const payableTotal = Math.max(0, orderTotal - giftCardAmount - pointsDiscount);
  const isPayDisabled =
    checkoutStage !== "idle" ||
    !hasCheckoutReadyItems ||
    !isRazorpayReady ||
    shippingQuote?.serviceable === false;
  const itemLabel = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;
  const payLabel = getPayButtonLabel(checkoutStage, isRazorpayReady);
  const qualifiesForFreeShipping = isEligibleForFreeShipping(subtotal + giftFee);
  const shippingValue = isCheckingShipping
    ? "Checking..."
    : !shippingQuote
      ? qualifiesForFreeShipping
        ? "Free"
        : "Add PIN code"
      : !shippingQuote.serviceable
        ? "Not serviceable"
        : shippingFee
          ? formatInr(shippingFee)
          : "Free";

  return (
    <main className="mx-auto w-full max-w-[1280px] px-4 pb-6 pt-6 sm:px-6 md:px-10 md:pb-14 md:pt-8">
      {/* One-line header with a step trail: cart is done, this is the last step. */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 md:mb-6">
        <div>
          <nav aria-label="Checkout steps" className="mb-1.5 flex items-center gap-1.5 text-[12.5px] text-[#8a7c68]">
            <Link href="/samora/cart" className="hover:text-[#2b2420]">Cart</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-[#2b2420]">Details &amp; payment</span>
          </nav>
          <h1 className="font-samora-display text-[30px] leading-none text-[#2b2420] md:text-[38px]">
            Checkout
          </h1>
        </div>
        <Link
          href="/samora/cart"
          className="inline-flex min-h-10 items-center gap-1.5 text-[13px] font-medium text-[#5c5344] transition-colors hover:text-[#2b2420]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2} />
          Back to cart
        </Link>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8">
        <section className="min-w-0 rounded-[20px] border border-[#2b2420]/10 bg-[#fbf6ef] p-5 md:p-6">
          <h2 className="text-[15px] font-semibold text-[#2b2420]">Contact</h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="email"
              placeholder="Email"
              aria-label="Email"
              value={form.email}
              onChange={handleFieldChange("email")}
              autoComplete="email"
              className={INPUT_CLASS}
            />
            <input
              type="tel"
              placeholder="Phone"
              aria-label="Phone"
              value={form.phone}
              onChange={handleFieldChange("phone")}
              autoComplete="tel"
              inputMode="tel"
              className={INPUT_CLASS}
            />
          </div>
          <div className="mt-3">
            <GuestCheckoutNotice callbackPath="/samora/checkout" />
          </div>

          <h2 className="mt-6 text-[15px] font-semibold text-[#2b2420]">Delivery address</h2>
          <div className="mt-3 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="First name"
                aria-label="First name"
                value={form.firstName}
                onChange={handleFieldChange("firstName")}
                autoComplete="given-name"
                className={INPUT_CLASS}
              />
              <input
                type="text"
                placeholder="Last name"
                aria-label="Last name"
                value={form.lastName}
                onChange={handleFieldChange("lastName")}
                autoComplete="family-name"
                className={INPUT_CLASS}
              />
            </div>
            <input
              type="text"
              placeholder="Address (house no., building, street)"
              aria-label="Address line 1"
              value={form.address1}
              onChange={handleFieldChange("address1")}
              autoComplete="address-line1"
              className={INPUT_CLASS}
            />
            <input
              type="text"
              placeholder="Apartment, landmark (optional)"
              aria-label="Address line 2"
              value={form.address2}
              onChange={handleFieldChange("address2")}
              autoComplete="address-line2"
              className={INPUT_CLASS}
            />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1fr_1fr_88px]">
              <input
                type="text"
                placeholder="City"
                aria-label="City"
                value={form.city}
                onChange={handleFieldChange("city")}
                autoComplete="address-level2"
                className={INPUT_CLASS}
              />
              <input
                type="text"
                placeholder="State"
                aria-label="State"
                value={form.state}
                onChange={handleFieldChange("state")}
                autoComplete="address-level1"
                className={INPUT_CLASS}
              />
              <input
                type="text"
                placeholder="PIN code"
                aria-label="PIN code"
                value={form.postcode}
                onChange={handleFieldChange("postcode")}
                autoComplete="postal-code"
                inputMode="numeric"
                className={INPUT_CLASS}
              />
              <input
                type="text"
                placeholder="IN"
                aria-label="Country code"
                title="Two-letter country code, e.g. IN"
                value={form.country}
                onChange={(event) => {
                  const next = event.target.value.toUpperCase().slice(0, 2);
                  setForm((current) => ({ ...current, country: next }));
                }}
                autoComplete="country"
                maxLength={2}
                className={`${INPUT_CLASS} uppercase`}
              />
            </div>

            {/* Live courier feedback right where the PIN is typed. */}
            {isCheckingShipping ? (
              <p className="text-[12.5px] text-[#8a7c68]">Checking delivery to this PIN code...</p>
            ) : shippingQuote?.serviceable ? (
              <p className="flex items-center gap-1.5 text-[12.5px] text-[#116329]">
                <Truck className="h-3.5 w-3.5" strokeWidth={1.75} />
                Delivering to {shippingQuote.locality || form.postcode}
                {shippingQuote.estimatedDays
                  ? ` in ${shippingQuote.estimatedDays.min}-${shippingQuote.estimatedDays.max} days`
                  : ""}
              </p>
            ) : shippingQuote ? (
              <p className="text-[12.5px] text-[#a63b2d]">
                {shippingQuote.message || "This PIN code isn't serviceable right now."}
              </p>
            ) : null}

            {isNoteOpen || form.customerNote ? (
              <textarea
                placeholder="Order note (optional)"
                aria-label="Order note"
                value={form.customerNote}
                onChange={handleFieldChange("customerNote")}
                rows={2}
                autoFocus={isNoteOpen && !form.customerNote}
                className={`${INPUT_CLASS} h-auto min-h-[72px] py-2.5`}
              />
            ) : (
              <button
                type="button"
                onClick={() => setIsNoteOpen(true)}
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#5c5344] hover:text-[#2b2420]"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                Add an order note
              </button>
            )}
          </div>

          {isGiftOrder ? (
            <div className="mt-5 flex items-start gap-2.5 rounded-[14px] bg-[#f3ead9] px-4 py-3">
              <Gift className="mt-0.5 h-4 w-4 shrink-0 text-[#c1683d]" strokeWidth={1.75} />
              <p className="text-[13px] leading-[1.6] text-[#2b2420]">
                This order is marked as a gift
                {giftMessage.trim() ? " with a personalised message" : ""}. It&apos;ll be
                included with checkout.
              </p>
            </div>
          ) : null}
        </section>

        {/* Summary stays in view: what you're buying, the total, and the pay button together. */}
        <aside className="h-fit rounded-[20px] border border-[#2b2420]/10 bg-[#fbf6ef] p-5 sm:p-6 lg:sticky lg:top-28">
          <div className="flex items-baseline justify-between">
            <h2 className="font-samora-display text-[22px] text-[#2b2420]">Order summary</h2>
            <span className="text-[13px] text-[#5c5344]">{itemLabel}</span>
          </div>

          <ul className="mt-4 max-h-[232px] space-y-3 overflow-y-auto pr-1">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3">
                <div className="relative h-[60px] w-[60px] shrink-0 overflow-hidden rounded-[10px] bg-[#f3ead9]">
                  <Image src={item.image} alt={item.title} fill sizes="60px" className="object-cover" />
                  {item.quantity > 1 ? (
                    <span className="absolute right-0.5 top-0.5 rounded-full bg-[#2b2420] px-1.5 text-[10.5px] font-semibold leading-[17px] text-white">
                      {item.quantity}
                    </span>
                  ) : null}
                </div>
                <p className="line-clamp-2 min-w-0 flex-1 text-[13.5px] leading-snug text-[#2b2420]">
                  {item.title}
                </p>
                <p className="shrink-0 text-[13.5px] font-medium text-[#2b2420]">
                  {formatInr((item.price || 0) * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          {/* Codes are tucked behind one-line toggles so they don't push the pay button down. */}
          <div className="mt-4 border-t border-[#2b2420]/10">
            <div className="border-b border-[#2b2420]/10 py-3">
              {appliedCoupon ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef7f0] px-3 py-1 text-[12px] font-semibold text-[#116329]">
                    <Tag className="h-3.5 w-3.5" />
                    {appliedCoupon.code.toUpperCase()}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedCoupon(null);
                      setCouponError("");
                      setCouponInput("");
                    }}
                    className="text-[12px] font-semibold text-[#2b2420] underline underline-offset-4"
                  >
                    Remove
                  </button>
                </div>
              ) : isCouponOpen ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(event) => {
                      setCouponInput(event.target.value);
                      if (couponError) setCouponError("");
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") void handleApplyCoupon();
                    }}
                    placeholder="Coupon code"
                    aria-label="Coupon code"
                    autoFocus
                    className={`${INPUT_CLASS} h-10 flex-1 bg-white`}
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyCoupon()}
                    disabled={isApplyingCoupon}
                    className="inline-flex h-10 items-center justify-center rounded-[10px] border border-[#2b2420]/15 bg-white px-4 text-[13.5px] font-semibold text-[#2b2420] transition-colors hover:bg-[#f3ead9] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isApplyingCoupon ? "Applying..." : "Apply"}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsCouponOpen(true)}
                  className="flex w-full items-center justify-between text-[13.5px] font-medium text-[#2b2420]"
                >
                  <span className="inline-flex items-center gap-2">
                    <Tag className="h-4 w-4" strokeWidth={1.75} />
                    Have a coupon code?
                  </span>
                  <ChevronDown className="h-4 w-4 text-[#8a7c68]" />
                </button>
              )}
              {couponError ? (
                <p className="mt-2 text-[13px] leading-5 text-[#a63b2d]">{couponError}</p>
              ) : null}
            </div>

            <RedeemGiftCardBox
              variant="inline"
              subtotal={subtotal}
              onAmountChange={(amount, code) => {
                setGiftCardAmount(amount);
                setGiftCardCode(code);
              }}
            />

            {authStatus === "authenticated" ? (
              <ApplyPointsBox variant="inline" subtotal={subtotal} onPointsChange={setPointsToRedeem} />
            ) : null}
          </div>

          <dl className="mt-4 space-y-2 text-[14px]">
            <div className="flex items-center justify-between">
              <dt className="text-[#5c5344]">Subtotal</dt>
              <dd className="font-medium text-[#2b2420]">{formatInr(subtotal)}</dd>
            </div>
            {couponDiscount > 0 ? (
              <div className="flex items-center justify-between">
                <dt className="text-[#5c5344]">Discount ({appliedCoupon?.code.toUpperCase()})</dt>
                <dd className="text-[#116329]">−{formatInr(couponDiscount)}</dd>
              </div>
            ) : appliedCoupon ? (
              <div className="flex items-center justify-between">
                <dt className="text-[#5c5344]">Coupon ({appliedCoupon.code.toUpperCase()})</dt>
                <dd className="text-[#116329]">Applied at payment</dd>
              </div>
            ) : null}
            {giftCardAmount > 0 ? (
              <div className="flex items-center justify-between">
                <dt className="text-[#5c5344]">Gift card</dt>
                <dd className="text-[#116329]">−{formatInr(giftCardAmount)}</dd>
              </div>
            ) : null}
            {pointsDiscount > 0 ? (
              <div className="flex items-center justify-between">
                <dt className="text-[#5c5344]">Reward points</dt>
                <dd className="text-[#116329]">−{formatInr(pointsDiscount)}</dd>
              </div>
            ) : null}
            {giftFee > 0 ? (
              <div className="flex items-center justify-between">
                <dt className="text-[#5c5344]">Gift wrapping</dt>
                <dd className="font-medium text-[#2b2420]">{formatInr(giftFee)}</dd>
              </div>
            ) : null}
            <div className="flex items-center justify-between">
              <dt className="text-[#5c5344]">Shipping</dt>
              <dd
                className={
                  shippingQuote?.serviceable === false
                    ? "text-[#a63b2d]"
                    : (shippingQuote?.serviceable && !shippingFee) || (!shippingQuote && qualifiesForFreeShipping)
                      ? "font-medium text-[#116329]"
                      : "font-medium text-[#2b2420]"
                }
              >
                {shippingValue}
              </dd>
            </div>
          </dl>
          {!shippingQuote && !isCheckingShipping && !qualifiesForFreeShipping ? (
            <p className="mt-1.5 text-[12px] text-[#8a7c68]">
              Free shipping above {formatInr(SAMORA_FREE_SHIPPING_THRESHOLD_INR)}. Add your PIN code for the exact rate.
            </p>
          ) : null}

          <div className="mt-3 flex items-baseline justify-between border-t border-[#2b2420]/10 pt-3">
            <span className="text-[15px] font-semibold text-[#2b2420]">Total</span>
            <span className="text-[22px] font-semibold text-[#2b2420]">{formatInr(payableTotal)}</span>
          </div>

          {checkoutError && (
            <p role="alert" className="mt-4 rounded-[12px] bg-[#f8ece8] px-3 py-2.5 text-[13px] leading-5 text-[#a63b2d]">
              {checkoutError}
            </p>
          )}

          <button
            type="button"
            onClick={handleCheckout}
            disabled={isPayDisabled}
            className="app-press mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#c1683d] px-5 text-[14px] font-semibold text-white transition-colors hover:bg-[#a8552f] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Lock className="h-4 w-4" strokeWidth={2} />
            {payLabel}
          </button>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[12px] text-[#8a7c68]">
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
            Paid via Razorpay. We never store card or UPI details.
          </p>
        </aside>
      </div>

      {/* Phones: total and pay stay pinned above the tab bar while filling the form. */}
      <div className="h-[76px] lg:hidden" aria-hidden="true" />
      <div className="fixed inset-x-0 bottom-[var(--app-bottom-offset)] z-[64] border-t border-[#2b2420]/10 bg-[#fbf6ef] px-4 py-3 shadow-[0_-10px_30px_-14px_rgba(0,0,0,0.2)] lg:hidden">
        {checkoutError ? (
          <p role="alert" className="mx-auto mb-2 line-clamp-2 max-w-[640px] text-[12px] leading-4 text-[#a63b2d]">
            {checkoutError}
          </p>
        ) : null}
        <div className="mx-auto flex max-w-[640px] items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[12px] text-[#8a7c68]">
              Total · {itemLabel}
              {!shippingQuote && !qualifiesForFreeShipping ? " · + shipping" : ""}
            </p>
            <p className="text-[18px] font-semibold leading-tight text-[#2b2420]">{formatInr(payableTotal)}</p>
          </div>
          <button
            type="button"
            onClick={handleCheckout}
            disabled={isPayDisabled}
            className="app-press inline-flex h-12 items-center gap-2 rounded-full bg-[#c1683d] px-6 text-[15px] font-semibold text-white disabled:opacity-60"
          >
            <Lock className="h-4 w-4" strokeWidth={2} />
            {checkoutStage === "idle" && isRazorpayReady ? "Pay now" : payLabel}
          </button>
        </div>
      </div>
    </main>
  );
}
