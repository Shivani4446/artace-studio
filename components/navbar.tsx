"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ARTIST_DASHBOARD_LINKS, ARTIST_DASHBOARD_URL } from "@/lib/artists/dashboard";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  Search,
  ShoppingCart,
  Heart,
  Menu,
  X,
  Plus,
  Minus,
  Trash2,
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  Package,
  Settings,
  UserRound,
  Briefcase,
  DraftingCompass,
  Palette,
  LogIn,
  Building2,
  Handshake,
  CalendarClock,
  Scroll,
  Paintbrush,
  ImageIcon,
  MessagesSquare,
  type LucideIcon,
} from "lucide-react";
import { useAuthSession } from "@/components/auth/AuthSessionProvider";
import { useCart } from "@/components/cart/CartProvider";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import LogoutButton from "@/components/auth/LogoutButton";
import CurrencyDropdown from "@/components/currency/CurrencyDropdown";
import { useCurrency } from "@/components/currency/CurrencyProvider";
import {
  collectionLinkItems,
  getCollectionHref,
} from "@/utils/collections";

type DesktopMenuId = "collections" | "shop" | "customOrders" | "business" | "resources";

const resourceLinks = [
  { name: "About Us", href: "/about-us" },
  { name: "Team", href: "/team" },
  { name: "Exhibition", href: "/exhibition" },
  { name: "Blogs", href: "/blogs" },
  { name: "Art Care Guide", href: "/art-care" },
  { name: "Reviews", href: "/reviews" },
  { name: "Artace Rewards", href: "/rewards" },
  { name: "Gift Cards", href: "/gift-cards" },
  { name: "Contact", href: "/contact-us" },
];

const resourceMenuGroups = [
  {
    title: "About the studio",
    links: [
      { name: "About Us", href: "/about-us" },
      { name: "Team", href: "/team" },
      { name: "Exhibition", href: "/exhibition" },
      { name: "Reviews", href: "/reviews" },
    ],
  },
  {
    title: "Learn",
    links: [
      { name: "Blogs", href: "/blogs" },
      { name: "Art Care Guide", href: "/art-care" },
    ],
  },
  {
    title: "Rewards & help",
    links: [
      { name: "Artace Rewards", href: "/rewards" },
      { name: "Gift Cards", href: "/gift-cards" },
      { name: "Contact", href: "/contact-us" },
    ],
  },
];

const roomLinks = [
  { name: "Bedroom", href: "/rooms/bedroom" },
  { name: "Living Room", href: "/rooms/living-room" },
  { name: "Dining Room", href: "/rooms/dining-room" },
  { name: "Pooja Room", href: "/rooms/pooja-room" },
];

const worldwideLinks = [
  { name: "United States", href: "/original-paintings-for-sale-usa" },
  { name: "United Kingdom", href: "/original-abstract-art-for-sale-uk" },
  { name: "UAE", href: "/original-paintings-for-sale-uae" },
  { name: "Australia", href: "/original-abstract-art-for-sale-australia" },
  { name: "Ireland", href: "/original-paintings-for-sale-ireland" },
  { name: "New Zealand", href: "/original-abstract-art-for-sale-nz" },
];

const customOrdersLinks = [
  {
    name: "Custom Paintings",
    href: "/custom-order",
    tagline: "Commission bespoke artwork built around your concept, size, and space.",
  },
  {
    name: "Custom Portraits",
    href: "/custom-portraits",
    tagline: "Single, couple, family & baby portraits, hand-painted from your photo.",
  },
];

type BusinessLink = {
  name: string;
  href: string;
  tagline: string;
  icon: LucideIcon;
  group: "business" | "artists";
};

const businessLinks: BusinessLink[] = [
  {
    name: "Trade Program",
    icon: Briefcase,
    group: "business",
    href: "/trade",
    tagline: "Flat trade pricing for interior designers, architects & hospitality projects.",
  },
  {
    name: "Design Partner Program",
    icon: DraftingCompass,
    group: "business",
    href: "/interior-designer-partnership",
    tagline: "Handcrafted, bespoke canvas art built for the projects you design.",
  },
  {
    name: "Sell Your Art (Artist Program)",
    icon: Palette,
    group: "artists",
    href: "/sell-paintings",
    tagline: "Sell your original paintings. Keep 70%, plans from ₹999/yr, fast payouts.",
  },
  {
    name: "Artist Login",
    icon: LogIn,
    group: "artists",
    href: ARTIST_DASHBOARD_LINKS.signIn,
    tagline: "Manage your artworks, orders and payouts in the artist dashboard.",
  },
  {
    name: "Corporate & Bulk Orders",
    icon: Building2,
    group: "business",
    href: "/corporate-bulk-orders",
    tagline: "Plan bulk art orders for offices, gifting, and styled spaces.",
  },
  {
    name: "Affiliate Program",
    icon: Handshake,
    group: "artists",
    href: "/affiliates",
    tagline: "Earn commission referring collectors to Artace Studio.",
  },
  {
    name: "Art Rentals",
    icon: CalendarClock,
    group: "business",
    href: "/rentals",
    tagline: "Rent artwork for offices, hotels, restaurants & spaces.",
  },
  {
    name: "Canvas Rolls",
    icon: Scroll,
    group: "business",
    href: "/canvas-rolls",
    tagline: "Premium cotton & poly-cotton canvas, supplied by the roll.",
  },
];

// Desktop mega menu: two short columns instead of eight tall cards, so the
// panel fits a laptop viewport.
const businessMenuGroups = [
  {
    title: "For businesses & designers",
    links: businessLinks.filter((link) => link.group === "business"),
  },
  {
    title: "For artists & partners",
    links: businessLinks.filter((link) => link.group === "artists"),
  },
];

const desktopLinks = [
  { name: "Collections", href: "/shop", menuId: "collections" as DesktopMenuId },
  { name: "Shop Art", href: "/shop", menuId: "shop" as DesktopMenuId },
  { name: "Custom", href: "/custom-order", menuId: "customOrders" as DesktopMenuId },
  { name: "Business", href: "/trade", menuId: "business" as DesktopMenuId },
  { name: "Resources", href: "/about-us", menuId: "resources" as DesktopMenuId },
];

const collectionLinks = collectionLinkItems.map((item) => ({
  name: item.name,
  href: getCollectionHref(item.categorySlug),
  slug: item.categorySlug,
}));

const popularShopLinks = [
  { name: "Shop All Art", href: "/shop" },
  { name: "Abstract Paintings", href: "/shop?category=abstract-paintings" },
  { name: "Buddha Paintings", href: "/shop?category=buddha-paintings" },
  { name: "Radha Krishna", href: "/shop?category=radha-krishna-paintings" },
  { name: "Ganapati Paintings", href: "/shop?category=ganapati-paintings" },
  { name: "Madhubani Art", href: "/shop?category=madhubani-art" },
];

const subjectAndStyleShopLinks = [
  { name: "Religious Paintings", href: "/shop?category=religious-paintings" },
  { name: "Landscape & Cityscape", href: "/shop?category=landscapes-cityscapes-paintings" },
  { name: "Vastu Paintings", href: "/shop?category=vastu-paintings" },
  { name: "Table Top Paintings", href: "/shop?category=table-top-paintings" },
  { name: "Figurative Paintings", href: "/shop?category=figurative-paintings" },
  { name: "Animal Paintings", href: "/shop?category=animal" },
];

const moreShopLinks = [
  { name: "Shop by Artist", href: "/artists" },
  ...worldwideLinks,
];

const shopMenuGroups = [
  { title: "Popular", links: popularShopLinks },
  { title: "Subjects & Styles", links: subjectAndStyleShopLinks },
  { title: "Shop by Room", links: roomLinks },
  { title: "More Ways to Shop", links: moreShopLinks },
];

type MobileMenuSubLink = {
  name: string;
  href: string;
};

type MobileMenuGroup = {
  title: string;
  links: MobileMenuSubLink[];
};

type MobileMenuLink = {
  name: string;
  href: string;
  children?: MobileMenuSubLink[];
  groups?: MobileMenuGroup[];
};

type SearchSuggestion = {
  id: string;
  type: "product" | "blog" | "collection" | "page";
  title: string;
  href: string;
  subtitle?: string;
  image?: string;
};

const mobileLinks: MobileMenuLink[] = [
  {
    name: "Painting Collections",
    href: "/shop",
    children: [{ name: "View All Collections", href: "/shop" }, ...collectionLinks],
  },
  {
    name: "Shop Art",
    href: "/shop",
    groups: shopMenuGroups,
  },
  {
    name: "Custom Orders",
    href: "/custom-order",
    children: customOrdersLinks,
  },
  {
    name: "For Business",
    href: "/trade",
    children: businessLinks,
  },
  {
    name: "Resources",
    href: "/about-us",
    children: resourceLinks,
  },
];

const searchStaticPrefix = "Search For";
const searchPlaceholderTerms = [
  "Paintings",
  "Acrylic Paintings",
  "Oil Paintings",
  "Radha Krishna",
  "Landscapes",
  "Abstract",
  "Buddha Paintings",
  "Animal Paintings",
  "Modern Art",
  "Portraits",
  "Gifts",
  "Art",
  "Table Top Paintings",
  "Custom Order",
];

const DesktopNavArrow = ({ isOpen }: { isOpen: boolean }) => (
  <Image
    src="/slant-down-arrow-right.svg"
    alt=""
    width={18}
    height={18}
    aria-hidden="true"
    className={`h-[18px] w-[18px] transition-transform duration-200 ${
      isOpen ? "translate-x-[1px] translate-y-[1px]" : ""
    }`}
  />
);

type NavbarProps = {
  /** "atelier": transparent over the Atelier hero, ivory type, gold logo. */
  tone?: "default" | "atelier";
  /** Atelier only: condensed into the floating glass bar (page scrolled). */
  floating?: boolean;
};

const Navbar = ({ tone = "default", floating = false }: NavbarProps) => {
  const isAtelierTone = tone === "atelier";
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMiniCartOpen, setIsMiniCartOpen] = useState(false);
  // The drawer is portalled to <body>: the sticky header it lives in slides
  // away on phones with a transform, and a transformed ancestor would pin a
  // fixed drawer to the header instead of the screen.
  const [drawerHost, setDrawerHost] = useState<HTMLElement | null>(null);
  useEffect(() => setDrawerHost(document.body), []);
  const [openDesktopMenu, setOpenDesktopMenu] = useState<DesktopMenuId | null>(null);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [expandedMobileMenus, setExpandedMobileMenus] = useState<Record<string, boolean>>(
    {}
  );
  const [desktopSearchValue, setDesktopSearchValue] = useState("");
  const [mobileSearchValue, setMobileSearchValue] = useState("");
  const [desktopSuggestions, setDesktopSuggestions] = useState<SearchSuggestion[]>([]);
  const [mobileSuggestions, setMobileSuggestions] = useState<SearchSuggestion[]>([]);
  const [isDesktopSearchOpen, setIsDesktopSearchOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [isDesktopSearchLoading, setIsDesktopSearchLoading] = useState(false);
  const [isMobileSearchLoading, setIsMobileSearchLoading] = useState(false);
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [isPlaceholderSliding, setIsPlaceholderSliding] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();
  const { session, status: authStatus } = useAuthSession();
  const { itemCount: wishlistCount } = useWishlist();
  const { items, itemCount, subtotal, incrementItem, decrementItem, removeItem } =
    useCart();
  const currency = useCurrency();
  const isAuthenticated = authStatus === "authenticated";
  const accountHref = isAuthenticated ? "/dashboard" : "/login";
  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
    setExpandedMobileMenus({});
  };
  const closeDesktopMenu = () => setOpenDesktopMenu(null);
  const toggleDesktopMenu = (menuId: DesktopMenuId) => {
    setIsAccountMenuOpen(false);
    setOpenDesktopMenu((current) => (current === menuId ? null : menuId));
  };
  const toggleMobileMenu = () => {
    if (isMobileMenuOpen) {
      setExpandedMobileMenus({});
    }
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };
  const closeAccountMenu = () => setIsAccountMenuOpen(false);
  const toggleAccountMenu = () => {
    setOpenDesktopMenu(null);
    setIsAccountMenuOpen((current) => !current);
  };
  const accountDisplayName =
    session?.user?.name?.trim() || session?.user?.email?.trim() || "Artace Account";
  const accountInitials =
    accountDisplayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "A";

  useEffect(() => {
    if (!isMiniCartOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMiniCartOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isMiniCartOpen]);

  useEffect(() => {
    if (!openDesktopMenu && !isAccountMenuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenDesktopMenu(null);
        setIsAccountMenuOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isAccountMenuOpen, openDesktopMenu]);

  useEffect(() => {
    if (!isAccountMenuOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setIsAccountMenuOpen(false);
      }
    };

    window.addEventListener("mousedown", handlePointerDown);

    return () => {
      window.removeEventListener("mousedown", handlePointerDown);
    };
  }, [isAccountMenuOpen]);

  useEffect(() => {
    const holdDurationMs = 2200;
    const slideDurationMs = 320;
    let holdTimeoutId: number | null = null;
    let slideTimeoutId: number | null = null;

    const startCycle = () => {
      holdTimeoutId = window.setTimeout(() => {
        setIsPlaceholderSliding(true);
        slideTimeoutId = window.setTimeout(() => {
          setPlaceholderIndex(
            (currentIndex) => (currentIndex + 1) % searchPlaceholderTerms.length
          );
          setIsPlaceholderSliding(false);
          startCycle();
        }, slideDurationMs);
      }, holdDurationMs);
    };

    startCycle();

    return () => {
      if (holdTimeoutId !== null) {
        window.clearTimeout(holdTimeoutId);
      }
      if (slideTimeoutId !== null) {
        window.clearTimeout(slideTimeoutId);
      }
    };
  }, []);

  const handleSearchSubmit = (value: string) => {
    const query = value.trim();
    if (!query) return;
    router.push(`/search?q=${encodeURIComponent(query)}`);
    setIsDesktopSearchOpen(false);
    setIsMobileSearchOpen(false);
  };

  useEffect(() => {
    const query = desktopSearchValue.trim();
    if (query.length < 2) {
      setDesktopSuggestions([]);
      setIsDesktopSearchLoading(false);
      return;
    }

    let isActive = true;
    const timer = window.setTimeout(async () => {
      setIsDesktopSearchLoading(true);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&limit=6`);
        if (!isActive) return;
        if (response.ok) {
          const data = (await response.json()) as { suggestions?: SearchSuggestion[] };
          setDesktopSuggestions(data.suggestions ?? []);
        }
      } catch {
        if (isActive) {
          setDesktopSuggestions([]);
        }
      } finally {
        if (isActive) {
          setIsDesktopSearchLoading(false);
        }
      }
    }, 250);

    return () => {
      isActive = false;
      window.clearTimeout(timer);
    };
  }, [desktopSearchValue]);

  useEffect(() => {
    const query = mobileSearchValue.trim();
    if (query.length < 2) {
      setMobileSuggestions([]);
      setIsMobileSearchLoading(false);
      return;
    }

    let isActive = true;
    const timer = window.setTimeout(async () => {
      setIsMobileSearchLoading(true);
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&limit=6`);
        if (!isActive) return;
        if (response.ok) {
          const data = (await response.json()) as { suggestions?: SearchSuggestion[] };
          setMobileSuggestions(data.suggestions ?? []);
        }
      } catch {
        if (isActive) {
          setMobileSuggestions([]);
        }
      } finally {
        if (isActive) {
          setIsMobileSearchLoading(false);
        }
      }
    }, 250);

    return () => {
      isActive = false;
      window.clearTimeout(timer);
    };
  }, [mobileSearchValue]);

  const isDesktopMenuOpen = openDesktopMenu !== null;

  useEffect(() => {
    if (!isDesktopMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenDesktopMenu(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDesktopMenuOpen]);

  // Shared building blocks so every mega menu reads the same way: small
  // uppercase group titles, compact rows, and one image panel on the right.
  const menuGroupTitle = (title: string) => (
    <p className="px-2 font-inter text-[11px] font-medium uppercase tracking-[0.16em] text-[#7b746a]">
      {title}
    </p>
  );

  const menuTextLink = (item: { name: string; href: string }, key?: string) => (
    <Link
      key={key ?? item.href + item.name}
      href={item.href}
      onClick={closeDesktopMenu}
      className="group flex min-h-9 min-w-0 items-center justify-between gap-2 rounded-[10px] px-2 py-1.5 font-inter text-[14px] text-[#2c2c2c] transition-colors hover:bg-[#f4efe7] hover:text-black"
    >
      <span className="min-w-0 leading-snug">{item.name}</span>
      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#b0a99f] opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100" />
    </Link>
  );

  const menuIconLink = (item: {
    name: string;
    href: string;
    tagline: string;
    icon: LucideIcon;
    external?: boolean;
  }) => {
    const Icon = item.icon;
    return (
      <Link
        key={item.name}
        href={item.href}
        onClick={closeDesktopMenu}
        {...(item.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        className="group flex min-w-0 items-center gap-3 rounded-[12px] px-2 py-2.5 transition-colors hover:bg-[#f4efe7]"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#f4efe7] text-[#2c2c2c] transition-colors group-hover:bg-white">
          <Icon className="h-[18px] w-[18px]" strokeWidth={1.7} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-inter text-[14.5px] font-medium leading-tight text-[#2c2c2c] group-hover:text-black">
            {item.name}
          </span>
          <span className="mt-0.5 line-clamp-2 font-inter text-[12.5px] leading-snug text-[#6b6b6b]">
            {item.tagline}
          </span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-[#b0a99f] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-[#2c2c2c]" />
      </Link>
    );
  };

  const menuImagePanel = (panel: {
    href: string;
    src: string;
    alt: string;
    title: string;
    body: string;
    cta: string;
  }) => (
    <Link
      href={panel.href}
      onClick={closeDesktopMenu}
      className="group relative min-h-[240px] overflow-hidden rounded-[18px] bg-[#d8d2c8]"
    >
      <Image
        src={panel.src}
        alt={panel.alt}
        fill
        sizes="280px"
        className="object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/80 via-black/35 to-transparent px-5 py-5 text-white">
        <p className="max-w-[220px] font-display text-[22px] leading-[1.1]">{panel.title}</p>
        <p className="mt-2 font-inter text-[13px] leading-[1.55] text-white/80">{panel.body}</p>
        <span className="mt-3 inline-flex items-center gap-1.5 font-inter text-[13.5px] font-medium">
          {panel.cta}
          <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
        </span>
      </div>
    </Link>
  );

  const menuCardHeader = (title: string, link?: { label: string; href: string }) => (
    <div className="flex items-center justify-between gap-4 px-2">
      <p className="font-inter text-[11px] font-medium uppercase tracking-[0.16em] text-[#7b746a]">
        {title}
      </p>
      {link ? (
        <Link
          href={link.href}
          onClick={closeDesktopMenu}
          className="inline-flex items-center gap-1 whitespace-nowrap font-inter text-[13px] font-medium text-[#2a2a2a] hover:underline"
        >
          {link.label}
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      ) : null}
    </div>
  );

  const renderDesktopMenu = () => {
    if (openDesktopMenu === "collections") {
      return (
        <div className="grid grid-cols-[minmax(0,1fr)_280px] items-stretch gap-6">
          <section className="min-w-0 rounded-[18px] border border-black/6 bg-white px-4 py-4">
            {menuCardHeader("Painting collections", { label: "View all", href: "/shop" })}
            <div className="mt-2 grid grid-cols-3 gap-x-4 gap-y-0.5">
              {collectionLinks.map((item) => menuTextLink(item))}
            </div>
          </section>
          {menuImagePanel({
            href: "/shop",
            src: "/radha-krishna-collection-bg.webp",
            alt: "Handmade painting collections",
            title: "Find the right collection faster.",
            body: "Start with a theme, then tailor size and finish for your space.",
            cta: "Browse all collections",
          })}
        </div>
      );
    }

    if (openDesktopMenu === "shop") {
      return (
        <div className="grid grid-cols-[minmax(0,1fr)_280px] items-stretch gap-6">
          <section className="min-w-0 rounded-[18px] border border-black/6 bg-white px-4 py-4">
            {menuCardHeader("Shop art", { label: "Shop all art", href: "/shop" })}
            <div className="mt-3 grid grid-cols-4 gap-4">
              {shopMenuGroups.map((group) => (
                <div key={group.title} className="min-w-0">
                  {menuGroupTitle(group.title)}
                  <div className="mt-1.5 grid grid-cols-[minmax(0,1fr)] gap-0.5">
                    {group.links
                      // "Shop all art" already sits in the header.
                      .filter((item) => item.href !== "/shop")
                      .map((item) => menuTextLink(item, `${group.title}-${item.name}`))}
                  </div>
                </div>
              ))}
            </div>
          </section>
          {menuImagePanel({
            href: "/shop",
            src: "/buddha-lifestyle.webp",
            alt: "Original hand-painted art in a living room",
            title: "Original, hand-painted art.",
            body: "Custom sizes available, with art advisors to help you choose.",
            cta: "Shop all art",
          })}
        </div>
      );
    }

    if (openDesktopMenu === "customOrders") {
      return (
        <div className="grid grid-cols-[minmax(0,1fr)_280px] items-stretch gap-6">
          <section className="min-w-0 rounded-[18px] border border-black/6 bg-white px-4 py-4">
            {menuCardHeader("Custom orders")}
            <div className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-0.5">
              {menuIconLink({ ...customOrdersLinks[0], icon: Paintbrush })}
              {menuIconLink({ ...customOrdersLinks[1], icon: ImageIcon })}
              {menuIconLink({
                name: "Talk to an Art Advisor",
                href: "https://cal.com/artace-studio",
                tagline: "Book a free call to plan size, palette and placement for your piece.",
                icon: MessagesSquare,
                external: true,
              })}
            </div>
          </section>
          {menuImagePanel({
            href: "/custom-order",
            src: "/journal-img.webp",
            alt: "Custom commissioned artwork",
            title: "Made to your exact vision.",
            body: "Share a concept or a photo, and our artists take it from there.",
            cta: "Start a custom order",
          })}
        </div>
      );
    }

    if (openDesktopMenu === "business") {
      return (
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_280px] items-stretch gap-6">
          {businessMenuGroups.map((group) => (
            <section key={group.title} className="min-w-0 rounded-[18px] border border-black/6 bg-white px-4 py-4">
              {menuGroupTitle(group.title)}
              <div className="mt-2 grid grid-cols-[minmax(0,1fr)] gap-0.5">
                {group.links.map((item) => menuIconLink(item))}
              </div>
            </section>
          ))}
          {menuImagePanel({
            href: "/trade",
            src: "/corporate-bulk-orders-bg.webp",
            alt: "Artwork for offices and hospitality projects",
            title: "Art for every project you design.",
            body: "Trade pricing for designers, architects & hospitality.",
            cta: "Explore the Trade Program",
          })}
        </div>
      );
    }

    if (openDesktopMenu === "resources") {
      return (
        <div className="grid grid-cols-[minmax(0,1fr)_280px] items-stretch gap-6">
          <section className="min-w-0 rounded-[18px] border border-black/6 bg-white px-4 py-4">
            <div className="grid grid-cols-3 gap-4">
              {resourceMenuGroups.map((group) => (
                <div key={group.title} className="min-w-0">
                  {menuGroupTitle(group.title)}
                  <div className="mt-1.5 grid grid-cols-[minmax(0,1fr)] gap-0.5">
                    {group.links.map((item) => menuTextLink(item))}
                  </div>
                </div>
              ))}
            </div>
          </section>
          {menuImagePanel({
            href: "/blogs",
            src: "/journal-img.webp",
            alt: "Artace resources and journal",
            title: "Practical guidance for collecting art.",
            body: "Styling, sizing and care advice from the studio.",
            cta: "Read the journal",
          })}
        </div>
      );
    }

    return null;
  };

  return (
    <>
      <nav
        className={
          isAtelierTone
            ? `atelier-nav ${floating ? "is-floating" : ""}`
            : "border-b border-[#d8d3ca] bg-white"
        }
        data-floating={isAtelierTone && floating ? "true" : undefined}
        onMouseLeave={closeDesktopMenu}
      >
        {isAtelierTone && (
          <>
            <span aria-hidden="true" className="atelier-nav-scrim" />
            <span aria-hidden="true" className="atelier-nav-glass" />
          </>
        )}
        <div className="atelier-nav-row relative mx-auto flex h-[58px] max-w-[1440px] items-center justify-between px-4 md:h-[102px] md:px-12">
          <div className="flex-shrink-0">
            <Link href="/" className="group" aria-label={isAtelierTone ? "Artace Studio home" : undefined}>
              {isAtelierTone ? (
                <span role="img" aria-label="Artace logo" className="atelier-logo" />
              ) : (
                <Image
                  src="/Artace-logo.svg"
                  alt="Artace logo"
                  width={47}
                  height={32}
                  className="h-7 w-auto md:h-10"
                  priority
                />
              )}
            </Link>
          </div>

          <div className="hidden items-center gap-2 2xl:gap-6 lg:flex">
            {desktopLinks.map((link) =>
              link.menuId ? (
                <button
                  key={link.name}
                  type="button"
                  onClick={() => toggleDesktopMenu(link.menuId)}
                  onMouseEnter={() => {
                    // Once a menu is open, moving along the bar switches panels
                    // without another click.
                    if (openDesktopMenu && openDesktopMenu !== link.menuId) {
                      setOpenDesktopMenu(link.menuId);
                    }
                  }}
                  aria-expanded={openDesktopMenu === link.menuId}
                  aria-controls="desktop-mega-menu"
                  aria-haspopup="true"
                  className={`nav-ink inline-flex items-center gap-1.5 whitespace-nowrap font-inter text-[15px] font-medium leading-none transition-colors hover:text-black 2xl:text-[18px] ${
                    openDesktopMenu === link.menuId ? "text-black" : "text-[#2f2f2f]"
                  }`}
                >
                  {link.name}
                  <DesktopNavArrow isOpen={openDesktopMenu === link.menuId} />
                </button>
              ) : (
                <Link
                  key={link.name}
                  href={link.href}
                  onMouseEnter={closeDesktopMenu}
                  className="nav-ink inline-flex items-center gap-1 whitespace-nowrap font-inter text-[15px] font-medium text-[#2f2f2f] transition-colors hover:text-black 2xl:text-[18px]"
                >
                  {link.name}
                </Link>
              )
            )}
          </div>

          <div className="flex items-center gap-0.5 md:gap-2">
            <Link
              href="/search"
              aria-label="Search paintings"
              className="nav-ink app-press inline-flex h-10 w-10 items-center justify-center text-[#2f2f2f] md:hidden"
            >
              <Search className="h-[21px] w-[21px]" strokeWidth={1.7} />
            </Link>
            <div className="nav-search hidden md:flex items-center bg-[#f2f2f2] rounded-full px-4 py-2.5 w-[130px] 2xl:w-[320px] transition-all focus-within:ring-1 focus-within:ring-[#c6c1b6]">
              <Search className="w-5 h-5 text-[#555555] mr-3" strokeWidth={1.5} />
              <div className="relative w-full">
                <input
                  type="text"
                  aria-label="Search"
                  value={desktopSearchValue}
                  onChange={(event) => setDesktopSearchValue(event.target.value)}
                  onFocus={() => setIsDesktopSearchOpen(true)}
                  onBlur={() => {
                    window.setTimeout(() => setIsDesktopSearchOpen(false), 150);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleSearchSubmit(desktopSearchValue);
                    }
                  }}
                  className="relative z-10 bg-transparent border-none outline-none text-[16px] text-[#333333] w-full font-inter"
                />
                {desktopSearchValue.length === 0 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 flex max-w-full items-center text-[16px] text-[#555555] font-inter"
                  >
                    <span className="mr-1 shrink-0">{searchStaticPrefix}</span>
                    <span className="relative h-[1.25em] overflow-hidden whitespace-nowrap">
                      <span
                        className={`flex flex-col ${
                          isPlaceholderSliding
                            ? "transition-transform duration-300 ease-out -translate-y-[1.25em]"
                            : "translate-y-0"
                        }`}
                      >
                        <span className="h-[1.25em] leading-[1.25em]">
                          {searchPlaceholderTerms[placeholderIndex]}
                        </span>
                        <span className="h-[1.25em] leading-[1.25em]">
                          {
                            searchPlaceholderTerms[
                              (placeholderIndex + 1) % searchPlaceholderTerms.length
                            ]
                          }
                        </span>
                      </span>
                    </span>
                  </span>
                )}

                {isDesktopSearchOpen &&
                  desktopSearchValue.trim().length >= 2 &&
                  (isDesktopSearchLoading || desktopSuggestions.length > 0) && (
                    <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-[70] rounded-[16px] border border-black/10 bg-white p-3 shadow-[0_16px_40px_rgba(0,0,0,0.12)]">
                      {isDesktopSearchLoading ? (
                        <p className="px-3 py-2 text-[14px] text-[#6b6b6b]">
                          Searching...
                        </p>
                      ) : null}
                      {desktopSuggestions.map((suggestion) => (
                        <Link
                          key={suggestion.id}
                          href={suggestion.href}
                          onClick={() => setIsDesktopSearchOpen(false)}
                          className="flex items-center gap-3 rounded-[12px] px-3 py-2 transition-colors hover:bg-[#f6f3ee]"
                        >
                          {suggestion.image ? (
                            <span className="relative h-10 w-10 overflow-hidden rounded-[10px] bg-[#f1f1f1]">
                              <Image
                                src={suggestion.image}
                                alt=""
                                fill
                                sizes="40px"
                                className="object-cover"
                              />
                            </span>
                          ) : (
                            <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#f1f1f1] text-[12px] font-semibold text-[#7a7368]">
                              {suggestion.type === "product"
                                ? "Art"
                                : suggestion.type === "blog"
                                ? "Blog"
                                : suggestion.type === "collection"
                                ? "Col"
                                : "Page"}
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-[14px] font-medium text-[#2c2c2c]">
                              {suggestion.title}
                            </p>
                            {suggestion.subtitle ? (
                              <p className="text-[12px] text-[#7a7368]">
                                {suggestion.subtitle}
                              </p>
                            ) : null}
                          </div>
                        </Link>
                      ))}
                      <button
                        type="button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => handleSearchSubmit(desktopSearchValue)}
                        className="mt-2 w-full rounded-[10px] border border-black/10 px-3 py-2 text-[13px] font-medium text-[#2c2c2c] transition-colors hover:bg-[#f6f3ee]"
                      >
                        See all results for &quot;{desktopSearchValue.trim()}&quot;
                      </button>
                    </div>
                  )}
              </div>
            </div>

            <div className="nav-currency contents">
              <CurrencyDropdown />
            </div>

            <Link
              href="/wishlist"
              aria-label="Open wishlist"
              className="nav-ink relative hidden h-9 w-9 items-center md:inline-flex justify-center text-[#2f2f2f] transition-colors hover:text-black md:h-10 md:w-10"
            >
              <Heart className="h-5 w-5" strokeWidth={1.7} />
              {wishlistCount > 0 && (
                <span className="nav-badge absolute -right-1 -top-1 min-w-[18px] rounded-full bg-[#1f1f1f] px-1.5 text-center text-[11px] font-semibold leading-[18px] text-white">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </Link>

            <div
              ref={accountMenuRef}
              className="relative hidden md:block"
              onMouseEnter={() => {
                if (!isAuthenticated && authStatus !== "loading") {
                  closeDesktopMenu();
                  setIsAccountMenuOpen(true);
                }
              }}
              onMouseLeave={() => {
                if (!isAuthenticated) {
                  setIsAccountMenuOpen(false);
                }
              }}
            >
              <button
                type="button"
                aria-label={isAuthenticated ? "Open account menu" : "Open account"}
                onClick={() => {
                  closeDesktopMenu();
                  if (isAuthenticated) {
                    toggleAccountMenu();
                    return;
                  }
                  if (window.innerWidth < 768) {
                    window.location.href = accountHref;
                    return;
                  }
                  setIsAccountMenuOpen((current) => !current);
                }}
                className="nav-ink relative inline-flex h-9 w-9 cursor-pointer items-center justify-center text-[#2f2f2f] transition-colors hover:text-black md:h-10 md:w-10"
              >
                {isAuthenticated ? (
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1f1f1f] text-[11px] font-semibold uppercase tracking-[0.04em] text-white transition-colors hover:bg-black md:h-10 md:w-10 md:text-[12px]">
                    {accountInitials}
                  </span>
                ) : (
                  <Image
                    src="/user.svg"
                    alt=""
                    width={20}
                    height={20}
                    aria-hidden="true"
                    className="h-5 w-5"
                  />
                )}
              </button>

              {isAuthenticated ? (
                <div
                  className={`absolute right-0 top-[calc(100%+12px)] z-[75] hidden w-[290px] rounded-[18px] border border-black/8 bg-white p-3 shadow-[0_20px_60px_rgba(0,0,0,0.12)] transition-all duration-200 md:block ${
                    isAccountMenuOpen
                      ? "visible translate-y-0 opacity-100"
                      : "invisible -translate-y-2 opacity-0"
                  }`}
                  role="menu"
                >
                  <div className="rounded-[14px] bg-[#fcfaf7] px-4 py-4">
                    <p className="text-[12px] uppercase tracking-[0.08em] text-[#7a7368]">
                      Signed in as
                    </p>
                    <p className="mt-2 text-[16px] font-medium text-[#1f1f1f]">
                      {session?.user?.name || "Artace Customer"}
                    </p>
                    <p className="mt-1 break-words text-[14px] leading-[1.6] text-[#5b5b5b]">
                      {session?.user?.email || session?.user?.username || ""}
                    </p>
                  </div>

                  <div className="mt-3 space-y-1">
                    <Link
                      href="/dashboard"
                      onClick={closeAccountMenu}
                      className="flex items-center justify-between rounded-[12px] px-4 py-3 text-[15px] font-medium text-[#1f1f1f] transition-colors hover:bg-[#f4efe7]"
                      role="menuitem"
                    >
                      <span className="inline-flex items-center gap-3">
                        <LayoutDashboard className="h-4 w-4 text-[#5b5b5b]" />
                        Dashboard
                      </span>
                      <ChevronRight className="h-4 w-4 text-[#7a7368]" />
                    </Link>
                    <Link
                      href="/dashboard/orders"
                      onClick={closeAccountMenu}
                      className="flex items-center justify-between rounded-[12px] px-4 py-3 text-[15px] font-medium text-[#1f1f1f] transition-colors hover:bg-[#f4efe7]"
                      role="menuitem"
                    >
                      <span className="inline-flex items-center gap-3">
                        <Package className="h-4 w-4 text-[#5b5b5b]" />
                        Orders
                      </span>
                      <ChevronRight className="h-4 w-4 text-[#7a7368]" />
                    </Link>
                    <Link
                      href="/dashboard/profile"
                      onClick={closeAccountMenu}
                      className="flex items-center justify-between rounded-[12px] px-4 py-3 text-[15px] font-medium text-[#1f1f1f] transition-colors hover:bg-[#f4efe7]"
                      role="menuitem"
                    >
                      <span className="inline-flex items-center gap-3">
                        <UserRound className="h-4 w-4 text-[#5b5b5b]" />
                        Profile
                      </span>
                      <ChevronRight className="h-4 w-4 text-[#7a7368]" />
                    </Link>
                    <Link
                      href="/dashboard/details"
                      onClick={closeAccountMenu}
                      className="flex items-center justify-between rounded-[12px] px-4 py-3 text-[15px] font-medium text-[#1f1f1f] transition-colors hover:bg-[#f4efe7]"
                      role="menuitem"
                    >
                      <span className="inline-flex items-center gap-3">
                        <Settings className="h-4 w-4 text-[#5b5b5b]" />
                        Details
                      </span>
                      <ChevronRight className="h-4 w-4 text-[#7a7368]" />
                    </Link>
                  </div>

                  <div className="mt-3 border-t border-black/8 pt-3">
                    <LogoutButton
                      className="flex w-full items-center justify-between rounded-[12px] px-4 py-3 text-[15px] font-medium text-[#1f1f1f] transition-colors hover:bg-[#f4efe7]"
                      label="Logout"
                    />
                  </div>
                </div>
              ) : (
                <div
                  className={`absolute right-0 top-[calc(100%+12px)] z-[75] hidden w-[250px] rounded-[18px] border border-black/8 bg-white p-3 shadow-[0_20px_60px_rgba(0,0,0,0.12)] transition-all duration-200 md:block ${
                    isAccountMenuOpen
                      ? "visible translate-y-0 opacity-100"
                      : "invisible -translate-y-2 opacity-0"
                  }`}
                  role="menu"
                >
                  <div className="rounded-[14px] bg-[#fcfaf7] px-4 py-4">
                    <p className="text-[12px] uppercase tracking-[0.08em] text-[#7a7368]">
                      Account Access
                    </p>
                    <p className="mt-2 text-[15px] leading-[1.6] text-[#1f1f1f]">
                      Login to track orders, or sign up first if you&apos;re new.
                    </p>
                  </div>

                  <div className="mt-3 grid gap-2">
                    <Link
                      href="/login"
                      onClick={closeAccountMenu}
                      className="inline-flex items-center justify-center rounded-[12px] bg-[#1f1f1f] px-4 py-3 text-[15px] font-medium text-white transition-colors hover:bg-black"
                    >
                      Login
                    </Link>
                    <Link
                      href="/signup"
                      onClick={closeAccountMenu}
                      className="inline-flex items-center justify-center rounded-[12px] border border-black/10 px-4 py-3 text-[15px] font-medium text-[#1f1f1f] transition-colors hover:bg-[#f4efe7]"
                    >
                      Sign Up
                    </Link>
                  </div>

                  <div className="mt-3 border-t border-black/8 pt-3">
                    <a
                      href={`${ARTIST_DASHBOARD_URL}/`}
                      onClick={closeAccountMenu}
                      className="group flex items-center justify-between gap-3 rounded-[12px] px-3 py-2.5 text-[14px] font-medium text-[#1f1f1f] transition-colors hover:bg-[#f4efe7]"
                    >
                      <span className="inline-flex items-center gap-2.5">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f4efe7] text-[#7a5b2e] transition-colors group-hover:bg-white">
                          <Palette className="h-4 w-4" />
                        </span>
                        <span className="flex flex-col leading-tight">
                          Artist Login
                          <span className="text-[12px] font-normal text-[#7a7368]">For Artace artists</span>
                        </span>
                      </span>
                      <ChevronRight className="h-4 w-4 text-[#7a7368] transition-transform group-hover:translate-x-0.5" />
                    </a>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              aria-label="Open cart"
              onClick={() => setIsMiniCartOpen(true)}
              className="nav-ink app-press relative inline-flex h-10 w-10 cursor-pointer items-center justify-center text-[#2f2f2f] transition-colors hover:text-black md:h-10 md:w-10"
            >
              <ShoppingCart className="h-5 w-5" strokeWidth={1.7} />
              {itemCount > 0 && (
                <span className="nav-badge absolute -right-1 -top-1 min-w-[18px] rounded-full bg-[#1f1f1f] px-1.5 text-center text-[11px] font-semibold leading-[18px] text-white">
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              )}
            </button>

            <button
              className="nav-ink app-press -mr-1.5 p-2 text-[#2f2f2f] lg:hidden"
              onClick={toggleMobileMenu}
              aria-label="Toggle menu"
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>

        <div
          className={`absolute left-0 right-0 top-full hidden transition-all duration-200 lg:block ${
            isDesktopMenuOpen
              ? "visible translate-y-0 opacity-100"
              : "invisible -translate-y-2 opacity-0"
          }`}
          onMouseLeave={closeDesktopMenu}
        >
          <div className="mx-auto max-w-[1440px] px-6 pt-3 md:px-12">
            <div
              id="desktop-mega-menu"
              className="max-h-[calc(100dvh-170px)] overflow-y-auto overscroll-contain rounded-[16px] border border-[#d8d3ca] bg-[#f4f2ee] shadow-[0_20px_50px_rgba(0,0,0,0.12)]"
            >
              <div className="px-4 py-4 md:px-5 md:py-5">
                {renderDesktopMenu()}
              </div>
            </div>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div data-mobile-menu className="app-fade-enter absolute left-0 top-full w-full max-h-[calc(100dvh-96px-var(--app-bottom-offset))] border-b border-gray-100 bg-white px-6 py-6 overflow-y-auto shadow-xl lg:hidden md:max-h-[calc(100dvh-138px)]">
            <div className="flex flex-col gap-6">
              <div className="flex items-center bg-[#f2f2f2] rounded-full px-4 py-3 w-full">
                <Search className="w-5 h-5 text-[#555555] mr-3" />
                <div className="relative w-full">
                  <input
                    type="text"
                    aria-label="Search"
                    value={mobileSearchValue}
                    onChange={(event) => setMobileSearchValue(event.target.value)}
                    onFocus={() => setIsMobileSearchOpen(true)}
                    onBlur={() => {
                      window.setTimeout(() => setIsMobileSearchOpen(false), 150);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        handleSearchSubmit(mobileSearchValue);
                        closeMobileMenu();
                      }
                    }}
                    className="relative z-10 bg-transparent border-none outline-none text-[16px] text-[#333333] w-full font-inter"
                  />
                  {mobileSearchValue.length === 0 && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 flex max-w-full items-center text-[16px] text-[#555555] font-inter"
                    >
                      <span className="mr-1 shrink-0">{searchStaticPrefix}</span>
                      <span className="relative h-[1.25em] overflow-hidden whitespace-nowrap">
                        <span
                          className={`flex flex-col ${
                            isPlaceholderSliding
                              ? "transition-transform duration-300 ease-out -translate-y-[1.25em]"
                              : "translate-y-0"
                          }`}
                        >
                          <span className="h-[1.25em] leading-[1.25em]">
                            {searchPlaceholderTerms[placeholderIndex]}
                          </span>
                          <span className="h-[1.25em] leading-[1.25em]">
                            {
                              searchPlaceholderTerms[
                                (placeholderIndex + 1) % searchPlaceholderTerms.length
                              ]
                            }
                          </span>
                        </span>
                      </span>
                    </span>
                  )}

                  {isMobileSearchOpen &&
                    mobileSearchValue.trim().length >= 2 &&
                    (isMobileSearchLoading || mobileSuggestions.length > 0) && (
                      <div className="absolute left-0 right-0 top-[calc(100%+8px)] z-[70] rounded-[16px] border border-black/10 bg-white p-3 shadow-[0_16px_40px_rgba(0,0,0,0.12)]">
                        {isMobileSearchLoading ? (
                          <p className="px-3 py-2 text-[14px] text-[#6b6b6b]">
                            Searching...
                          </p>
                        ) : null}
                        {mobileSuggestions.map((suggestion) => (
                          <Link
                            key={suggestion.id}
                            href={suggestion.href}
                            onClick={() => {
                              setIsMobileSearchOpen(false);
                              closeMobileMenu();
                            }}
                            className="flex items-center gap-3 rounded-[12px] px-3 py-2 transition-colors hover:bg-[#f6f3ee]"
                          >
                            {suggestion.image ? (
                              <span className="relative h-10 w-10 overflow-hidden rounded-[10px] bg-[#f1f1f1]">
                                <Image
                                  src={suggestion.image}
                                  alt={suggestion.title}
                                  fill
                                  sizes="40px"
                                  className="object-cover"
                                />
                              </span>
                            ) : (
                              <span className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-[#f1f1f1] text-[12px] font-semibold text-[#7a7368]">
                                {suggestion.type === "product"
                                  ? "Art"
                                  : suggestion.type === "blog"
                                  ? "Blog"
                                  : suggestion.type === "collection"
                                  ? "Col"
                                  : "Page"}
                              </span>
                            )}
                            <div className="min-w-0">
                              <p className="truncate text-[14px] font-medium text-[#2c2c2c]">
                                {suggestion.title}
                              </p>
                              {suggestion.subtitle ? (
                                <p className="text-[12px] text-[#7a7368]">
                                  {suggestion.subtitle}
                                </p>
                              ) : null}
                            </div>
                          </Link>
                        ))}
                        <button
                          type="button"
                          onMouseDown={(event) => event.preventDefault()}
                          onClick={() => {
                            handleSearchSubmit(mobileSearchValue);
                            closeMobileMenu();
                          }}
                          className="mt-2 w-full rounded-[10px] border border-black/10 px-3 py-2 text-[13px] font-medium text-[#2c2c2c] transition-colors hover:bg-[#f6f3ee]"
                        >
                          See all results for &quot;{mobileSearchValue.trim()}&quot;
                        </button>
                      </div>
                    )}
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {authStatus !== "loading" ? (
                  isAuthenticated ? (
                    <div className="rounded-[16px] bg-[#f7f7f7] p-4">
                      <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#1f1f1f] text-[14px] font-semibold uppercase tracking-[0.04em] text-white">
                          {accountInitials}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-inter text-[16px] font-medium text-[#1f1f1f]">
                            {session?.user?.name || "Artace Customer"}
                          </p>
                          <p className="truncate text-[13px] text-[#6b6b6b]">
                            {session?.user?.email || session?.user?.username || ""}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <Link
                          href="/dashboard"
                          onClick={closeMobileMenu}
                          className="rounded-[12px] bg-[#1f1f1f] px-3 py-3 text-center font-inter text-[15px] font-medium text-white transition-colors hover:bg-black"
                        >
                          Dashboard
                        </Link>
                        <Link
                          href="/dashboard/orders"
                          onClick={closeMobileMenu}
                          className="rounded-[12px] bg-white px-3 py-3 text-center font-inter text-[15px] font-medium text-[#333333] transition-colors hover:bg-[#ececec]"
                        >
                          Orders
                        </Link>
                        <Link
                          href="/dashboard/profile"
                          onClick={closeMobileMenu}
                          className="rounded-[12px] bg-white px-3 py-3 text-center font-inter text-[15px] font-medium text-[#333333] transition-colors hover:bg-[#ececec]"
                        >
                          Profile
                        </Link>
                        <Link
                          href="/dashboard/details"
                          onClick={closeMobileMenu}
                          className="rounded-[12px] bg-white px-3 py-3 text-center font-inter text-[15px] font-medium text-[#333333] transition-colors hover:bg-[#ececec]"
                        >
                          Details
            </Link>
            <Link
              href="/custom-order"
              onClick={closeDesktopMenu}
              className="rounded-[18px] border border-[#ebe5dc] bg-[#292929] px-5 py-5 text-white transition-colors hover:bg-[#1f1f1f]"
            >
              <p className="font-inter text-[11px] font-medium uppercase tracking-[0.16em] text-white/70">
                Custom Order
              </p>
              <p className="mt-3 font-display text-[24px] leading-[1.08]">
                Create your dream painting from scratch.
              </p>
              <div className="mt-4 inline-flex items-center gap-2 font-inter text-[14px] font-medium text-white">
                Start custom order
                <ArrowUpRight className="h-4 w-4" />
              </div>
            </Link>
          </div>

                      <LogoutButton
                        className="mt-3 w-full rounded-[12px] bg-white px-3 py-3 font-inter text-[15px] font-medium text-[#333333] transition-colors hover:bg-[#ececec]"
                      />
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      <Link
                        href="/login"
                        onClick={closeMobileMenu}
                        className="rounded-[12px] bg-[#1f1f1f] px-3 py-3 text-center font-inter text-[15px] font-medium text-white transition-colors hover:bg-black"
                      >
                        Login
                      </Link>
                      <Link
                        href="/signup"
                        onClick={closeMobileMenu}
                        className="rounded-[12px] bg-[#f7f7f7] px-3 py-3 text-center font-inter text-[15px] font-medium text-[#333333] transition-colors hover:bg-[#ececec]"
                      >
                        Sign Up
                      </Link>
                      <a
                        href={`${ARTIST_DASHBOARD_URL}/`}
                        onClick={closeMobileMenu}
                        className="col-span-2 inline-flex items-center justify-center gap-2 rounded-[12px] border border-black/10 px-3 py-3 text-center font-inter text-[15px] font-medium text-[#333333] transition-colors hover:bg-[#f7f7f7]"
                      >
                        <Palette className="h-4 w-4 text-[#7a5b2e]" />
                        Artist Login
                      </a>
                    </div>
                  )
                ) : null}

                {mobileLinks.map((link) => (
                  (link.children && link.children.length > 0) ||
                  (link.groups && link.groups.length > 0) ? (
                    <div key={link.name} className="rounded-[12px] bg-[#f7f7f7] p-3">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedMobileMenus((current) => ({
                            ...current,
                            [link.name]: !current[link.name],
                          }))
                        }
                        className="flex w-full items-center justify-between rounded-[10px] px-1 py-1 font-inter text-lg font-medium text-[#333333]"
                        aria-expanded={Boolean(expandedMobileMenus[link.name])}
                        aria-controls={`mobile-submenu-${link.name}`}
                      >
                        <span>{link.name}</span>
                        <ChevronDown
                          className={`h-5 w-5 transition-transform ${
                            expandedMobileMenus[link.name] ? "rotate-180" : ""
                          }`}
                          strokeWidth={1.8}
                        />
                      </button>

                      <div
                        id={`mobile-submenu-${link.name}`}
                        className={`grid transition-all duration-200 ${
                          expandedMobileMenus[link.name]
                            ? "mt-2 grid-rows-[1fr]"
                            : "grid-rows-[0fr]"
                        }`}
                      >
                        <div className="overflow-hidden">
                          <div className="max-h-[60dvh] space-y-3 overflow-y-auto pr-1">
                            {link.groups && link.groups.length > 0
                              ? link.groups.map((group) => (
                                  <section
                                    key={`${link.name}-${group.title}`}
                                    className="rounded-[10px] bg-white px-3 py-3"
                                  >
                                    <p className="font-inter text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7b746a]">
                                      {group.title}
                                    </p>
                                    <div className="mt-2 grid gap-1">
                                      {group.links.map((child) => (
                                        <Link
                                          key={`${link.name}-${group.title}-${child.name}`}
                                          href={child.href}
                                          onClick={closeMobileMenu}
                                          className="block rounded-[8px] px-2 py-2 font-inter text-[15px] font-medium text-[#4a4a4a] transition-colors hover:bg-[#ececec] hover:text-black"
                                        >
                                          {child.name}
                                        </Link>
                                      ))}
                                    </div>
                                  </section>
                                ))
                              : link.children?.map((child) => (
                                  <Link
                                    key={`${link.name}-${child.name}`}
                                    href={child.href}
                                    onClick={closeMobileMenu}
                                    className="block rounded-[10px] bg-white px-3 py-2.5 font-inter text-[15px] font-medium text-[#4a4a4a] transition-colors hover:bg-[#ececec] hover:text-black"
                                  >
                                    {child.name}
                                  </Link>
                                ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={closeMobileMenu}
                      className="rounded-[12px] bg-[#f7f7f7] px-3 py-3 font-inter text-lg font-medium text-[#333333] transition-colors hover:bg-[#ececec]"
                    >
                      {link.name}
                    </Link>
                  )
                ))}
              </div>
            </div>
          </div>
        )}
      </nav>

      {drawerHost && createPortal(
      <div
        className={`fixed inset-0 z-[70] overflow-hidden transition-[opacity,visibility] duration-300 ease-out ${
          isMiniCartOpen
            ? "visible pointer-events-auto opacity-100"
            : "invisible pointer-events-none opacity-0"
        }`}
      >
        <button
          type="button"
          aria-label="Close mini cart"
          onClick={() => setIsMiniCartOpen(false)}
          className={`absolute inset-0 bg-black/35 transition-opacity duration-300 ${
            isMiniCartOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        <aside
          className={`absolute right-0 top-0 flex h-full w-full max-w-[420px] flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
            isMiniCartOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
            <h3 className="font-display text-2xl text-[#222]">Your Cart</h3>
            <button
              type="button"
              onClick={() => setIsMiniCartOpen(false)}
              className="rounded-full p-2 text-[#444] transition-colors hover:bg-gray-100"
              aria-label="Close cart panel"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-6 py-5">
            {items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <p className="font-display text-2xl text-[#222]">Cart is empty</p>
                <p className="mt-2 text-sm text-[#666]">
                  Add products to see them here.
                </p>
                <button
                  type="button"
                  onClick={() => setIsMiniCartOpen(false)}
                  className="mt-6 border border-[#222] px-5 py-2 text-sm font-medium text-[#222] transition-colors hover:bg-[#222] hover:text-white"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <ul className="space-y-5">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className="flex gap-4 border-b border-[#1f1f1f]/10 pb-5"
                  >
                    <div className="relative h-24 w-20 shrink-0 overflow-hidden bg-[#f4f4f4]">
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="font-display text-[18px] leading-snug text-[#222]">
                        {item.title}
                      </p>
                      {item.subtitle && (
                        <p className="mt-1 text-xs uppercase tracking-[0.05em] text-[#777]">
                          {item.subtitle}
                        </p>
                      )}

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="flex items-center border border-[#222]/20">
                          <button
                            type="button"
                            onClick={() => decrementItem(item.id)}
                            className="px-2.5 py-1.5 text-[#222] hover:bg-[#f3f3f3]"
                            aria-label={`Decrease quantity of ${item.title}`}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center text-sm font-medium">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => incrementItem(item.id)}
                            className="px-2.5 py-1.5 text-[#222] hover:bg-[#f3f3f3]"
                            aria-label={`Increase quantity of ${item.title}`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.05em] text-[#666] hover:text-[#111]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="border-t border-gray-100 px-6 py-5">
            {subtotal > 0 && (
              <div className="mb-4 flex items-center justify-between text-sm text-[#444]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#222]">{currency.formatPrice(subtotal)}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setIsMiniCartOpen(false)}
                className="border border-[#222] px-4 py-3 text-sm font-medium text-[#222] transition-colors hover:bg-[#222] hover:text-white"
              >
                Continue
              </button>
              <Link
                href="/cart"
                onClick={() => setIsMiniCartOpen(false)}
                className="bg-[#222] px-4 py-3 text-center text-sm font-medium text-white transition-colors hover:bg-black"
              >
                Go to Cart
              </Link>
            </div>
          </div>
        </aside>
      </div>,
      drawerHost
      )}
    </>
  );
};

export default Navbar;
