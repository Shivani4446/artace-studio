"use client";

import { useEffect } from "react";
import { trackArtistEvent } from "@/lib/artist-events/client";

// Counts one product-page view for the artist portal. Once per page load
// (and again if the product changes without a full reload).
const ProductViewTracker = ({ productId }: { productId: number }) => {
  useEffect(() => {
    trackArtistEvent("view", productId);
  }, [productId]);
  return null;
};

export default ProductViewTracker;
