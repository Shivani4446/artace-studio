"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import { useAuthSession } from "@/components/auth/AuthSessionProvider";
import { useCart } from "@/components/cart/CartProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";

type NavLink = { label: string; href: string };
type MenuGroup = { title: string; links: NavLink[] };
type MenuId = "shop" | "about";

// Category links use the shop's ?category= filter (WooCommerce slugs). Only
// categories that currently have products are listed.
const SHOP_MENU_GROUPS: MenuGroup[] = [
  {
    title: "Shop by category",
    links: [
      { label: "Shop all", href: "/samora/shop" },
      { label: "Tote Bags", href: "/samora/shop?category=tote-bags" },
      { label: "Tea Coasters", href: "/samora/shop?category=tea-coaster" },
    ],
  },
  {
    title: "Gifting",
    links: [
      { label: "Build a Hamper", href: "/samora/hampers" },
      { label: "Corporate Gifting", href: "/samora/corporate-gifting" },
      { label: "Gift Cards", href: "/gift-cards" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Track My Order", href: "/samora/track-order" },
      { label: "Care & Materials Guide", href: "/samora/care-guide" },
      { label: "Shipping & Returns", href: "/samora/shipping-returns" },
    ],
  },
];

const ABOUT_MENU_GROUPS: MenuGroup[] = [
  {
    title: "About Samora",
    links: [
      { label: "Our Story", href: "/samora/our-story" },
      { label: "Our Craft", href: "/samora#craft" },
      { label: "Our Process", href: "/samora/our-process" },
    ],
  },
  {
    title: "Read",
    links: [
      { label: "Journal", href: "/samora/journal" },
      { label: "FAQ", href: "/samora#faq" },
    ],
  },
];

const MENUS: Record<MenuId, { label: string; groups: MenuGroup[]; panel: NavLink & { title: string; body: string; image: string } }> = {
  shop: {
    label: "Shop",
    groups: SHOP_MENU_GROUPS,
    panel: {
      label: "Shop the collection",
      href: "/samora/shop",
      title: "Made slowly, by hand.",
      body: "Tote bags, coasters and gifts from natural materials.",
      image: "/samora-section-image.webp",
    },
  },
  about: {
    label: "About",
    groups: ABOUT_MENU_GROUPS,
    panel: {
      label: "Read our story",
      href: "/samora/our-story",
      title: "The people behind each piece.",
      body: "How Samora pieces are made, and who makes them.",
      image: "/samora-hero-bg.webp",
    },
  },
};

const NAV_ITEMS: Array<{ menuId: MenuId } | NavLink> = [
  { menuId: "shop" },
  { menuId: "about" },
  { label: "Corporate Gifting", href: "/samora/corporate-gifting" },
  { label: "FAQ", href: "/samora#faq" },
];

const WHATSAPP_HREF =
  "https://wa.me/919657609102?text=" +
  encodeURIComponent("Hi Samora, I'd like to know more about your handcrafted collection.");

const SamoraNavbar = () => {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const [expandedMobile, setExpandedMobile] = useState<MenuId | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [mobileSearchValue, setMobileSearchValue] = useState("");
  const { itemCount } = useCart();
  const { items: wishlistItems } = useWishlist();
  const samoraWishlistCount = wishlistItems.filter((item) =>
    item.href?.startsWith("/samora/shop/")
  ).length;
  const { status: authStatus } = useAuthSession();
  const isAuthenticated = authStatus === "authenticated";
  const accountHref = isAuthenticated
    ? "/dashboard"
    : `/login?callbackUrl=${encodeURIComponent("/samora")}`;

  const closeMenus = () => {
    setOpenMenu(null);
    setIsMenuOpen(false);
  };

  useEffect(() => {
    if (!openMenu) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenu(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openMenu]);

  const goToSearch = (value: string) => {
    const query = value.trim();
    if (!query) return;
    router.push(`/samora/shop?q=${encodeURIComponent(query)}`);
    setIsSearchOpen(false);
    setIsMenuOpen(false);
  };

  return (
    <header
      className="sticky top-0 z-[60] border-b border-[#2b2420]/10 bg-[#fbf6ef]/95 backdrop-blur"
      onMouseLeave={() => setOpenMenu(null)}
    >
      <div className="mx-auto flex h-[76px] max-w-[1320px] items-center justify-between px-5 md:px-10">
        <Link href="/samora" onClick={() => setIsMenuOpen(false)}>
          <Image
            src="/samroa-logo.svg"
            alt="Samora by Artace Studio"
            width={190}
            height={125}
            className="h-11 w-auto md:h-14"
            priority
          />
        </Link>

        <nav className="hidden items-center gap-6 lg:flex">
          {NAV_ITEMS.map((item) =>
            "menuId" in item ? (
              <button
                key={item.menuId}
                type="button"
                onClick={() => {
                  setIsSearchOpen(false);
                  setOpenMenu((current) => (current === item.menuId ? null : item.menuId));
                }}
                onMouseEnter={() => {
                  // Once a menu is open, moving along the bar switches panels.
                  if (openMenu && openMenu !== item.menuId) setOpenMenu(item.menuId);
                }}
                aria-expanded={openMenu === item.menuId}
                aria-controls="samora-mega-menu"
                aria-haspopup="true"
                className={`inline-flex items-center gap-1 whitespace-nowrap text-[14.5px] font-medium transition-colors hover:text-[#c1683d] ${
                  openMenu === item.menuId ? "text-[#c1683d]" : "text-[#3f382f]"
                }`}
              >
                {MENUS[item.menuId].label}
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-200 ${openMenu === item.menuId ? "rotate-180" : ""}`}
                  strokeWidth={1.75}
                />
              </button>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                onMouseEnter={() => setOpenMenu(null)}
                className="whitespace-nowrap text-[14.5px] font-medium text-[#3f382f] transition-colors hover:text-[#c1683d]"
              >
                {item.label}
              </Link>
            )
          )}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="https://artacestudio.com"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#2b2420]/20 px-4 py-2.5 text-[13.5px] font-medium text-[#2b2420] transition-colors hover:border-[#2b2420]/40"
          >
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2} />
            Artace Studio
          </Link>
          <Link
            href={WHATSAPP_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#c1683d] px-5 py-2.5 text-[14px] font-medium text-white transition-colors hover:bg-[#a8552f]"
          >
            <WhatsAppIcon className="h-[18px] w-[18px]" />
            Get in Touch
          </Link>
          <button
            type="button"
            onClick={() => {
              setOpenMenu(null);
              setIsSearchOpen((open) => !open);
            }}
            aria-label={isSearchOpen ? "Close search" : "Search"}
            aria-expanded={isSearchOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2b2420]/20 text-[#2b2420] transition-colors hover:border-[#2b2420]/40"
          >
            <Search className="h-4 w-4" strokeWidth={1.75} />
          </button>
          <Link
            href={accountHref}
            aria-label={isAuthenticated ? "Account" : "Sign in"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2b2420]/20 text-[#2b2420] transition-colors hover:border-[#2b2420]/40"
          >
            <UserRound className="h-4 w-4" strokeWidth={1.75} />
          </Link>
          <Link
            href="/samora/wishlist"
            aria-label="Wishlist"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2b2420]/20 text-[#2b2420] transition-colors hover:border-[#2b2420]/40"
          >
            <Heart className="h-4 w-4" strokeWidth={1.75} />
            {samoraWishlistCount > 0 ? (
              <span className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#c1683d] px-1 text-[10px] font-semibold text-white">
                {samoraWishlistCount}
              </span>
            ) : null}
          </Link>
          <Link
            href="/samora/cart"
            aria-label="Cart"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2b2420]/20 text-[#2b2420] transition-colors hover:border-[#2b2420]/40"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
            {itemCount > 0 ? (
              <span className="absolute -right-1.5 -top-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#c1683d] px-1 text-[10px] font-semibold text-white">
                {itemCount}
              </span>
            ) : null}
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href={accountHref}
            aria-label={isAuthenticated ? "Account" : "Sign in"}
            className="inline-flex h-10 w-10 items-center justify-center text-[#2b2420]"
          >
            <UserRound className="h-5 w-5" strokeWidth={1.75} />
          </Link>
          <Link
            href="/samora/wishlist"
            aria-label="Wishlist"
            className="relative inline-flex h-10 w-10 items-center justify-center text-[#2b2420]"
          >
            <Heart className="h-5 w-5" strokeWidth={1.75} />
            {samoraWishlistCount > 0 ? (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#c1683d] px-1 text-[9px] font-semibold text-white">
                {samoraWishlistCount}
              </span>
            ) : null}
          </Link>
          <Link
            href="/samora/cart"
            aria-label="Cart"
            className="relative inline-flex h-10 w-10 items-center justify-center text-[#2b2420]"
          >
            <ShoppingBag className="h-5 w-5" strokeWidth={1.75} />
            {itemCount > 0 ? (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#c1683d] px-1 text-[9px] font-semibold text-white">
                {itemCount}
              </span>
            ) : null}
          </Link>
          <button
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center text-[#2b2420]"
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Desktop mega menu. Padding (not margin) above the panel keeps the gap
          inside the header's hover area so moving down into it doesn't close it. */}
      <div
        className={`absolute inset-x-0 top-full hidden transition-all duration-200 lg:block ${
          openMenu ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <div className="mx-auto max-w-[1320px] px-5 pt-3 md:px-10">
          {openMenu ? (
            <div
              id="samora-mega-menu"
              className="max-h-[calc(100dvh-110px)] overflow-y-auto overscroll-contain rounded-[20px] border border-[#2b2420]/10 bg-[#f3ead9] p-4 shadow-[0_20px_50px_rgba(43,36,32,0.14)]"
            >
              <div className="grid grid-cols-[minmax(0,1fr)_280px] items-stretch gap-4">
                <div
                  className="grid gap-4"
                  style={{ gridTemplateColumns: `repeat(${MENUS[openMenu].groups.length}, minmax(0, 1fr))` }}
                >
                  {MENUS[openMenu].groups.map((group) => (
                    <section key={group.title} className="min-w-0 rounded-[16px] bg-[#fbf6ef] px-3 py-4">
                      <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#c1683d]">
                        {group.title}
                      </p>
                      <div className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-0.5">
                        {group.links.map((link) => (
                          <Link
                            key={link.href + link.label}
                            href={link.href}
                            onClick={() => setOpenMenu(null)}
                            className="group flex min-h-9 min-w-0 items-center justify-between gap-2 rounded-[10px] px-2 py-1.5 text-[14px] text-[#2b2420] transition-colors hover:bg-[#f3ead9] hover:text-[#c1683d]"
                          >
                            <span className="min-w-0 truncate">{link.label}</span>
                            <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100" />
                          </Link>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>

                <Link
                  href={MENUS[openMenu].panel.href}
                  onClick={() => setOpenMenu(null)}
                  className="group relative min-h-[220px] overflow-hidden rounded-[16px] bg-[#e8dcc6]"
                >
                  <Image
                    src={MENUS[openMenu].panel.image}
                    alt=""
                    fill
                    sizes="280px"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#2b2420]/85 via-[#2b2420]/35 to-transparent px-5 py-5 text-white">
                    <p className="font-samora-display text-[21px] leading-[1.15]">{MENUS[openMenu].panel.title}</p>
                    <p className="mt-1.5 text-[13px] leading-[1.5] text-white/80">{MENUS[openMenu].panel.body}</p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-[13.5px] font-medium">
                      {MENUS[openMenu].panel.label}
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {isSearchOpen ? (
        <div className="hidden border-t border-[#2b2420]/10 bg-[#fbf6ef] px-5 py-4 lg:block md:px-10">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              goToSearch(searchValue);
            }}
            className="mx-auto flex max-w-[560px] items-center gap-2 rounded-full border border-[#2b2420]/20 bg-white px-4 py-2.5"
          >
            <Search className="h-4 w-4 shrink-0 text-[#8a7c68]" strokeWidth={1.75} />
            <input
              type="text"
              value={searchValue}
              onChange={(event) => setSearchValue(event.target.value)}
              placeholder="Search tote bags, coasters, trays, name plates..."
              autoFocus
              className="w-full bg-transparent text-[14.5px] text-[#2b2420] outline-none placeholder:text-[#8a7c68]"
            />
          </form>
        </div>
      ) : null}

      {isMenuOpen ? (
        <div className="max-h-[calc(100dvh-76px-var(--app-bottom-offset))] overflow-y-auto overscroll-contain border-t border-[#2b2420]/10 bg-[#fbf6ef] px-5 pb-6 pt-2 lg:hidden">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              goToSearch(mobileSearchValue);
            }}
            className="mb-3 flex items-center gap-2 rounded-full border border-[#2b2420]/20 bg-white px-4 py-2.5"
          >
            <Search className="h-4 w-4 shrink-0 text-[#8a7c68]" strokeWidth={1.75} />
            <input
              type="text"
              value={mobileSearchValue}
              onChange={(event) => setMobileSearchValue(event.target.value)}
              placeholder="Search Samora..."
              className="w-full bg-transparent text-[14.5px] text-[#2b2420] outline-none placeholder:text-[#8a7c68]"
            />
          </form>
          <nav className="flex flex-col">
            {NAV_ITEMS.map((item) =>
              "menuId" in item ? (
                <div key={item.menuId} className="border-b border-[#2b2420]/[0.06]">
                  <button
                    type="button"
                    onClick={() => setExpandedMobile((current) => (current === item.menuId ? null : item.menuId))}
                    aria-expanded={expandedMobile === item.menuId}
                    className="flex w-full items-center justify-between py-3 text-[15px] font-medium text-[#3f382f]"
                  >
                    {MENUS[item.menuId].label}
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${expandedMobile === item.menuId ? "rotate-180" : ""}`}
                      strokeWidth={1.75}
                    />
                  </button>
                  {expandedMobile === item.menuId ? (
                    <div className="space-y-3 pb-3">
                      {MENUS[item.menuId].groups.map((group) => (
                        <div key={group.title}>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#c1683d]">
                            {group.title}
                          </p>
                          <div className="mt-1 flex flex-col">
                            {group.links.map((link) => (
                              <Link
                                key={link.href + link.label}
                                href={link.href}
                                onClick={closeMenus}
                                className="py-2 text-[14.5px] text-[#3f382f]"
                              >
                                {link.label}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMenus}
                  className="border-b border-[#2b2420]/[0.06] py-3 text-[15px] font-medium text-[#3f382f]"
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>
          <div className="mt-4 flex flex-col gap-3">
            <Link
              href="https://artacestudio.com"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-[#2b2420]/20 px-5 py-3 text-[14px] font-medium text-[#2b2420]"
            >
              <ArrowLeft className="h-4 w-4" strokeWidth={2} />
              Back to Artace Studio
            </Link>
            <Link
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#c1683d] px-5 py-3 text-[14px] font-medium text-white"
            >
              <WhatsAppIcon className="h-[18px] w-[18px]" />
              Get in Touch
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
};

export default SamoraNavbar;
