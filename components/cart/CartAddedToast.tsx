"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Check, X } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { useCurrency } from "@/components/currency/CurrencyProvider";

const VISIBLE_MS = 4200;

/**
 * One confirmation for every "add to bag" on the site (product page, grid
 * cards, collections, country pages): what was added, and the two next
 * steps. Sits above the mobile tab bar / buy bar via --app-bottom-offset.
 */
export default function CartAddedToast() {
  const { lastAdded, dismissLastAdded, itemCount } = useCart();
  const { formatPrice } = useCurrency();
  const pathname = usePathname();

  useEffect(() => {
    if (!lastAdded) return;
    const timer = window.setTimeout(dismissLastAdded, VISIBLE_MS);
    return () => window.clearTimeout(timer);
  }, [lastAdded, dismissLastAdded]);

  // Navigating away (e.g. tapping "View bag") closes it.
  useEffect(() => {
    dismissLastAdded();
  }, [pathname, dismissLastAdded]);

  if (!lastAdded) return null;
  const { product, quantity } = lastAdded;

  return (
    <div
      key={lastAdded.at}
      role="status"
      aria-live="polite"
      className="app-toast-enter fixed inset-x-3 bottom-[calc(var(--app-bottom-offset)+12px)] z-[96] mx-auto max-w-[440px] rounded-[20px] bg-[#1f1b16] p-3 text-white shadow-[0_24px_60px_-20px_rgba(0,0,0,0.6)] md:inset-x-auto md:right-6 md:bottom-6 md:mx-0 md:w-[400px]"
    >
      <div className="flex items-center gap-3">
        <span className="relative h-14 w-12 shrink-0 overflow-hidden rounded-[10px] bg-white/10">
          {product.image ? (
            <Image src={product.image} alt="" fill sizes="48px" className="object-cover" />
          ) : null}
          <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#3f9b5f] ring-2 ring-[#1f1b16]">
            <Check className="h-3 w-3" strokeWidth={3} />
          </span>
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-white/60">
            Added to your bag{quantity > 1 ? ` · ${quantity}` : ""}
          </p>
          <p className="mt-0.5 truncate font-display text-[15px] leading-snug">{product.title}</p>
          {typeof product.price === "number" ? (
            <p className="text-[13px] text-white/70">{formatPrice(product.price)}</p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={dismissLastAdded}
          aria-label="Dismiss"
          className="app-press -mr-1 -mt-6 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/60 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Link
          href="/cart"
          className="app-press inline-flex h-11 items-center justify-center rounded-[12px] border border-white/20 text-[14px] font-medium"
        >
          View bag ({itemCount})
        </Link>
        <Link
          href="/checkout"
          className="app-press inline-flex h-11 items-center justify-center rounded-[12px] bg-white text-[14px] font-semibold text-[#1f1b16]"
        >
          Checkout
        </Link>
      </div>
    </div>
  );
}
