"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import AddToCartButton from "@/components/cart/AddToCartButton";
import WishlistHeart from "@/components/wishlist/WishlistHeart";
import { useCurrency } from "@/components/currency/CurrencyProvider";
import type { RoomProductCard as RoomProduct } from "@/lib/rooms";

type Props = {
  product: RoomProduct;
  /** Heading level that fits the section the card sits in. */
  as?: "h3" | "h4";
};

export default function RoomProductCard({ product, as: Heading = "h3" }: Props) {
  const { formatPrice } = useCurrency();
  const discount =
    product.price !== null && product.regularPrice !== null
      ? Math.round((1 - product.price / product.regularPrice) * 100)
      : 0;

  return (
    <article className="group relative flex h-full flex-col">
      <Link
        href={`/shop/${product.slug}`}
        aria-label={`View ${product.name}`}
        className="absolute inset-0 z-10 rounded-[14px]"
      />
      <div className="relative aspect-[4/5] overflow-hidden rounded-[14px] bg-[#ebe6dd]">
        <Image
          src={product.image}
          alt={product.imageAlt}
          fill
          sizes="(max-width: 767px) 50vw, (max-width: 1279px) 33vw, 25vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        {product.hoverImage && (
          <Image
            src={product.hoverImage}
            alt=""
            fill
            sizes="(max-width: 767px) 50vw, (max-width: 1279px) 33vw, 25vw"
            className="hidden object-cover opacity-0 transition-opacity duration-500 group-focus-within:opacity-100 group-hover:opacity-100 md:block"
          />
        )}
        {discount >= 5 && (
          <span className="absolute left-3 top-3 rounded-full bg-[#1f7a4d] px-2.5 py-1 text-[12px] font-semibold text-white">
            {discount}% off
          </span>
        )}
      </div>
      <WishlistHeart
        product={{
          woocommerceProductId: product.id,
          title: product.name,
          image: product.image,
          price: product.price ?? undefined,
          href: `/shop/${product.slug}`,
        }}
        className="absolute right-3 top-3 z-20"
      />

      <Heading className="mt-3.5 line-clamp-2 font-display text-[16px] leading-snug text-[#1f1f1f] md:text-[19px]">
        {product.name}
      </Heading>
      {product.price !== null && (
        <p className="mt-1 text-[14px] text-[#5b5b5b] md:text-[15px]">
          {product.hasOptions && "From "}
          <span className="font-semibold text-[#1f1f1f]">{formatPrice(product.price)}</span>
          {product.regularPrice !== null && (
            <>
              {" "}
              <span className="sr-only">Original price </span>
              <s className="text-[#767676]">{formatPrice(product.regularPrice)}</s>
            </>
          )}
        </p>
      )}
      <div className="relative z-20 mt-auto self-start pt-3">
        {product.hasOptions ? (
          <Link
            href={`/shop/${product.slug}`}
            className="app-press inline-flex items-center gap-2 border border-[#2c2c2c]/30 px-3 py-1.5 text-[12px] font-medium uppercase tracking-[0.06em] text-[#2c2c2c] transition-colors hover:bg-[#2c2c2c] hover:text-white"
          >
            Choose size
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        ) : (
          <AddToCartButton
            id={product.id}
            woocommerceProductId={product.id}
            title={product.name}
            image={product.image}
            subtitle="Handmade painting"
            price={product.price ?? undefined}
          />
        )}
      </div>
    </article>
  );
}
