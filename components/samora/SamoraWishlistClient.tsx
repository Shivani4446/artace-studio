"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Heart, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { useCurrency } from "@/components/currency/CurrencyProvider";
import { useWishlist, type WishlistItem } from "@/components/wishlist/WishlistProvider";

const SamoraWishlistClient = () => {
  const { addItem, items: cartItems } = useCart();
  const { formatPrice } = useCurrency();
  const { items: allItems, removeItem, isHydrated } = useWishlist();

  // The wishlist is shared across both storefronts (same account, same
  // localStorage list) — scope this page to Samora items only, the same way
  // the navbar's wishlist count does.
  const items = allItems.filter((item) => item.href?.startsWith("/samora/shop/"));

  // Saved list loads from localStorage after mount: placeholder, not a flash of "empty".
  if (!isHydrated) {
    return (
      <main className="mx-auto w-full max-w-[1280px] px-4 pb-10 pt-6 sm:px-6 md:px-10 md:pb-14 md:pt-8" aria-busy="true">
        <div className="mb-6 h-9 w-48 animate-pulse rounded bg-[#2b2420]/[0.06]" />
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index}>
              <div className="aspect-square w-full animate-pulse rounded-[14px] bg-[#2b2420]/[0.06]" />
              <div className="mt-3 h-4 w-3/4 animate-pulse rounded bg-[#2b2420]/[0.06]" />
              <div className="mt-2 h-4 w-1/3 animate-pulse rounded bg-[#2b2420]/[0.06]" />
            </div>
          ))}
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="mx-auto flex min-h-[65vh] w-full max-w-[1320px] flex-col items-center justify-center px-5 py-16 text-center md:px-10">
        <div className="mb-6 rounded-full bg-[#f3ead9] p-6">
          <Heart className="h-10 w-10 text-[#8a7c68]" strokeWidth={1.5} />
        </div>
        <h1 className="font-samora-display text-[32px] leading-[1.15] text-[#2b2420] sm:text-[38px]">
          Your wishlist is empty
        </h1>
        <p className="mt-4 max-w-[440px] text-[16px] leading-[1.7] text-[#5c5344]">
          Tap the heart on any piece to save it here and come back to it anytime.
        </p>
        <Link
          href="/samora/shop"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#c1683d] px-6 py-3 text-[14.5px] font-medium text-white transition-colors hover:bg-[#a8552f]"
        >
          Explore the collection
          <ArrowRight className="h-4 w-4" strokeWidth={2} />
        </Link>
      </main>
    );
  }

  const isInCart = (id: WishlistItem["id"]) => cartItems.some((cartItem) => cartItem.id === id);
  const addToCart = (item: WishlistItem) =>
    addItem(
      {
        id: item.id,
        woocommerceProductId: item.woocommerceProductId,
        title: item.title,
        image: item.image,
        subtitle: item.subtitle,
        price: item.price ?? 0,
      },
      1
    );
  const itemsNotInCart = items.filter((item) => !isInCart(item.id));
  const itemLabel = `${items.length} ${items.length === 1 ? "piece" : "pieces"}`;

  return (
    <main className="mx-auto w-full max-w-[1280px] px-4 pb-10 pt-6 sm:px-6 md:px-10 md:pb-14 md:pt-8">
      {/* Title, count and the bulk actions share one line: no tall hero above the grid. */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 md:mb-6">
        <h1 className="font-samora-display text-[30px] leading-none text-[#2b2420] md:text-[38px]">
          Wishlist
          <span className="ml-3 align-middle font-sans text-[14px] font-normal text-[#5c5344] md:text-[15px]">
            ({itemLabel})
          </span>
        </h1>
        {itemsNotInCart.length > 1 ? (
          <button
            type="button"
            onClick={() => itemsNotInCart.forEach(addToCart)}
            className="app-press inline-flex h-10 items-center gap-2 rounded-full bg-[#c1683d] px-5 text-[13.5px] font-semibold text-white transition-colors hover:bg-[#a8552f]"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
            Add all to cart
          </button>
        ) : null}
      </div>

      {/* Image-led grid: more pieces per screen than stacked rows. */}
      <div className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-8">
        {items.map((item) => {
          const inCart = isInCart(item.id);

          return (
            <article key={item.id} className="group flex flex-col">
              <div className="relative aspect-square w-full overflow-hidden rounded-[14px] bg-[#f3ead9]">
                <Link href={item.href ?? "/samora/shop"} aria-label={`Open ${item.title}`} className="absolute inset-0">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </Link>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="app-press absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#fbf6ef]/90 text-[#5c5344] shadow-sm transition-colors hover:bg-[#fbf6ef] hover:text-[#2b2420]"
                  aria-label={`Remove ${item.title} from wishlist`}
                >
                  <X className="h-4 w-4" strokeWidth={2} />
                </button>
              </div>

              <div className="mt-2.5 flex flex-1 flex-col">
                {item.subtitle ? (
                  <p className="text-[12px] text-[#8a7c68] sm:text-[12.5px]">{item.subtitle}</p>
                ) : null}
                <h2 className="line-clamp-2 font-samora-display text-[15px] leading-snug text-[#2b2420] sm:text-[17px]">
                  <Link href={item.href ?? "/samora/shop"} className="hover:text-[#c1683d]">
                    {item.title}
                  </Link>
                </h2>
                {typeof item.price === "number" ? (
                  <p className="mt-1 text-[14px] font-semibold text-[#c1683d] sm:text-[15px]">
                    {formatPrice(item.price)}
                  </p>
                ) : null}

                <div className="mt-auto pt-3">
                  {inCart ? (
                    <Link
                      href="/samora/cart"
                      className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-[#116329]/25 bg-[#eef7f0] text-[13px] font-semibold text-[#116329]"
                    >
                      <Check className="h-4 w-4" strokeWidth={2} />
                      In cart · View
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => addToCart(item)}
                      className="app-press inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full border border-[#2b2420]/20 text-[13px] font-semibold text-[#2b2420] transition-colors hover:bg-[#2b2420] hover:text-white"
                    >
                      <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
                      Add to cart
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <Link
        href="/samora/shop"
        className="mt-8 inline-flex min-h-10 items-center gap-2 text-[14px] font-medium text-[#5c5344] transition-colors hover:text-[#c1683d]"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={2} />
        Continue shopping
      </Link>
    </main>
  );
};

export default SamoraWishlistClient;
