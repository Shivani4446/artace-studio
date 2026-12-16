"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Heart, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { useCurrency } from "@/components/currency/CurrencyProvider";
import { useWishlist, type WishlistItem } from "@/components/wishlist/WishlistProvider";

const WishlistPageClient = () => {
  const { addItem, items: cartItems } = useCart();
  const { formatPrice } = useCurrency();
  const { items, itemCount, removeItem, clearWishlist, isHydrated } = useWishlist();

  // The saved list lives in localStorage: show a placeholder until it has
  // loaded instead of flashing the empty state.
  if (!isHydrated) {
    return (
      <main className="mx-auto w-full max-w-[1280px] px-4 pb-10 pt-6 sm:px-6 md:px-10 md:pb-14 md:pt-8" aria-busy="true">
        <div className="mb-6 h-9 w-48 animate-pulse rounded bg-black/[0.06]" />
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index}>
              <div className="aspect-square w-full animate-pulse rounded-[12px] bg-black/[0.06]" />
              <div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-black/[0.06]" />
              <div className="mt-2 h-4 w-1/3 animate-pulse rounded bg-black/[0.06]" />
            </div>
          ))}
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto flex min-h-[70vh] w-full max-w-[1440px] flex-col items-center justify-center px-4 py-16 text-center sm:px-6 md:px-12">
        <div className="mb-6 rounded-full bg-[#F5F5F5] p-6">
          <Heart className="h-12 w-12 text-[#666]" />
        </div>
        <h1 className="font-display text-[32px] text-[#222] md:text-5xl">Your wishlist is empty</h1>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#666] md:mt-4 md:text-lg">
          Tap the heart on any painting to save it here and compare later.
        </p>
        <Link
          href="/shop"
          className="app-press mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-[14px] bg-[#222] px-8 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-black"
        >
          Browse paintings
          <ArrowRight className="h-4 w-4" />
        </Link>
      </main>
    );
  }

  const isInBag = (id: WishlistItem["id"]) => cartItems.some((cartItem) => cartItem.id === id);
  const itemsNotInBag = items.filter((item) => !isInBag(item.id));
  const itemLabel = `${itemCount} ${itemCount === 1 ? "painting" : "paintings"}`;

  return (
    <main className="mx-auto w-full max-w-[1280px] px-4 pb-10 pt-6 sm:px-6 md:px-10 md:pb-14 md:pt-8">
      {/* Title, count and the bulk actions share one line: no tall hero above the grid. */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 md:mb-6">
        <h1 className="font-display text-[30px] leading-none text-[#222] md:text-[38px]">
          Wishlist
          <span className="ml-3 align-middle font-sans text-[14px] font-normal text-[#666] md:text-[15px]">
            ({itemLabel})
          </span>
        </h1>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clearWishlist}
            className="min-h-10 px-2 text-[13px] font-medium text-[#666] underline underline-offset-4 hover:text-[#111]"
          >
            Clear all
          </button>
          {itemsNotInBag.length > 1 ? (
            <button
              type="button"
              onClick={() => itemsNotInBag.forEach((item) => addItem(item, 1))}
              className="app-press inline-flex h-10 items-center gap-2 rounded-[12px] bg-[#1f1f1f] px-4 text-[13px] font-semibold text-white transition-colors hover:bg-black"
            >
              <ShoppingBag className="h-4 w-4" />
              Add all to bag
            </button>
          ) : null}
        </div>
      </div>

      {/* Image-led grid: more paintings per screen than stacked rows. */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-8">
        {items.map((item) => {
          const inBag = isInBag(item.id);
          const image = (
            <Image
              src={item.image}
              alt={item.title}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
              className="object-cover transition-transform duration-700 group-hover:scale-105"
            />
          );

          return (
            <article key={item.id} className="group flex flex-col">
              <div className="relative aspect-square w-full overflow-hidden rounded-[12px] bg-[#F5F5F5]">
                {item.href ? (
                  <Link href={item.href} aria-label={`Open ${item.title}`} className="absolute inset-0">
                    {image}
                  </Link>
                ) : (
                  image
                )}
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="app-press absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#444] shadow-sm transition-colors hover:bg-white hover:text-[#111]"
                  aria-label={`Remove ${item.title} from wishlist`}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-2.5 flex flex-1 flex-col">
                <h2 className="line-clamp-2 font-display text-[15px] leading-snug text-[#222] sm:text-[17px]">
                  {item.href ? (
                    <Link href={item.href} className="hover:underline">
                      {item.title}
                    </Link>
                  ) : (
                    item.title
                  )}
                </h2>
                {typeof item.price === "number" ? (
                  <p className="mt-1 text-[14px] font-medium text-[#222] sm:text-[15px]">
                    {formatPrice(item.price)}
                  </p>
                ) : null}

                <div className="mt-auto pt-3">
                  {inBag ? (
                    <Link
                      href="/cart"
                      className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-[10px] border border-[#1f7a4d]/30 bg-[#eef7f0] text-[13px] font-semibold text-[#1f7a4d]"
                    >
                      <Check className="h-4 w-4" />
                      In bag · View
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => addItem(item, 1)}
                      className="app-press inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-[10px] border border-[#1f1f1f]/20 text-[13px] font-semibold text-[#1f1f1f] transition-colors hover:bg-[#1f1f1f] hover:text-white"
                    >
                      <ShoppingBag className="h-4 w-4" />
                      Add to bag
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <Link
        href="/shop"
        className="mt-8 inline-flex min-h-10 items-center gap-2 text-sm font-medium text-[#666] transition-colors hover:text-[#222]"
      >
        <ArrowLeft className="h-4 w-4" />
        Continue shopping
      </Link>
    </main>
  );
};

export default WishlistPageClient;
