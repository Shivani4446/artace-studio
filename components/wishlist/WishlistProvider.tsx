"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { trackArtistEvent } from "@/lib/artist-events/client";

export type WishlistProduct = {
  id: number | string;
  woocommerceProductId?: number;
  title: string;
  image: string;
  subtitle?: string;
  price?: number;
  href?: string;
};

export type WishlistItem = WishlistProduct;

type WishlistContextValue = {
  items: WishlistItem[];
  itemCount: number;
  addItem: (product: WishlistProduct) => void;
  removeItem: (id: WishlistItem["id"]) => void;
  clearWishlist: () => void;
  isInWishlist: (id: WishlistItem["id"]) => boolean;
  // False until the saved list has been read from localStorage.
  isHydrated: boolean;
};

const STORAGE_KEY = "artace-wishlist";

const WishlistContext = createContext<WishlistContextValue | undefined>(undefined);

const parseStoredWishlist = (value: string | null): WishlistItem[] => {
  if (!value) return [];

  try {
    const parsed = JSON.parse(value) as WishlistItem[];
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (item) =>
        item &&
        (typeof item.id === "string" || typeof item.id === "number") &&
        (item.woocommerceProductId === undefined ||
          typeof item.woocommerceProductId === "number") &&
        typeof item.title === "string" &&
        typeof item.image === "string"
    );
  } catch {
    return [];
  }
};

export const WishlistProvider = ({ children }: { children: React.ReactNode }) => {
  // Start empty on both server and client, then load from localStorage after
  // mount (same pattern as CartProvider). Reading storage in the initializer
  // made the navbar's wishlist badge differ from the server HTML and broke
  // hydration on every page whenever the wishlist was non-empty.
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setItems(parseStoredWishlist(window.localStorage.getItem(STORAGE_KEY)));
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, isHydrated]);

  // Latest items, so add/remove can report a real change to the artist portal
  // outside the state updater (React may run updaters twice).
  const itemsRef = useRef<WishlistItem[]>([]);
  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const addItem = useCallback((product: WishlistProduct) => {
    if (!itemsRef.current.some((item) => item.id === product.id)) {
      itemsRef.current = [...itemsRef.current, product];
      trackArtistEvent("wishlist_add", product.id);
    }
    setItems((prevItems) => {
      const exists = prevItems.some((item) => item.id === product.id);
      if (exists) return prevItems;
      return [...prevItems, product];
    });
  }, []);

  const removeItem = useCallback((id: WishlistItem["id"]) => {
    if (itemsRef.current.some((item) => item.id === id)) {
      itemsRef.current = itemsRef.current.filter((item) => item.id !== id);
      trackArtistEvent("wishlist_remove", id);
    }
    setItems((prevItems) => prevItems.filter((item) => item.id !== id));
  }, []);

  const clearWishlist = useCallback(() => {
    setItems([]);
  }, []);

  const isInWishlist = useCallback(
    (id: WishlistItem["id"]) => items.some((item) => item.id === id),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      itemCount: items.length,
      addItem,
      removeItem,
      clearWishlist,
      isInWishlist,
      isHydrated,
    }),
    [items, addItem, removeItem, clearWishlist, isInWishlist, isHydrated]
  );

  return (
    <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);

  if (!context) {
    throw new Error("useWishlist must be used within a WishlistProvider");
  }

  return context;
};
