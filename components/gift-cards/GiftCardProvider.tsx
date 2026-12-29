"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import type { GiftAmount, GiftDesignId } from "@/lib/gift-cards/designs";

type GiftCard = {
  amount: GiftAmount;
  setAmount: (amount: GiftAmount) => void;
  design: GiftDesignId;
  setDesign: (design: GiftDesignId) => void;
  to: string;
  setTo: (to: string) => void;
  message: string;
  setMessage: (message: string) => void;
};

const GiftCardContext = createContext<GiftCard | null>(null);

export const useGiftCard = () => {
  const value = useContext(GiftCardContext);
  if (!value) throw new Error("useGiftCard must be used inside GiftCardProvider");
  return value;
};

export const trackGiftCard = (event: string, params: Record<string, unknown> = {}) => {
  window.gtag?.("event", `gift_card_${event}`, params);
};

export const scrollToBuilder = () => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById("buy")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
};

/** One card shared by the whole page: pick an amount or occasion anywhere and the builder has it. */
export default function GiftCardProvider({ children }: { children: ReactNode }) {
  const [amount, setAmount] = useState<GiftAmount>(2500);
  const [design, setDesign] = useState<GiftDesignId>("ganesha");
  const [to, setTo] = useState("");
  const [message, setMessage] = useState("");
  const value = useMemo(
    () => ({ amount, setAmount, design, setDesign, to, setTo, message, setMessage }),
    [amount, design, to, message]
  );
  return (
    <GiftCardContext.Provider value={value}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </GiftCardContext.Provider>
  );
}
