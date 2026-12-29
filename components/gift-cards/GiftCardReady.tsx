"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, Download, MessageCircle } from "lucide-react";
import { whatsappHref } from "@/components/rooms/filters";
import { formatInr, getDesign, type GiftDesignId } from "@/lib/gift-cards/designs";
import GiftCardFace from "./GiftCardFace";
import { trackGiftCard } from "./GiftCardProvider";

export type ReadyCard = {
  code: string;
  orderNumber: string;
  amount: number;
  design: GiftDesignId;
  to: string;
  from: string;
  message: string;
  email: string;
};

const wrap = (context: CanvasRenderingContext2D, text: string, maxWidth: number) => {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && context.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
};

/** Draws the finished card as a PNG, matching GiftCardFace, for sending or printing. */
const drawCard = async (card: ReadyCard): Promise<Blob> => {
  const design = getDesign(card.design);
  const width = 1600;
  const height = 1000;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");

  const art = new window.Image();
  art.src = design.image;
  await art.decode();

  context.fillStyle = design.panel;
  context.fillRect(0, 0, width, height);
  // Artwork files are square; crop the sides to fill the right half.
  const cropWidth = art.naturalHeight * 0.8;
  context.drawImage(art, (art.naturalWidth - cropWidth) / 2, 0, cropWidth, art.naturalHeight, 800, 0, 800, height);

  const left = 80;
  const column = 640;
  context.fillStyle = "#fbf6ec";
  context.font = "500 46px Inter, sans-serif";
  context.fillText("Artace Gift Card", left, 120);
  context.font = "150px Georgia, serif";
  context.fillText(formatInr(card.amount), left, 280, column);

  const body: Array<{ text: string; bold: boolean }> = [];
  context.font = "600 46px Inter, sans-serif";
  if (card.to) wrap(context, `For ${card.to}`, column).forEach((text) => body.push({ text, bold: true }));
  context.font = "400 46px Inter, sans-serif";
  if (card.message) wrap(context, card.message, column).forEach((text) => body.push({ text, bold: false }));
  wrap(context, `From ${card.from}`, column).forEach((text) => body.push({ text, bold: false }));
  let baseline = 830 - (body.length - 1) * 60;
  for (const { text, bold } of body) {
    context.font = `${bold ? 600 : 400} 46px Inter, sans-serif`;
    context.fillText(text, left, baseline, column);
    baseline += 60;
  }

  context.font = "600 44px monospace";
  context.fillText(card.code, left, 925, column);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Could not create the image"))), "image/png")
  );
};

const actionClass =
  "app-press inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-[12px] border border-black/20 px-5 text-[15px] font-medium text-[#1f1f1f] transition-colors hover:border-black/60";

export default function GiftCardReady({ card }: { card: ReadyCard }) {
  const [copied, setCopied] = useState(false);
  const [problem, setProblem] = useState("");

  // Paid, but the code didn't come back. Say so instead of showing an empty card.
  if (!card.code) {
    return (
      <div role="status" className="rounded-[24px] bg-white p-6 md:p-10">
        <h3 className="font-display text-[26px] leading-tight">Payment received. Your code is on its way.</h3>
        <p className="mt-3 max-w-[560px] text-[16px] leading-[1.65] text-[#595959]">
          We couldn&apos;t show the code here. Check {card.email} first. If it isn&apos;t there in a few minutes, message
          us with order #{card.orderNumber} and we&apos;ll sort it out.
        </p>
        <a
          href={whatsappHref(`Hi Artace Studio, I bought a gift card (order #${card.orderNumber}) and haven't received the code.`)}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-5 ${actionClass}`}
        >
          <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />
          Message us on WhatsApp
        </a>
      </div>
    );
  }

  const shareText = [
    card.to ? `${card.to}, this is for you.` : "This is for you.",
    card.message,
    `${card.from} sent you an Artace gift card worth ${formatInr(card.amount)}.`,
    `Code: ${card.code}`,
    "Choose something you love at https://artacestudio.com/shop and enter the code at checkout. It never expires.",
  ]
    .filter(Boolean)
    .join("\n\n");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(card.code);
      setCopied(true);
      trackGiftCard("copied");
    } catch {
      setProblem("Couldn't copy the code. Select it above and copy it by hand.");
    }
  };

  const download = async () => {
    try {
      const url = URL.createObjectURL(await drawCard(card));
      const link = document.createElement("a");
      link.href = url;
      link.download = "artace-gift-card.png";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
      trackGiftCard("downloaded");
    } catch {
      setProblem("Couldn't create the image. The code still works, and it's in your email too.");
    }
  };

  return (
    <div className="grid items-center gap-8 rounded-[24px] bg-white p-5 md:p-10 lg:grid-cols-2 lg:gap-12">
      <motion.div
        initial={{ rotate: -5, scale: 0.92 }}
        animate={{ rotate: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 160, damping: 13 }}
      >
        <GiftCardFace {...card} />
      </motion.div>
      <div>
        <h3 className="font-display text-[28px] leading-tight md:text-[34px]">Your gift card is ready!</h3>
        <p className="mt-4 select-all break-all font-mono text-[20px] font-semibold tracking-wide">{card.code}</p>
        <p className="mt-2 text-[15px] leading-[1.6] text-[#595959]">
          We&apos;ve also emailed this code to {card.email}. The card design and your message aren&apos;t in that email, so
          share or download the card now.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackGiftCard("shared")}
            className="app-press inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-[12px] bg-[#1a1a1a] px-5 text-[16px] font-medium text-white transition-colors hover:bg-black"
          >
            <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />
            Send on WhatsApp
          </a>
          <div className="grid gap-3 sm:grid-cols-2">
            <button type="button" onClick={download} className={actionClass}>
              <Download className="h-[18px] w-[18px]" aria-hidden="true" />
              Download card
            </button>
            <button type="button" onClick={copy} className={actionClass}>
              {copied ? <Check className="h-[18px] w-[18px]" aria-hidden="true" /> : <Copy className="h-[18px] w-[18px]" aria-hidden="true" />}
              {copied ? "Copied" : "Copy code"}
            </button>
          </div>
        </div>
        <p role="status" className="mt-3 text-[14px] text-red-700">{problem}</p>
      </div>
    </div>
  );
}
