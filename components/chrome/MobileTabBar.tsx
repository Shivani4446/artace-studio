"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ComponentType } from "react";
import { Heart, House, LayoutGrid, ShoppingBag, UserRound } from "lucide-react";
import { useCart } from "@/components/cart/CartProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { useAuthSession } from "@/components/auth/AuthSessionProvider";

type Tab = {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  isActive: (path: string) => boolean;
  badge?: number;
};

/**
 * Routes that get their own bottom bar (product pages and custom portraits show the buy bar) or
 * shouldn't be interrupted (checkout).
 */
export const hidesMobileTabBar = (path: string) =>
  path.startsWith("/checkout") ||
  /^\/shop\/[^/]+/.test(path) ||
  path === "/custom-portraits" ||
  path.startsWith("/admin");

const SHOP_PREFIXES = ["/shop", "/collections", "/rooms", "/search", "/atelier-collection", "/original-"];

const Badge = ({ count, gold = false }: { count: number; gold?: boolean }) => {
  // Re-keying on the count replays the pop animation on every change.
  if (count <= 0) return null;
  return (
    <span
      key={count}
      className={`app-badge-pop absolute -right-2 -top-1.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full px-1 text-[10px] font-semibold leading-none ring-2 ${
        gold
          ? "bg-gradient-to-br from-[#e9d29a] to-[#b8924a] text-[#14110b] ring-[#0b0a08]"
          : "bg-[#b4452f] text-white ring-white"
      }`}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
};

export default function MobileTabBar() {
  const pathname = usePathname() || "/";
  const { itemCount } = useCart();
  const { itemCount: savedCount } = useWishlist();
  const { status } = useAuthSession();

  // Only show badges after mount: counts come from localStorage, and showing
  // them during SSR would mismatch the server render.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // A light tick on Android when the bag count goes up.
  const previousCount = useRef(itemCount);
  useEffect(() => {
    if (mounted && itemCount > previousCount.current) navigator.vibrate?.(12);
    previousCount.current = itemCount;
  }, [itemCount, mounted]);

  if (hidesMobileTabBar(pathname)) return null;

  // The Atelier is dark, ivory and gold; the bar follows it there.
  const isAtelier = pathname === "/atelier-collection";

  const tabs: Tab[] = [
    { label: "Home", href: "/", icon: House, isActive: (p) => p === "/" },
    {
      label: "Shop",
      href: "/shop",
      icon: LayoutGrid,
      isActive: (p) => SHOP_PREFIXES.some((prefix) => p.startsWith(prefix)),
    },
    {
      label: "Saved",
      href: "/wishlist",
      icon: Heart,
      isActive: (p) => p.startsWith("/wishlist"),
      badge: mounted ? savedCount : 0,
    },
    {
      label: "Bag",
      href: "/cart",
      icon: ShoppingBag,
      isActive: (p) => p.startsWith("/cart"),
      badge: mounted ? itemCount : 0,
    },
    {
      label: "Account",
      href: status === "authenticated" ? "/dashboard" : "/login",
      icon: UserRound,
      isActive: (p) => ["/dashboard", "/account", "/login", "/signup"].some((prefix) => p.startsWith(prefix)),
    },
  ];

  return (
    <nav
      data-mobile-tabbar
      aria-label="Main"
      className={`fixed inset-x-0 bottom-0 z-[65] pb-[env(safe-area-inset-bottom)] md:hidden ${
        isAtelier
          ? "border-t border-[#c9a961]/25 bg-[#0b0a08]/90 shadow-[0_-18px_40px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl"
          : "border-t border-black/[0.06] bg-white"
      }`}
    >
      <ul className="mx-auto flex h-[62px] max-w-[520px] items-stretch justify-around px-1">
        {tabs.map((tab) => {
          const active = tab.isActive(pathname);
          const Icon = tab.icon;
          return (
            <li key={tab.label} className="flex-1">
              <Link
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className="app-press relative flex h-full flex-col items-center justify-center gap-1"
              >
                <span
                  aria-hidden="true"
                  className={`absolute top-0 h-[3px] w-7 rounded-b-full transition-all duration-300 ${
                    isAtelier ? "bg-gradient-to-r from-[#b8924a] via-[#f1dfa6] to-[#b8924a]" : "bg-[#1f1b16]"
                  } ${
                    active ? "opacity-100" : "scale-x-0 opacity-0"
                  }`}
                />
                <span className="relative">
                  <Icon
                    className={`h-[23px] w-[23px] transition-colors ${
                      isAtelier
                        ? active
                          ? "text-[#e9d29a]"
                          : "text-[#f4efe6]/55"
                        : active
                          ? "text-[#1f1b16]"
                          : "text-[#8a8378]"
                    }`}
                    strokeWidth={active ? 2.1 : 1.7}
                  />
                  {tab.badge ? <Badge count={tab.badge} gold={isAtelier} /> : null}
                </span>
                <span
                  className={`text-[10.5px] leading-none tracking-[0.01em] ${
                    isAtelier
                      ? active
                        ? "font-semibold text-[#e9d29a]"
                        : "font-medium text-[#f4efe6]/55"
                      : active
                        ? "font-semibold text-[#1f1b16]"
                        : "font-medium text-[#8a8378]"
                  }`}
                >
                  {tab.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
