"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ChevronDown, ChevronRight, Lock, Plus, ShieldCheck, Tag } from "lucide-react";
import { ShippingPartnersCompact } from "@/components/shipping/ShippingPartners";
import { POINT_VALUE_INR } from "@/lib/rewards/constants";
import { useAuthSession } from "@/components/auth/AuthSessionProvider";
import GuestCheckoutNotice from "@/components/checkout/GuestCheckoutNotice";
import { useCart } from "@/components/cart/CartProvider";
import { writePendingCheckout } from "@/utils/checkout-client";
import { trackBeginCheckout } from "@/utils/gtm";
import CheckoutTrustPoints from "@/components/checkout/CheckoutTrustPoints";
import CheckoutNeedMoreHelp from "@/components/checkout/CheckoutNeedMoreHelp";
import ApplyPointsBox from "@/components/checkout/ApplyPointsBox";
import RedeemGiftCardBox from "@/components/checkout/RedeemGiftCardBox";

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

type CheckoutLineItem = {
  productId: number;
  variationId?: number;
  quantity: number;
  frameLabel?: string;
  unitPrice?: number;
  orderTypeLabel?: string;
};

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
    prefill?: {
      name?: string;
      email?: string;
      contact?: string;
    };
    notes?: Record<string, string>;
  };
  payu?: {
    actionUrl: string;
    key: string;
    txnid: string;
    amount: string;
    productinfo: string;
    firstname: string;
    email: string;
    phone: string;
    surl: string;
    furl: string;
    hash: string;
  };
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

type RazorpayInstance = {
  open: () => void;
};

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
  notes?: Record<string, string>;
  theme?: {
    color?: string;
  };
  modal?: {
    ondismiss?: () => void;
  };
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

const getCheckoutProductId = (
  id: number | string,
  woocommerceProductId?: number
) => {
  if (typeof woocommerceProductId === "number" && woocommerceProductId > 0) {
    return woocommerceProductId;
  }

  if (typeof id === "number" && id > 0) return id;
  const parsedFromPrefix = Number(String(id).split("-")[0]);
  return Number.isFinite(parsedFromPrefix) && parsedFromPrefix > 0
    ? parsedFromPrefix
    : null;
};

const getPayButtonLabel = (stage: CheckoutStage, isReady: boolean) => {
  if (!isReady) return "Loading Payment...";
  if (stage === "creating") return "Preparing Payment...";
  if (stage === "paying") return "Complete Payment in Razorpay";
  if (stage === "verifying") return "Verifying Payment...";
  return "Pay securely";
};

const INPUT_CLASSES =
  "h-11 w-full rounded-[10px] border border-black/10 bg-[#fcfaf7] px-3.5 text-[15px] text-[#222] outline-none transition-colors placeholder:text-[#8a8378] focus:border-[#1f1f1f]/40 focus:bg-white";

const formatInr = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

export default function CheckoutPageClient() {
  const router = useRouter();
  const { status: authStatus, session, refreshSession } = useAuthSession();
  const { items, itemCount, subtotal } = useCart();
  const [form, setForm] = useState<CheckoutFormState>(INITIAL_FORM);
  const [checkoutStage, setCheckoutStage] = useState<CheckoutStage>("idle");
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [isRazorpayReady, setIsRazorpayReady] = useState(false);
  const [isPayuRedirecting, setIsPayuRedirecting] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<CouponValidationPayload["coupon"] | null>(null);
  const [pointsToRedeem, setPointsToRedeem] = useState(0);
  const [giftCardAmount, setGiftCardAmount] = useState(0);
  const [giftCardCode, setGiftCardCode] = useState("");
  const [isCouponOpen, setIsCouponOpen] = useState(false);
  const [isNoteOpen, setIsNoteOpen] = useState(false);

  const hasCheckoutReadyItems = useMemo(
    () => items.some((item) => getCheckoutProductId(item.id, item.woocommerceProductId)),
    [items]
  );
  const beginCheckoutTrackingKey = useMemo(
    () =>
      items
        .map((item) =>
          [
            item.id,
            item.woocommerceProductId ?? "",
            item.woocommerceVariationId ?? "",
            item.quantity,
          ].join(":")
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
    const params = new URLSearchParams(window.location.search);
    if (params.get("payuError")) {
      setCheckoutError("Your PayU payment could not be completed. Please try again.");
      // Clean the param out of the URL so a page refresh doesn't re-show it.
      params.delete("payuError");
      const nextUrl = params.toString() ? `${window.location.pathname}?${params.toString()}` : window.location.pathname;
      window.history.replaceState({}, "", nextUrl);
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.Razorpay) {
      setIsRazorpayReady(true);
      return;
    }

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[data-razorpay-checkout="true"]'
    );

    if (existingScript) {
      existingScript.addEventListener("load", () => setIsRazorpayReady(true));
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.dataset.razorpayCheckout = "true";
    script.onload = () => setIsRazorpayReady(true);
    script.onerror = () =>
      setCheckoutError("Razorpay checkout failed to load. Refresh and try again.");
    document.body.appendChild(script);
  }, []);

  const handleFieldChange =
    (field: keyof CheckoutFormState) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setForm((current) => ({ ...current, [field]: event.target.value }));
    };

  const buildCheckoutLineItems = (): CheckoutLineItem[] =>
    items
      .map((item) => {
        const productId = getCheckoutProductId(item.id, item.woocommerceProductId);
        if (!productId) return null;

        const checkoutLineItem: CheckoutLineItem = {
          productId,
          quantity: item.quantity,
        };

        if (typeof item.woocommerceVariationId === "number") {
          checkoutLineItem.variationId = item.woocommerceVariationId;
        }

        if (typeof item.frameLabel === "string" && item.frameLabel) {
          checkoutLineItem.frameLabel = item.frameLabel;
        }

        if (typeof item.price === "number" && Number.isFinite(item.price) && item.price > 0) {
          checkoutLineItem.unitPrice = item.price;
        }

        if (typeof item.orderTypeLabel === "string" && item.orderTypeLabel) {
          checkoutLineItem.orderTypeLabel = item.orderTypeLabel;
        }

        return checkoutLineItem;
      })
      .filter((lineItem): lineItem is CheckoutLineItem => lineItem !== null);

  const handleCheckout = async () => {
    if (checkoutStage !== "idle") return;

    setCheckoutError(null);
    setCheckoutStage("creating");

    try {
      if (!isRazorpayReady || !window.Razorpay) {
        throw new Error("Razorpay checkout is still loading. Please try again.");
      }

      const lineItems = buildCheckoutLineItems();

      if (lineItems.length === 0) {
        throw new Error("No valid WooCommerce products found in your cart.");
      }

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
          customerNote: form.customerNote,
          couponCode: appliedCoupon?.code || undefined,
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
        theme: { color: "#1f1f1f" },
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

            const verifyPayload = (await verifyResponse.json()) as {
              success?: boolean;
              error?: string;
            };

            if (!verifyResponse.ok || !verifyPayload.success) {
              setCheckoutStage("idle");
              setCheckoutError(
                verifyPayload.error ||
                  "Payment was completed, but we could not verify it yet. Please contact support if the status does not update."
              );
              return;
            }

            router.push(
              `/checkout/success?orderId=${orderId}&orderKey=${encodeURIComponent(orderKey)}`
            );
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
      setCheckoutError(
        error instanceof Error ? error.message : "Checkout failed. Please try again."
      );
    }
  };

  const handlePayuCheckout = async () => {
    if (checkoutStage !== "idle") return;

    setCheckoutError(null);
    setCheckoutStage("creating");

    try {
      const lineItems = buildCheckoutLineItems();
      if (lineItems.length === 0) {
        throw new Error("No valid WooCommerce products found in your cart.");
      }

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
          customerNote: form.customerNote,
          couponCode: appliedCoupon?.code || undefined,
          pointsToRedeem: pointsToRedeem > 0 ? pointsToRedeem : undefined,
          giftCardCode: giftCardAmount > 0 ? giftCardCode : undefined,
          paymentGateway: "payu",
        }),
      });

      const payload = (await response.json()) as RazorpayCheckoutPayload & { accountCreated?: boolean };
      // Guest checkout created (and signed in) an account — pick up the new
      // session so the header and account pages reflect it.
      if (payload.accountCreated && authStatus !== "authenticated") void refreshSession();

      if (!response.ok || !payload.success || !payload.payu) {
        throw new Error(payload.error || "Unable to start your PayU payment.");
      }

      setIsPayuRedirecting(true);

      const payuForm = document.createElement("form");
      payuForm.method = "POST";
      payuForm.action = payload.payu.actionUrl;
      const fields: Record<string, string> = {
        key: payload.payu.key,
        txnid: payload.payu.txnid,
        amount: payload.payu.amount,
        productinfo: payload.payu.productinfo,
        firstname: payload.payu.firstname,
        email: payload.payu.email,
        phone: payload.payu.phone,
        surl: payload.payu.surl,
        furl: payload.payu.furl,
        hash: payload.payu.hash,
      };
      for (const [name, value] of Object.entries(fields)) {
        const input = document.createElement("input");
        input.type = "hidden";
        input.name = name;
        input.value = value;
        payuForm.appendChild(input);
      }
      document.body.appendChild(payuForm);
      payuForm.submit();
    } catch (err) {
      setCheckoutStage("idle");
      setCheckoutError(err instanceof Error ? err.message : "Unable to start your PayU payment.");
    }
  };

  const handleApplyCoupon = async () => {
    if (isApplyingCoupon) return;
    const code = couponInput.trim();
    if (!code) {
      setCouponError("Enter a coupon code.");
      return;
    }

    setIsApplyingCoupon(true);
    setCouponError("");

    try {
      const response = await fetch(
        `/api/checkout/coupon?code=${encodeURIComponent(code)}`,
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

  if (items.length === 0) {
    return (
      <main className="mx-auto flex min-h-[70vh] w-full max-w-[1200px] flex-col items-center justify-center px-4 py-16 text-center sm:px-6 md:px-12">
        <h1 className="font-display text-4xl text-[#222] md:text-5xl">Checkout</h1>
        <p className="mt-4 max-w-xl text-lg text-[#666]">
          Your cart is empty. Add items before checking out.
        </p>
        <Link
          href="/cart"
          className="mt-8 inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-[#222] px-8 py-4 text-sm font-medium uppercase tracking-[0.05em] text-white transition-colors hover:bg-black"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Cart
        </Link>
      </main>
    );
  }

  const isPayDisabled =
    checkoutStage !== "idle" || !hasCheckoutReadyItems || !isRazorpayReady || isPayuRedirecting;
  const isPayuDisabled = checkoutStage !== "idle" || !hasCheckoutReadyItems || isPayuRedirecting;
  const pointsDiscount = pointsToRedeem * POINT_VALUE_INR;
  const estimatedTotal = Math.max(0, subtotal - giftCardAmount - pointsDiscount);
  const itemLabel = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;
  const payLabel = getPayButtonLabel(checkoutStage, isRazorpayReady);

  return (
    <main className="mx-auto w-full max-w-[1280px] px-4 pb-6 pt-6 sm:px-6 md:px-10 md:pb-14 md:pt-8">
      {/* One-line header with a step trail: bag is done, this is the last step. */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 md:mb-6">
        <div>
          <nav aria-label="Checkout steps" className="mb-1.5 flex items-center gap-1.5 text-[12.5px] text-[#8a8378]">
            <Link href="/cart" className="hover:text-[#222]">Bag</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-[#222]">Details &amp; payment</span>
          </nav>
          <h1 className="font-display text-[30px] leading-none text-[#222] md:text-[38px]">
            Checkout
          </h1>
        </div>
        <Link
          href="/cart"
          className="inline-flex min-h-10 items-center gap-1.5 text-[13px] font-medium text-[#666] transition-colors hover:text-[#222]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to bag
        </Link>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-8">
        <div className="min-w-0">
          <section className="rounded-[18px] border border-[#1f1f1f]/[0.06] bg-white p-5 md:p-6">
            <h2 className="text-[15px] font-semibold text-[#222]">Contact</h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="email"
                placeholder="Email"
                aria-label="Email"
                value={form.email}
                onChange={handleFieldChange("email")}
                autoComplete="email"
                className={INPUT_CLASSES}
              />
              <input
                type="tel"
                placeholder="Phone"
                aria-label="Phone"
                value={form.phone}
                onChange={handleFieldChange("phone")}
                autoComplete="tel"
                inputMode="tel"
                className={INPUT_CLASSES}
              />
            </div>
            <div className="mt-3">
              <GuestCheckoutNotice callbackPath="/checkout" />
            </div>

            <h2 className="mt-6 text-[15px] font-semibold text-[#222]">Delivery address</h2>
            <div className="mt-3 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="First name"
                  aria-label="First name"
                  value={form.firstName}
                  onChange={handleFieldChange("firstName")}
                  autoComplete="given-name"
                  className={INPUT_CLASSES}
                />
                <input
                  type="text"
                  placeholder="Last name"
                  aria-label="Last name"
                  value={form.lastName}
                  onChange={handleFieldChange("lastName")}
                  autoComplete="family-name"
                  className={INPUT_CLASSES}
                />
              </div>
              <input
                type="text"
                placeholder="Address (house no., building, street)"
                aria-label="Address line 1"
                value={form.address1}
                onChange={handleFieldChange("address1")}
                autoComplete="address-line1"
                className={INPUT_CLASSES}
              />
              <input
                type="text"
                placeholder="Apartment, landmark (optional)"
                aria-label="Address line 2"
                value={form.address2}
                onChange={handleFieldChange("address2")}
                autoComplete="address-line2"
                className={INPUT_CLASSES}
              />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1fr_1fr_88px]">
                <input
                  type="text"
                  placeholder="City"
                  aria-label="City"
                  value={form.city}
                  onChange={handleFieldChange("city")}
                  autoComplete="address-level2"
                  className={INPUT_CLASSES}
                />
                <input
                  type="text"
                  placeholder="State"
                  aria-label="State"
                  value={form.state}
                  onChange={handleFieldChange("state")}
                  autoComplete="address-level1"
                  className={INPUT_CLASSES}
                />
                <input
                  type="text"
                  placeholder="PIN code"
                  aria-label="PIN or ZIP code"
                  value={form.postcode}
                  onChange={handleFieldChange("postcode")}
                  autoComplete="postal-code"
                  inputMode="numeric"
                  className={INPUT_CLASSES}
                />
                <input
                  type="text"
                  placeholder="IN"
                  aria-label="Country code"
                  title="Two-letter country code, e.g. IN"
                  value={form.country}
                  onChange={(e) => {
                    const next = e.target.value.toUpperCase().slice(0, 2);
                    setForm((current) => ({ ...current, country: next }));
                  }}
                  autoComplete="country"
                  maxLength={2}
                  className={`${INPUT_CLASSES} uppercase`}
                />
              </div>

              {isNoteOpen || form.customerNote ? (
                <textarea
                  placeholder="Order note (optional)"
                  aria-label="Order note"
                  value={form.customerNote}
                  onChange={handleFieldChange("customerNote")}
                  rows={2}
                  autoFocus={isNoteOpen && !form.customerNote}
                  className={`${INPUT_CLASSES} h-auto min-h-[72px] py-2.5`}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setIsNoteOpen(true)}
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#555] hover:text-[#111]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add an order note
                </button>
              )}
            </div>
          </section>

          {/* Reassurance sits under the form on wide screens, out of the summary's way. */}
          <div className="mt-4 hidden lg:block">
            <CheckoutTrustPoints />
            <CheckoutNeedMoreHelp />
          </div>
        </div>

        {/* Summary stays in view: what you're buying, the total, and the pay button together. */}
        <aside className="h-fit rounded-[18px] border border-[#1f1f1f]/[0.06] bg-white p-5 sm:p-6 lg:sticky lg:top-28">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-[22px] text-[#222]">Order summary</h2>
            <span className="text-[13px] text-[#666]">{itemLabel}</span>
          </div>

          <ul className="mt-4 max-h-[232px] space-y-3 overflow-y-auto pr-1">
            {items.map((item) => (
              <li key={item.id} className="flex items-center gap-3">
                <div className="relative h-[64px] w-[52px] shrink-0 overflow-hidden rounded-[8px] bg-[#F5F5F5]">
                  <Image src={item.image} alt={item.title} fill sizes="52px" className="object-cover" />
                  {item.quantity > 1 ? (
                    <span className="absolute right-0.5 top-0.5 rounded-full bg-[#1f1f1f] px-1.5 text-[10.5px] font-semibold leading-[17px] text-white">
                      {item.quantity}
                    </span>
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-[13.5px] leading-snug text-[#222]">{item.title}</p>
                  {item.frameLabel || item.orderTypeLabel ? (
                    <p className="mt-0.5 truncate text-[12px] text-[#8a8378]">
                      {[item.frameLabel, item.orderTypeLabel].filter(Boolean).join(" · ")}
                    </p>
                  ) : null}
                </div>
                <p className="shrink-0 text-[13.5px] font-medium text-[#222]">
                  {formatInr((item.price || 0) * item.quantity)}
                </p>
              </li>
            ))}
          </ul>

          {/* Codes are tucked behind one-line toggles so they don't push the pay button down. */}
          <div className="mt-4 border-t border-[#ece8e1]">
            <div className="border-b border-[#ece8e1] py-3">
              {appliedCoupon ? (
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef7f0] px-3 py-1 text-xs font-semibold text-[#116329]">
                    <Tag className="h-3.5 w-3.5" />
                    {appliedCoupon.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedCoupon(null);
                      setCouponError("");
                      setCouponInput("");
                    }}
                    className="text-xs font-semibold text-[#1f1f1f] underline underline-offset-4"
                  >
                    Remove
                  </button>
                </div>
              ) : isCouponOpen ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value);
                      if (couponError) setCouponError("");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") void handleApplyCoupon();
                    }}
                    placeholder="Coupon code"
                    aria-label="Coupon code"
                    autoFocus
                    className={`${INPUT_CLASSES} h-10 flex-1`}
                  />
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    disabled={isApplyingCoupon}
                    className="inline-flex h-10 items-center justify-center rounded-[10px] border border-black/10 bg-white px-4 text-sm font-semibold text-[#1f1f1f] transition-colors hover:bg-[#f5f0e8] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isApplyingCoupon ? "Applying..." : "Apply"}
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsCouponOpen(true)}
                  className="flex w-full items-center justify-between text-[13.5px] font-medium text-[#333] hover:text-[#111]"
                >
                  <span className="inline-flex items-center gap-2">
                    <Tag className="h-4 w-4" />
                    Have a coupon code?
                  </span>
                  <ChevronDown className="h-4 w-4 text-[#8a8378]" />
                </button>
              )}
              {couponError ? (
                <p className="mt-2 text-[13px] leading-5 text-[#b42318]">{couponError}</p>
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
              <dt className="text-[#666]">Subtotal</dt>
              <dd className="font-medium text-[#222]">{formatInr(subtotal)}</dd>
            </div>
            {appliedCoupon ? (
              <div className="flex items-center justify-between">
                <dt className="text-[#666]">Coupon ({appliedCoupon.code})</dt>
                <dd className="text-[#116329]">Applied at payment</dd>
              </div>
            ) : null}
            {giftCardAmount > 0 ? (
              <div className="flex items-center justify-between">
                <dt className="text-[#666]">Gift card</dt>
                <dd className="text-[#116329]">−{formatInr(giftCardAmount)}</dd>
              </div>
            ) : null}
            {pointsDiscount > 0 ? (
              <div className="flex items-center justify-between">
                <dt className="text-[#666]">Reward points</dt>
                <dd className="text-[#116329]">−{formatInr(pointsDiscount)}</dd>
              </div>
            ) : null}
            <div className="flex items-center justify-between">
              <dt className="text-[#666]">Shipping</dt>
              <dd className="font-medium text-[#1f7a4d]">Free</dd>
            </div>
          </dl>

          <div className="mt-3 flex items-baseline justify-between border-t border-[#ece8e1] pt-3">
            <span className="text-[15px] font-semibold text-[#222]">
              {appliedCoupon ? "Total before coupon" : "Total"}
            </span>
            <span className="text-[22px] font-semibold text-[#222]">{formatInr(estimatedTotal)}</span>
          </div>

          {checkoutError && (
            <p role="alert" className="mt-4 rounded-[12px] bg-[#f9ebe8] px-3 py-2.5 text-[13px] leading-5 text-[#b42318]">
              {checkoutError}
            </p>
          )}

          <button
            type="button"
            onClick={handleCheckout}
            disabled={isPayDisabled}
            className="app-press mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-[#1f1f1f] px-5 text-sm font-semibold uppercase tracking-[0.06em] text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {payLabel}
          </button>
          <button
            type="button"
            onClick={handlePayuCheckout}
            disabled={isPayuDisabled}
            className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[12px] border border-[#1f1f1f]/20 px-5 text-[13px] font-semibold text-[#1f1f1f] transition-colors hover:bg-[#f5f0e8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPayuRedirecting ? "Redirecting to PayU..." : "Or pay with PayU"}
          </button>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[12px] text-[#6f685e]">
            <ShieldCheck className="h-3.5 w-3.5" />
            You&apos;ll confirm the final amount in the secure payment window.
          </p>

          {/* These partners deliver within India only. */}
          {form.country.trim().toUpperCase() === "IN" && <ShippingPartnersCompact className="mt-5 border-t border-[#ece8e1] pt-4" />}
        </aside>

        {/* Phones and tablets: reassurance after the summary. */}
        <div className="lg:hidden">
          <CheckoutTrustPoints />
          <CheckoutNeedMoreHelp />
        </div>
      </div>

      {/* Phones: total and pay stay pinned above the tab bar while filling the form. */}
      <div className="h-[76px] lg:hidden" aria-hidden="true" />
      <div className="fixed inset-x-0 bottom-[var(--app-bottom-offset)] z-[64] border-t border-black/[0.07] bg-white px-4 py-3 shadow-[0_-10px_30px_-14px_rgba(0,0,0,0.2)] lg:hidden">
        {checkoutError ? (
          <p role="alert" className="mx-auto mb-2 line-clamp-2 max-w-[640px] text-[12px] leading-4 text-[#b42318]">
            {checkoutError}
          </p>
        ) : null}
        <div className="mx-auto flex max-w-[640px] items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[12px] text-[#6b6358]">
              {appliedCoupon ? "Before coupon" : "Total"} · {itemLabel}
            </p>
            <p className="text-[18px] font-semibold leading-tight text-[#1f1b16]">{formatInr(estimatedTotal)}</p>
          </div>
          <button
            type="button"
            onClick={handleCheckout}
            disabled={isPayDisabled}
            className="app-press inline-flex h-12 items-center gap-2 rounded-[14px] bg-[#1f1b16] px-5 text-[15px] font-semibold text-white disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {checkoutStage === "idle" && isRazorpayReady ? "Pay now" : payLabel}
          </button>
        </div>
      </div>
    </main>
  );
}
