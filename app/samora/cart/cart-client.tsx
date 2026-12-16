"use client";

import { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Gift,
  Hand,
  Lock,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { useAuthSession } from "@/components/auth/AuthSessionProvider";
import { useCart } from "@/components/cart/CartProvider";
import { useCurrency } from "@/components/currency/CurrencyProvider";
import {
  calculateGiftFee,
  isEligibleForFreeShipping,
  SAMORA_FREE_SHIPPING_THRESHOLD_INR,
} from "@/lib/samora/pricing";

const getCheckoutProductId = (id: number | string, woocommerceProductId?: number) => {
  if (typeof woocommerceProductId === "number" && woocommerceProductId > 0) {
    return woocommerceProductId;
  }
  if (typeof id === "number" && id > 0) return id;
  const parsedFromPrefix = Number(String(id).split("-")[0]);
  return Number.isFinite(parsedFromPrefix) && parsedFromPrefix > 0 ? parsedFromPrefix : null;
};

const TRUST_POINTS = [
  { icon: Hand, title: "Handcrafted", text: "Made by hand from natural materials" },
  { icon: Gift, title: "Gift-ready", text: "Butter-paper wrap and a personal note" },
  { icon: ShieldCheck, title: "Secure payment", text: "Pay by UPI or card via Razorpay" },
];

export default function SamoraCartPageClient() {
  const { status: authStatus } = useAuthSession();
  const { formatPrice } = useCurrency();
  const {
    items,
    itemCount,
    subtotal,
    incrementItem,
    decrementItem,
    removeItem,
    clearCart,
    isGiftOrder,
    giftMessage,
    setGiftOrder,
    setGiftMessage,
  } = useCart();

  const hasCheckoutReadyItems = useMemo(
    () => items.some((item) => getCheckoutProductId(item.id, item.woocommerceProductId)),
    [items]
  );

  if (items.length === 0) {
    return (
      <main className="mx-auto flex min-h-[70vh] w-full max-w-[1320px] flex-col items-center justify-center px-5 py-16 text-center md:px-10">
        <div className="mb-6 rounded-full bg-[#f3ead9] p-6">
          <ShoppingBag className="h-12 w-12 text-[#8a7c68]" strokeWidth={1.5} />
        </div>
        <h1 className="font-samora-display text-[34px] text-[#2b2420] md:text-[42px]">
          Your cart is empty
        </h1>
        <p className="mt-4 max-w-xl text-[16px] leading-[1.7] text-[#5c5344]">
          You haven&apos;t added anything yet. Browse the Samora collection and add your
          favorites.
        </p>
        <Link
          href="/samora/shop"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#c1683d] px-7 py-3.5 text-[14.5px] font-medium text-white transition-colors hover:bg-[#a8552f]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={2} />
          Continue Shopping
        </Link>
      </main>
    );
  }

  const isAuthenticated = authStatus === "authenticated";
  const checkoutDisabled = !hasCheckoutReadyItems;
  const itemLabel = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;
  const giftFee = calculateGiftFee(itemCount, isGiftOrder);
  const total = subtotal + giftFee;
  // Same rule the checkout's Delhivery quote uses (subtotal + gift wrap).
  const shipsFree = isEligibleForFreeShipping(total);
  const amountToFreeShipping = Math.max(0, SAMORA_FREE_SHIPPING_THRESHOLD_INR - total);
  const freeShippingProgress = Math.min(100, (total / SAMORA_FREE_SHIPPING_THRESHOLD_INR) * 100);

  return (
    <main className="mx-auto w-full max-w-[1280px] px-4 pb-6 pt-6 sm:px-6 md:px-10 md:pb-14 md:pt-8">
      {/* Title, count and the bulk action share one line: no tall hero above the items. */}
      <div className="mb-5 flex items-end justify-between gap-4 md:mb-6">
        <h1 className="font-samora-display text-[30px] leading-none text-[#2b2420] md:text-[38px]">
          Your cart
          <span className="ml-3 align-middle font-sans text-[14px] font-normal text-[#5c5344] md:text-[15px]">
            ({itemLabel})
          </span>
        </h1>
        <button
          type="button"
          onClick={clearCart}
          className="min-h-10 px-2 text-[13px] font-medium text-[#8a7c68] underline underline-offset-4 hover:text-[#2b2420]"
        >
          Clear cart
        </button>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8">
        <div className="min-w-0">
          {/* Free-shipping nudge: shows how close the cart is to the threshold. */}
          <div className="mb-3 rounded-[16px] border border-[#2b2420]/10 bg-[#fbf6ef] px-4 py-3">
            <p className="text-[13px] text-[#2b2420]">
              {shipsFree ? (
                <span className="font-medium text-[#116329]">This order ships free.</span>
              ) : (
                <>
                  Add <span className="font-semibold">{formatPrice(amountToFreeShipping)}</span> more
                  for free shipping.
                </>
              )}
            </p>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#2b2420]/10" aria-hidden="true">
              <div
                className={`h-full rounded-full ${shipsFree ? "bg-[#116329]" : "bg-[#c1683d]"}`}
                style={{ width: `${freeShippingProgress}%` }}
              />
            </div>
          </div>

          <div className="divide-y divide-[#2b2420]/10 overflow-hidden rounded-[20px] border border-[#2b2420]/10 bg-[#fbf6ef]">
            {items.map((item) => (
              <div key={item.id} className="flex gap-3 p-3 sm:gap-5 sm:p-5">
                <div className="relative h-[100px] w-[88px] shrink-0 overflow-hidden rounded-[12px] bg-[#f3ead9] sm:h-[124px] sm:w-[108px]">
                  <Image src={item.image} alt={item.title} fill sizes="108px" className="object-cover" />
                </div>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="line-clamp-2 font-samora-display text-[16px] leading-snug text-[#2b2420] sm:text-[19px]">
                        {item.title}
                      </h2>
                      {item.subtitle ? (
                        <p className="mt-0.5 line-clamp-1 text-[12.5px] text-[#8a7c68] sm:text-[13.5px]">
                          {item.subtitle}
                        </p>
                      ) : null}
                      {item.quantity > 1 ? (
                        <p className="mt-0.5 text-[12.5px] text-[#8a7c68]">
                          {formatPrice(item.price || 0)} each
                        </p>
                      ) : null}
                    </div>
                    <p className="shrink-0 text-[15px] font-semibold text-[#2b2420] sm:text-[17px]">
                      {formatPrice((item.price || 0) * item.quantity)}
                    </p>
                  </div>

                  <div className="mt-auto flex items-center gap-4 pt-3">
                    <div className="flex h-9 items-center rounded-full border border-[#2b2420]/15 bg-white/60 sm:h-10">
                      <button
                        type="button"
                        onClick={() => decrementItem(item.id)}
                        className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-[#f3ead9] sm:h-10 sm:w-10"
                        aria-label={`Decrease quantity of ${item.title}`}
                      >
                        <Minus className="h-3.5 w-3.5" strokeWidth={2} />
                      </button>
                      <span className="w-7 text-center text-[14px] font-semibold tabular-nums text-[#2b2420]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => incrementItem(item.id)}
                        className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-[#f3ead9] sm:h-10 sm:w-10"
                        aria-label={`Increase quantity of ${item.title}`}
                      >
                        <Plus className="h-3.5 w-3.5" strokeWidth={2} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="inline-flex min-h-9 items-center gap-1.5 text-[13px] font-medium text-[#8a7c68] transition-colors hover:text-[#2b2420]"
                      aria-label={`Remove ${item.title}`}
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                      <span className="hidden sm:inline">Remove</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 hidden grid-cols-3 gap-3 sm:grid">
            {TRUST_POINTS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex items-start gap-3 rounded-[14px] bg-[#f3ead9]/60 px-4 py-3">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#c1683d]" strokeWidth={1.6} />
                <div>
                  <p className="text-[13px] font-semibold text-[#2b2420]">{title}</p>
                  <p className="text-[12.5px] leading-snug text-[#8a7c68]">{text}</p>
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/samora/shop"
            className="mt-3 hidden min-h-10 items-center gap-2 text-[13.5px] font-medium text-[#5c5344] transition-colors hover:text-[#2b2420] sm:inline-flex"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={2} />
            Continue shopping
          </Link>
        </div>

        {/* Summary stays in view while the list scrolls, with checkout right under the total. */}
        <aside className="h-fit rounded-[20px] border border-[#2b2420]/10 bg-[#fbf6ef] p-5 sm:p-6 lg:sticky lg:top-28">
          <h2 className="font-samora-display text-[22px] text-[#2b2420]">Order summary</h2>

          {/* Gift option as one row; the message box opens only when it's ticked. */}
          <div className="mt-4 rounded-[14px] bg-[#f3ead9]/70 px-4 py-3">
            <label className="flex cursor-pointer items-center gap-2.5">
              <input
                type="checkbox"
                checked={isGiftOrder}
                onChange={(event) => setGiftOrder(event.target.checked)}
                className="h-4 w-4 accent-[#c1683d]"
              />
              <span className="inline-flex flex-1 items-center gap-2 text-[14px] font-medium text-[#2b2420]">
                <Gift className="h-4 w-4 text-[#c1683d]" strokeWidth={1.75} />
                Make it a gift
              </span>
              <span className="text-[12.5px] text-[#8a7c68]">
                +{formatPrice(calculateGiftFee(itemCount, true))}
              </span>
            </label>
            {isGiftOrder ? (
              <div className="mt-3">
                <textarea
                  rows={2}
                  value={giftMessage}
                  onChange={(event) => setGiftMessage(event.target.value)}
                  placeholder="Personal message for the recipient (optional)"
                  aria-label="Personalised gift message"
                  maxLength={300}
                  className="w-full resize-y rounded-[10px] border border-[#2b2420]/15 bg-white px-3 py-2 text-[13.5px] text-[#2b2420] outline-none transition-colors focus:border-[#c1683d]"
                />
                <p className="mt-1 text-[12px] leading-[1.5] text-[#8a7c68]">
                  Wrapped in Samora&apos;s signature butter paper with your message enclosed.
                </p>
              </div>
            ) : null}
          </div>

          <dl className="mt-4 space-y-2.5 text-[14px]">
            <div className="flex items-center justify-between">
              <dt className="text-[#5c5344]">Subtotal ({itemLabel})</dt>
              <dd className="font-medium text-[#2b2420]">{formatPrice(subtotal)}</dd>
            </div>
            {giftFee > 0 ? (
              <div className="flex items-center justify-between">
                <dt className="text-[#5c5344]">Gift wrapping</dt>
                <dd className="font-medium text-[#2b2420]">{formatPrice(giftFee)}</dd>
              </div>
            ) : null}
            <div className="flex items-center justify-between">
              <dt className="text-[#5c5344]">Shipping</dt>
              <dd className={shipsFree ? "font-medium text-[#116329]" : "text-[#5c5344]"}>
                {shipsFree ? "Free" : "Calculated at checkout"}
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex items-baseline justify-between border-t border-[#2b2420]/10 pt-4">
            <span className="text-[15px] font-semibold text-[#2b2420]">
              {shipsFree ? "Total" : "Total before shipping"}
            </span>
            <span className="text-[22px] font-semibold text-[#2b2420]">{formatPrice(total)}</span>
          </div>
          <p className="mt-1 text-[12.5px] text-[#8a7c68]">
            Coupons, gift cards and reward points can be applied at checkout.
          </p>

          {checkoutDisabled ? (
            <div className="mt-5 inline-flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-full bg-[#2b2420]/10 px-4 text-[14px] font-semibold text-[#2b2420]/40">
              Proceed to checkout <ArrowRight className="h-4 w-4" />
            </div>
          ) : (
            <Link
              href="/samora/checkout"
              className="app-press mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#c1683d] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[#a8552f]"
            >
              <Lock className="h-4 w-4" strokeWidth={2} />
              Proceed to checkout
            </Link>
          )}

          {checkoutDisabled && (
            <p className="mt-3 rounded-[12px] bg-[#f8ece8] px-3 py-2.5 text-[13px] leading-5 text-[#a63b2d]">
              Some items in your cart cannot be checked out yet. Remove them and add them again from the shop page.
            </p>
          )}

          {!isAuthenticated ? (
            <p className="mt-3 text-center text-[13px] text-[#8a7c68]">
              <Link
                href={`/login?callbackUrl=${encodeURIComponent("/samora/cart")}`}
                className="font-semibold text-[#2b2420] underline underline-offset-2"
              >
                Sign in
              </Link>{" "}
              for faster checkout, or continue as a guest.
            </p>
          ) : null}

          <p className="mt-4 flex items-center justify-center gap-1.5 border-t border-[#2b2420]/10 pt-4 text-center text-[12px] text-[#8a7c68]">
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.75} />
            Paid via Razorpay. We never store card or UPI details.
          </p>
        </aside>
      </div>

      {/* Phones: the total and the next step stay pinned above the tab bar. */}
      <div className="h-[76px] lg:hidden" aria-hidden="true" />
      <div className="fixed inset-x-0 bottom-[var(--app-bottom-offset)] z-[64] border-t border-[#2b2420]/10 bg-[#fbf6ef] px-4 py-3 shadow-[0_-10px_30px_-14px_rgba(0,0,0,0.2)] lg:hidden">
        <div className="mx-auto flex max-w-[640px] items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[12px] text-[#8a7c68]">
              {shipsFree ? "Total" : "Before shipping"} · {itemLabel}
            </p>
            <p className="text-[18px] font-semibold leading-tight text-[#2b2420]">{formatPrice(total)}</p>
          </div>
          {checkoutDisabled ? (
            <span className="inline-flex h-12 items-center rounded-full bg-[#2b2420]/10 px-6 text-[15px] font-semibold text-[#2b2420]/40">
              Checkout
            </span>
          ) : (
            <Link
              href="/samora/checkout"
              className="app-press inline-flex h-12 items-center gap-2 rounded-full bg-[#c1683d] px-6 text-[15px] font-semibold text-white"
            >
              <Lock className="h-4 w-4" strokeWidth={2} />
              Checkout
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
