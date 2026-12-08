"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { useWishlist, type WishlistProduct } from "@/components/wishlist/WishlistProvider";

type WishlistHeartProps = {
  product: Omit<WishlistProduct, "id"> & { woocommerceProductId: number };
  className?: string;
};

/**
 * Save-for-later heart for product cards. One tap, no page change: saving
 * is the low-commitment step for a shopper who isn't ready to buy yet, and
 * the saved list (bottom tab bar) brings them back. Uses the same id the
 * product page uses for the default size, so both places agree.
 */
export default function WishlistHeart({ product, className = "" }: WishlistHeartProps) {
  const { addItem, removeItem, isInWishlist } = useWishlist();
  const [mounted, setMounted] = useState(false);
  const [popKey, setPopKey] = useState(0);
  useEffect(() => setMounted(true), []);

  const id = `${product.woocommerceProductId}-default`;
  const saved = mounted && isInWishlist(id);

  const toggle = (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (saved) {
      removeItem(id);
      return;
    }
    addItem({ ...product, id });
    setPopKey((key) => key + 1);
    navigator.vibrate?.(10);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${product.title} from saved` : `Save ${product.title}`}
      className={`app-press inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-[0_2px_10px_rgba(0,0,0,0.12)] backdrop-blur-sm transition-colors ${className}`}
    >
      <Heart
        key={popKey}
        className={`h-[18px] w-[18px] ${popKey ? "app-badge-pop" : ""} ${saved ? "fill-[#b4452f] text-[#b4452f]" : "text-[#2f2b26]"}`}
        strokeWidth={1.9}
      />
    </button>
  );
}
