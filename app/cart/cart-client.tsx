"use client";

import React, { useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Heart,
  Lock,
  Minus,
  Paintbrush,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  Truck,
} from "lucide-react";
import { ShippingPartnersCompact } from "@/components/shipping/ShippingPartners";
import { useAuthSession } from "@/components/auth/AuthSessionProvider";
import { useCart } from "@/components/cart/CartProvider";
import { useCurrency } from "@/components/currency/CurrencyProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";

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

const TRUST_POINTS = [
  { icon: Paintbrush, title: "Hand-painted", text: "Made by an artist for your order" },
  { icon: Truck, title: "Free shipping", text: "On every order across India" },
  { icon: ShieldCheck, title: "Secure payment", text: "Pay by UPI or card" },
];

export default function CartPageClient() {
  const { status: authStatus } = useAuthSession();
  const { formatPrice, currency } = useCurrency();
  const wishlist = useWishlist();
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
  const itemLabel = `${itemCount} ${itemCount === 1 ? "item" : "items"}`;

  const saveForLater = (item: (typeof items)[number]) => {
    wishlist.addItem({
      id: item.id,
      woocommerceProductId: item.woocommerceProductId,
      title: item.title,
      image: item.image,
      subtitle: item.subtitle,
      price: item.price,
    });
    removeItem(item.id);
  };

  return (
    <main className="mx-auto w-full max-w-[1280px] px-4 pb-6 pt-6 sm:px-6 md:px-10 md:pb-14 md:pt-8">
      {/* Title, count and the bulk action share one line: no tall hero above the items. */}
      <div className="mb-5 flex items-end justify-between gap-4 md:mb-6">
        <h1 className="font-display text-[30px] leading-none text-[#222] md:text-[38px]">
          Your bag
          <span className="ml-3 align-middle font-sans text-[14px] font-normal text-[#666] md:text-[15px]">
            ({itemLabel})
          </span>
        </h1>
        <button
          type="button"
          onClick={clearCart}
          className="min-h-10 rounded-[10px] px-2 text-[13px] font-medium text-[#666] underline underline-offset-4 hover:text-[#111]"
        >
          Clear bag
        </button>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-8">
        <div className="min-w-0">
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
                      {formatPrice((item.price || 0) * item.quantity)}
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

          {/* Tablet and desktop: one card, rows divided, actions under the details. */}
          <div className="hidden divide-y divide-[#ece8e1] overflow-hidden rounded-[18px] border border-[#1f1f1f]/[0.06] bg-white sm:block">
            {items.map((item) => (
              <div key={item.id} className="flex gap-5 p-5">
                <div className="relative h-[136px] w-[112px] shrink-0 overflow-hidden rounded-[12px] bg-[#F5F5F5]">
                  <Image src={item.image} alt={item.title} fill sizes="112px" className="object-cover" />
                </div>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="line-clamp-2 font-display text-[19px] leading-snug text-[#222]">
                        {item.title}
                      </h2>
                      {item.subtitle && (
                        <p className="mt-1 line-clamp-1 text-[13.5px] text-[#6f685e]">{item.subtitle}</p>
                      )}
                      {item.quantity > 1 && (
                        <p className="mt-1 text-[13px] text-[#6f685e]">
                          {formatPrice(item.price || 0)} each
                        </p>
                      )}
                    </div>
                    <p className="shrink-0 text-[18px] font-semibold text-[#222]">
                      {formatPrice((item.price || 0) * item.quantity)}
                    </p>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 pt-4">
                    <div className="flex h-10 items-center rounded-full bg-[#f4f2ee]">
                      <button
                        type="button"
                        onClick={() => decrementItem(item.id)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-[#e9e5de]"
                        aria-label={`Decrease quantity of ${item.title}`}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-8 text-center text-[14px] font-semibold tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => incrementItem(item.id)}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:bg-[#e9e5de]"
                        aria-label={`Increase quantity of ${item.title}`}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => saveForLater(item)}
                      className="inline-flex min-h-10 items-center gap-1.5 text-[13px] font-medium text-[#555] transition-colors hover:text-[#111]"
                    >
                      <Heart className="h-4 w-4" />
                      Save for later
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="inline-flex min-h-10 items-center gap-1.5 text-[13px] font-medium text-[#555] transition-colors hover:text-[#111]"
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 hidden grid-cols-3 gap-3 sm:grid">
            {TRUST_POINTS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex items-start gap-3 rounded-[14px] bg-white/60 px-4 py-3">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#1f1f1f]" strokeWidth={1.6} />
                <div>
                  <p className="text-[13px] font-semibold text-[#222]">{title}</p>
                  <p className="text-[12.5px] leading-snug text-[#6f685e]">{text}</p>
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/shop"
            className="mt-3 hidden min-h-10 items-center gap-2 text-sm font-medium text-[#666] transition-colors hover:text-[#222] sm:inline-flex"
          >
            <ArrowLeft className="h-4 w-4" />
            Continue shopping
          </Link>
        </div>

        {/* Summary stays in view while the list scrolls, with checkout right under the total. */}
        <aside className="h-fit rounded-[18px] border border-[#1f1f1f]/[0.06] bg-white p-5 sm:p-6 lg:sticky lg:top-28">
          <h2 className="font-display text-[22px] text-[#222]">Order summary</h2>

          <dl className="mt-4 space-y-2.5 text-[14px]">
            <div className="flex items-center justify-between">
              <dt className="text-[#666]">Subtotal ({itemLabel})</dt>
              <dd className="font-medium text-[#222]">{formatPrice(subtotal)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-[#666]">Shipping</dt>
              <dd className={currency === "INR" ? "font-medium text-[#1f7a4d]" : "text-[#666]"}>
                {currency === "INR" ? "Free" : "Calculated at checkout"}
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex items-baseline justify-between border-t border-[#ece8e1] pt-4">
            <span className="text-[15px] font-semibold text-[#222]">Total</span>
            <span className="text-[22px] font-semibold text-[#222]">{formatPrice(subtotal)}</span>
          </div>
          <p className="mt-1 text-[12.5px] text-[#6f685e]">
            Discount codes and reward points can be applied at checkout.
          </p>

          {checkoutDisabled ? (
            <div className="mt-5 inline-flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-[12px] bg-black/10 px-4 text-sm font-semibold uppercase tracking-[0.06em] text-black/40">
              Proceed to checkout <ArrowRight className="h-4 w-4" />
            </div>
          ) : (
            <Link
              href="/checkout"
              className="app-press mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-[#1f1f1f] px-4 text-sm font-semibold uppercase tracking-[0.06em] text-white transition-colors hover:bg-black"
            >
              <Lock className="h-4 w-4" />
              Proceed to checkout
            </Link>
          )}

          {checkoutDisabled && (
            <p className="mt-3 rounded-[12px] bg-[#f9ebe8] px-3 py-2.5 text-[13px] leading-5 text-[#b42318]">
              Some items in your bag cannot be checked out yet. Remove them and add them again from the Shop page.
            </p>
          )}

          {!isAuthenticated ? (
            <p className="mt-3 text-center text-[13px] text-[#666]">
              <Link
                href={`/login?callbackUrl=${encodeURIComponent("/cart")}`}
                className="font-semibold text-[#1f1f1f] underline underline-offset-2"
              >
                Sign in
              </Link>{" "}
              for faster checkout, or continue as a guest.
            </p>
          ) : null}

          <div className="mt-5 border-t border-[#ece8e1] pt-4">
            <Image
              src="/payments-icons.webp"
              alt="UPI, Mastercard, Visa, RuPay and Amazon Pay accepted"
              width={180}
              height={20}
              className="mx-auto h-auto w-full max-w-[240px] opacity-80"
            />
            <p className="mt-2 text-center text-[12px] leading-5 text-[#6f685e]">
              Encrypted payment. We never store card or UPI details.
            </p>
          </div>

          <ShippingPartnersCompact className="mt-5 border-t border-[#ece8e1] pt-4" />
        </aside>
      </div>

      {/* Phones: the total and the next step stay pinned above the tab bar. */}
      <div className="h-[76px] lg:hidden" aria-hidden="true" />
      <div className="fixed inset-x-0 bottom-[var(--app-bottom-offset)] z-[64] border-t border-black/[0.07] bg-white px-4 py-3 shadow-[0_-10px_30px_-14px_rgba(0,0,0,0.2)] lg:hidden">
        <div className="mx-auto flex max-w-[640px] items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[12px] text-[#6b6358]">Subtotal · {itemLabel}</p>
            <p className="text-[18px] font-semibold leading-tight text-[#1f1b16]">{formatPrice(subtotal)}</p>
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
