"use client";

import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ProductImageProtection from "@/app/product-image-protection";
import ChatWidget from "@/components/chat/ChatWidget";
import Footer from "@/components/footer";
import Navbar from "@/components/navbar";
import PromotionBar from "@/components/ui/PromotionBar";
import PromotionModal from "@/components/ui/PromotionModal";
import CartAddedToast from "@/components/cart/CartAddedToast";
import MobileTabBar, { hidesMobileTabBar } from "@/components/chrome/MobileTabBar";
import NavigationProgress from "@/components/chrome/NavigationProgress";
import PwaSupport from "@/components/chrome/PwaSupport";

/**
 * On phones the sticky header slides away while scrolling down and comes
 * back on any scroll up, like a native app's collapsing toolbar: the
 * painting gets the whole screen, the nav is one flick away. Never hides
 * near the top of the page or while the mobile menu is open.
 */
const useHideOnScroll = (enabled: boolean) => {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (!enabled) {
      setHidden(false);
      return;
    }
    const mobile = window.matchMedia("(max-width: 767px)");
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const delta = y - lastY;
      if (!mobile.matches || y < 120 || document.querySelector("[data-mobile-menu]")) {
        setHidden(false);
      } else if (delta > 6) {
        setHidden(true);
      } else if (delta < -6) {
        setHidden(false);
      }
      if (Math.abs(delta) > 6 || y < 120) lastY = y;
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [enabled]);
  return hidden;
};

/** True once the page has scrolled past `offset` px (rAF-throttled). */
const useScrolledPast = (enabled: boolean, offset: number) => {
  const [past, setPast] = useState(false);
  useEffect(() => {
    if (!enabled) {
      setPast(false);
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      setPast(window.scrollY > offset);
    };
    update();
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [enabled, offset]);
  return past;
};

/**
 * Lets page-level sticky bars (the shop's filter/sort row, class
 * .app-below-header in globals.css) ride just under the header: publishes
 * its height as --app-header-h (only when the height changes) and flags
 * <html data-header-hidden> while it's slid away.
 */
const usePublishHeaderState = (header: React.RefObject<HTMLDivElement | null>, hidden: boolean) => {
  useEffect(() => {
    const element = header.current;
    if (!element) return;
    const root = document.documentElement;
    let last = -1;
    const publish = () => {
      const height = element.offsetHeight;
      if (height === last) return;
      last = height;
      root.style.setProperty("--app-header-h", `${height}px`);
    };
    publish();
    const observer = new ResizeObserver(publish);
    observer.observe(element);
    return () => observer.disconnect();
  }, [header]);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-header-hidden", hidden);
  }, [hidden]);
};

/**
 * Samora is a distinct sub-brand living under /samora with its own nav/footer
 * (app/samora/layout.tsx). Artace's chrome — nav, footer, promo bar/modal,
 * chat widget, WhatsApp bubble — is irrelevant there (different products,
 * different WhatsApp line), so it's skipped for that path instead of stacking
 * on top of Samora's own chrome.
 */
const isPhoneCommerceScreen = (path: string) =>
  path === "/shop" ||
  path.startsWith("/shop/") ||
  path.startsWith("/collections/") ||
  path === "/search" ||
  path === "/cart" ||
  path.startsWith("/checkout") ||
  path === "/wishlist";

const SiteChrome = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const isSamora = pathname === "/samora" || pathname?.startsWith("/samora/");
  // The Atelier (one-of-one originals from INR 1,00,000) is a luxury page:
  // no discount bar, discount popup or cartoon chat assistant there, and the
  // WhatsApp button speaks to collectors rather than "ordering".
  const isAtelier = pathname === "/atelier-collection";
  // On the Atelier the header floats over the hero (transparent, gold logo)
  // and, once scrolled, condenses into a floating glass bar that stays put,
  // so it never slides away there.
  const headerHidden = useHideOnScroll(!isSamora && !isAtelier);
  const atelierFloating = useScrolledPast(isAtelier, 48);
  const headerRef = useRef<HTMLDivElement>(null);
  usePublishHeaderState(headerRef, headerHidden);
  const showTabBar = !hidesMobileTabBar(pathname ?? "/");

  if (isSamora) {
    return <>{children}</>;
  }

  return (
    <>
      {/* Keyboard/screen-reader users can jump straight past the nav to the
          page content — visually hidden until it receives focus (always the
          first focusable element on the page, which is the point of a skip
          link). Targets the plain wrapper div below rather than each page's
          own <main> so this doesn't require touching every page file. */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-[14px] focus:font-medium focus:text-black focus:shadow-lg"
      >
        Skip to content
      </a>
      {!isAtelier && <PromotionModal />}
      <ProductImageProtection />
      {/* Slides away with a transform (GPU only, no relayout while
          scrolling). Nothing fixed may live inside it: the navbar portals
          its mini-cart drawer to <body> for that reason. */}
      <div
        ref={headerRef}
        className={
          isAtelier
            ? "pointer-events-none fixed inset-x-0 top-0 z-[60]"
            : `sticky top-0 z-[60] transition-transform duration-300 ease-out ${headerHidden ? "max-md:-translate-y-full" : ""}`
        }
        data-site-header
        data-hidden={headerHidden ? "true" : undefined}
      >
        {!isAtelier && <PromotionBar />}
        <Navbar tone={isAtelier ? "atelier" : "default"} floating={atelierFloating} />
      </div>
      <div id="main-content">{children}</div>
      <Footer />
      {!isAtelier && (
        // On phones the shopping screens already carry a bottom bar plus the
        // WhatsApp button; a third floating control covers the product. Artie
        // stays on every other page, and on all pages on larger screens.
        <div className={isPhoneCommerceScreen(pathname ?? "/") ? "max-md:hidden" : undefined}>
          <ChatWidget />
        </div>
      )}
      {showTabBar && <MobileTabBar />}
      <CartAddedToast />
      <PwaSupport />
      <Suspense fallback={null}>
        <NavigationProgress />
      </Suspense>
      <Link
        href="https://wa.me/919657609102"
        target="_blank"
        rel="noopener noreferrer"
        aria-label={isAtelier ? "Speak with the studio on WhatsApp" : "Order on WhatsApp"}
        className="app-press fixed bottom-[calc(var(--app-bottom-offset)+14px)] right-4 z-40 inline-flex items-center gap-2 transition-transform hover:scale-[1.03] md:bottom-6 md:right-6"
      >
        <span className="hidden rounded-full bg-white px-3 py-1.5 text-[13px] font-medium text-black shadow-[0_8px_24px_rgba(0,0,0,0.12)] sm:inline-block">
          {isAtelier ? "Speak with the studio" : "Order on WhatsApp"}
        </span>
        <Image
          src="/whatsapp-icon.svg"
          alt=""
          aria-hidden="true"
          width={62}
          height={62}
          className="h-[46px] w-[46px] object-contain sm:h-[62px] sm:w-[62px]"
        />
      </Link>
    </>
  );
};

export default SiteChrome;
