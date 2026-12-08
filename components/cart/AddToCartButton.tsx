"use client";

import React, { useEffect, useState } from "react";
import { Check, ShoppingCart } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";

type AddToCartButtonProps = {
  id: number | string;
  woocommerceProductId?: number;
  woocommerceVariationId?: number;
  title: string;
  image: string;
  subtitle?: string;
  price?: number;
  quantity?: number;
  className?: string;
};

const AddToCartButton = ({
  id,
  woocommerceProductId,
  woocommerceVariationId,
  title,
  image,
  subtitle,
  price,
  quantity,
  className = "",
}: AddToCartButtonProps) => {
  const { addItem } = useCart();
  // Brief "Added" state on the button itself, so the tap visibly landed
  // even before the bag toast slides in.
  const [justAdded, setJustAdded] = useState(false);
  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1600);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  return (
    <button
      type="button"
      onClick={() => {
        setJustAdded(true);
        addItem(
          {
            id,
            woocommerceProductId,
            woocommerceVariationId,
            title,
            image,
            subtitle,
            price,
          },
          quantity
        );
      }}
      aria-live="polite"
      className={`app-press inline-flex items-center gap-2 border px-3 py-1.5 text-[12px] font-medium uppercase tracking-[0.06em] transition-colors ${
        justAdded
          ? "border-[#1f7a4d] bg-[#1f7a4d] text-white"
          : "border-[#2c2c2c]/30 text-[#2c2c2c] hover:bg-[#2c2c2c] hover:text-white"
      } ${className}`}
    >
      {justAdded ? (
        <Check className="h-3.5 w-3.5" strokeWidth={2.4} />
      ) : (
        <ShoppingCart className="h-3.5 w-3.5" strokeWidth={1.8} />
      )}
      {justAdded ? "Added" : "Add to Cart"}
    </button>
  );
};

export default AddToCartButton;

