"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { X } from "lucide-react";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

const VIEWS_KEY = "artace-page-views";
const DISMISSED_KEY = "artace-install-dismissed-at";
const MIN_VIEWS = 3;
const SNOOZE_MS = 14 * 24 * 60 * 60 * 1000;

/**
 * Service worker registration (offline fallback page, see public/sw.js) and
 * a polite "add to home screen" card. The card only appears where the
 * browser supports installing (Chrome/Edge on Android fire
 * beforeinstallprompt), after a visitor has seen a few pages, never on
 * checkout, and at most once a fortnight if dismissed.
 */
export default function PwaSupport() {
  const pathname = usePathname();
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Offline support is an enhancement; failing to register is harmless.
    });
  }, []);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setShow(false);
      setPromptEvent(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  // Count page views; decide whether the card is due.
  useEffect(() => {
    try {
      const views = Number(localStorage.getItem(VIEWS_KEY) || "0") + 1;
      localStorage.setItem(VIEWS_KEY, String(views));
      const dismissedAt = Number(localStorage.getItem(DISMISSED_KEY) || "0");
      const standalone = window.matchMedia("(display-mode: standalone)").matches;
      const due = views >= MIN_VIEWS && Date.now() - dismissedAt > SNOOZE_MS && !standalone;
      setShow(due && !pathname?.startsWith("/checkout"));
    } catch {
      setShow(false);
    }
  }, [pathname]);

  if (!show || !promptEvent) return null;

  const dismiss = () => {
    setShow(false);
    try {
      localStorage.setItem(DISMISSED_KEY, String(Date.now()));
    } catch {}
  };

  const install = async () => {
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    setPromptEvent(null);
    if (outcome === "dismissed") dismiss();
    else setShow(false);
  };

  return (
    <div className="app-toast-enter fixed inset-x-3 bottom-[calc(var(--app-bottom-offset)+12px)] z-[90] flex items-center gap-3 rounded-[18px] bg-white p-3 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.35)] ring-1 ring-black/5 md:hidden">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#1f1b16]">
        <Image src="/Artace-logo.svg" alt="" width={28} height={19} className="h-auto w-7" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[14px] font-semibold text-[#1f1b16]">Get the Artace app</p>
        <p className="text-[12.5px] leading-snug text-[#6b6358]">One tap to your bag and saved art. No app store needed.</p>
      </div>
      <button
        type="button"
        onClick={install}
        className="app-press h-9 shrink-0 rounded-full bg-[#1f1b16] px-4 text-[13px] font-semibold text-white"
      >
        Install
      </button>
      <button type="button" onClick={dismiss} aria-label="Not now" className="app-press -ml-1 p-1 text-[#8a8378]">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
