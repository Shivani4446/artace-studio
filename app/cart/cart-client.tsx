"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Heart, Lock, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useAuthSession } from "@/components/auth/AuthSessionProvider";
import { useCart } from "@/components/cart/CartProvider";
import { useCurrency } from "@/components/currency/CurrencyProvider";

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

export default function CartPageClient() {
  const { status: authStatus } = useAuthSession();
  const currency = useCurrency();
  const {
    items,
    itemCount,
    subtotal,
    incrementItem,
    decrementItem,
    removeItem,
    clearCart,
  } = useCart();

  const hasCheckoutReadyItems = useMemo(
    () => items.some((item) => getCheckoutProductId(item.id, item.woocommerceProductId)),
    [items]
  );

  if (items.length === 0) {
    return (
      <main className="mx-auto flex min-h-[70vh] w-full max-w-[1440px] flex-col items-center justify-center px-4 py-16 text-center sm:px-6 md:px-12">
        <div className="mb-6 rounded-full bg-[#F5F5F5] p-6">
          <ShoppingBag className="h-12 w-12 text-[#666]" />
        </div>
        <h1 className="font-display text-[32px] text-[#222] md:text-5xl">Your bag is empty</h1>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#666] md:mt-4 md:text-lg">
          Every painting is made by hand for you. Find one that fits your wall.
        </p>
        <div className="mt-8 flex w-full max-w-[340px] flex-col gap-2.5 sm:w-auto sm:max-w-none sm:flex-row">
          <Link
            href="/shop"
            className="app-press inline-flex min-h-12 items-center justify-center gap-2 rounded-[14px] bg-[#222] px-8 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-black"
          >
            Browse paintings
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/wishlist"
            className="app-press inline-flex min-h-12 items-center justify-center gap-2 rounded-[14px] border border-[#1f1f1f]/15 px-8 py-3.5 text-[15px] font-semibold text-[#222] transition-colors hover:bg-white"
          >
            <Heart className="h-4 w-4" />
            Your saved paintings
          </Link>
        </div>
      </main>
    );
  }

  const isAuthenticated = authStatus === "authenticated";
  const checkoutDisabled = !hasCheckoutReadyItems;

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 pb-6 pt-6 sm:px-6 md:px-12 md:py-16">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 md:mb-10">
        <div>
          <p className="hidden text-sm uppercase tracking-[0.08em] text-[#666] md:block">Cart</p>
          <h1 className="font-display text-[30px] leading-tight text-[#222] md:mt-2 md:text-5xl">Your bag</h1>
          <p className="mt-1 text-[14px] text-[#666] md:mt-2 md:text-base">
            {itemCount} {itemCount === 1 ? "item" : "items"} in your bag
          </p>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="min-h-11 rounded-[10px] px-3 text-sm font-medium text-[#666] underline underline-offset-4 hover:text-[#111]"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
        {/* Phones: compact app-style rows, everything about an item in one glance. */}
        <div className="space-y-3 sm:hidden">
          {items.map((item) => (
            <div key={`m-${item.id}`} className="flex gap-3 rounded-[18px] bg-white p-3 shadow-[0_1px_0_rgba(0,0,0,0.04)]">
              <div className="relative h-[108px] w-[86px] shrink-0 overflow-hidden rounded-[12px] bg-[#F5F5F5]">
                <Image src={item.image} alt={item.title} fill sizes="86px" className="object-cover" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start gap-2">
                  <h2 className="line-clamp-2 flex-1 font-display text-[16px] leading-snug text-[#222]">{item.title}</h2>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="app-press -mr-1 -mt-1 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#8a8378]"
                    aria-label={`Remove ${item.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                {item.subtitle && <p className="mt-0.5 line-clamp-1 text-[12.5px] text-[#7a7368]">{item.subtitle}</p>}
                <div className="mt-auto flex items-end justify-between gap-2 pt-2">
                  <p className="text-[15px] font-semibold text-[#222]">
                    {currency.formatPrice((item.price || 0) * item.quantity)}
                  </p>
                  <div className="flex h-9 items-center rounded-full bg-[#f4f2ee]">
                    <button
                      type="button"
                      onClick={() => decrementItem(item.id)}
                      className="app-press inline-flex h-9 w-9 items-center justify-center"
                      aria-label={`Decrease quantity of ${item.title}`}
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center text-[14px] font-semibold tabular-nums">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => incrementItem(item.id)}
                      className="app-press inline-flex h-9 w-9 items-center justify-center"
                      aria-label={`Increase quantity of ${item.title}`}
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="hidden space-y-6 sm:block">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 border-b border-[#E5E5E5] pb-6 sm:flex-row sm:gap-6"
            >
              <div className="relative h-32 w-28 shrink-0 overflow-hidden rounded-lg bg-[#F5F5F5]">
                <Image
                  src={item.image}
                  alt={item.title}
                  fill
                  sizes="112px"
                  className="object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between gap-4 sm:flex-row sm:gap-6">
                <div className="flex-1">
                  <h2 className="font-display text-xl text-[#222]">{item.title}</h2>
                  {item.subtitle && (
                    <p className="mt-1 text-sm text-[#666]">{item.subtitle}</p>
                  )}
                  <p className="mt-2 font-medium text-[#222]">
                    {currency.formatPrice(item.price || 0)}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="flex items-center border border-[#E5E5E5]">
                    <button
                      type="button"
                      onClick={() => decrementItem(item.id)}
                      className="min-h-11 min-w-11 px-3 py-2 transition-colors hover:bg-[#F5F5F5]"
                      aria-label={`Decrease quantity of ${item.title}`}
                    >
                      <Minus className="mx-auto h-4 w-4" />
                    </button>
                    <span className="w-12 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => incrementItem(item.id)}
                      className="min-h-11 min-w-11 px-3 py-2 transition-colors hover:bg-[#F5F5F5]"
                      aria-label={`Increase quantity of ${item.title}`}
                    >
                      <Plus className="mx-auto h-4 w-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="inline-flex min-h-11 items-center gap-1 text-sm text-[#666] transition-colors hover:text-[#222]"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </button>
                </div>
              </div>

              <div className="text-left sm:min-w-[120px] sm:text-right">
                <p className="font-display text-xl text-[#222]">
                  {currency.formatPrice((item.price || 0) * item.quantity)}
                </p>
              </div>
            </div>
          ))}

          <Link
            href="/shop"
            className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-[#666] transition-colors hover:text-[#222]"
          >
            <ArrowLeft className="h-4 w-4" />
            Continue Shopping
          </Link>
        </div>

        <aside className="h-fit rounded-2xl bg-[#FAF9F6] p-5 sm:p-8">
          <h3 className="font-display text-2xl text-[#222]">Order summary</h3>

          <div className="mt-5 rounded-[18px] border border-[#1f1f1f]/8 bg-white px-5 py-5">
            <div className="flex items-center justify-between">
              <span className="text-[#666]">Subtotal</span>
              <span className="font-medium text-[#222]">
                {currency.formatPrice(subtotal)}
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-[#666]">
              Delivery details and payment happen on the next step.
            </p>
            <div className="mt-6">
              <Image
                src="/payments-icons.webp"
                alt="Secure Payments Supported"
                width={180}
                height={20}
                className="h-auto w-full max-w-[270px] opacity-80"
              />
            </div>
          </div>

          {!hasCheckoutReadyItems && (
            <p className="mt-4 rounded-[14px] bg-[#f9ebe8] px-4 py-3 text-sm text-[#b42318]">
              Some cart items are missing WooCommerce product ids. Please remove and re-add those items from the Shop page before checkout.
            </p>
          )}

          <div className="mt-6 rounded-[18px] border border-[#1f1f1f]/10 bg-white px-5 py-5">
            {/* Checkout no longer requires an account — guests can pay and an
                account is created from their email (lib/checkout/guest-account.ts). */}
            <>
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 rounded-full bg-[#f5f0e8] p-2">
                    <Lock className="h-5 w-5 text-[#1f1f1f]" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-[#1f1f1f]">
                      Ready for secure checkout
                    </p>
                    <p className="mt-2 text-sm leading-6 text-[#666]">
                      Next you will enter delivery details and complete payment securely via Razorpay.
                    </p>
                  </div>
                </div>

                {checkoutDisabled ? (
                  <div className="mt-4 inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-[12px] bg-black/10 px-4 py-3 text-sm font-semibold uppercase tracking-[0.06em] text-black/40">
                    Proceed to checkout <ArrowRight className="h-4 w-4" />
                  </div>
                ) : (
                  <Link
                    href="/checkout"
                    className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[12px] bg-[#1f1f1f] px-4 py-3 text-sm font-semibold uppercase tracking-[0.06em] text-white transition-colors hover:bg-black"
                  >
                    Proceed to checkout <ArrowRight className="h-4 w-4" />
                  </Link>
                )}

                {checkoutDisabled && (
                  <p className="mt-3 text-sm leading-6 text-[#b42318]">
                    Some items in your cart cannot be checked out yet. Remove and re-add them from the Shop page.
                  </p>
                )}

                <p className="mt-4 text-sm leading-6 text-[#666]">
                  Payments are processed by Razorpay. We do not store card or UPI credentials.
                </p>
                {!isAuthenticated ? (
                  <p className="mt-3 text-sm leading-6 text-[#666]">
                    Have an account?{" "}
                    <Link
                      href={`/login?callbackUrl=${encodeURIComponent("/cart")}`}
                      className="font-semibold text-[#1f1f1f] underline underline-offset-2"
                    >
                      Sign in
                    </Link>{" "}
                    for faster checkout, or continue as a guest.
                  </p>
                ) : null}
            </>
          </div>
        </aside>
      </div>

      {/* Phones: the total and the next step stay pinned above the tab bar. */}
      <div className="h-[76px] lg:hidden" aria-hidden="true" />
      <div className="fixed inset-x-0 bottom-[var(--app-bottom-offset)] z-[64] border-t border-black/[0.07] bg-white/[0.94] px-4 py-3 shadow-[0_-10px_30px_-14px_rgba(0,0,0,0.2)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-[640px] items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[12px] text-[#6b6358]">Subtotal · {itemCount} {itemCount === 1 ? "item" : "items"}</p>
            <p className="text-[18px] font-semibold leading-tight text-[#1f1b16]">{currency.formatPrice(subtotal)}</p>
          </div>
          {checkoutDisabled ? (
            <span className="inline-flex h-12 items-center rounded-[14px] bg-black/10 px-6 text-[15px] font-semibold text-black/40">
              Checkout
            </span>
          ) : (
            <Link
              href="/checkout"
              className="app-press inline-flex h-12 items-center gap-2 rounded-[14px] bg-[#1f1b16] px-6 text-[15px] font-semibold text-white"
            >
              <Lock className="h-4 w-4" />
              Checkout
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}