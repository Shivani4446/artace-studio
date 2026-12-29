"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import { ArrowRight, Check, Lock } from "lucide-react";
import { DENOMINATIONS } from "@/lib/gift-cards/constants";
import {
  GIFT_DESIGNS,
  GIFT_PICKS,
  MAX_MESSAGE_LENGTH,
  MAX_NAME_LENGTH,
  formatInr,
} from "@/lib/gift-cards/designs";
import GiftCardFace from "./GiftCardFace";
import { trackGiftCard, useGiftCard } from "./GiftCardProvider";
import GiftCardReady, { type ReadyCard } from "./GiftCardReady";

// Razorpay type definitions and script-loading pattern copied verbatim from
// components/custom-portraits/CustomPortraitForm.tsx — the proven, working
// original — rather than retyped, so this doesn't drift from it.
type RazorpayHandlerResponse = {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
};

type RazorpayInstance = { open: () => void };

type RazorpayOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: { name?: string; email?: string; contact?: string };
  notes?: Record<string, string>;
  theme?: { color?: string };
  modal?: { ondismiss?: () => void };
  handler: (response: RazorpayHandlerResponse) => void | Promise<void>;
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

type GiftCardCheckoutPayload = {
  success?: boolean;
  error?: string;
  orderId?: number;
  orderKey?: string;
  orderNumber?: string;
  razorpay?: {
    keyId: string;
    orderId: string;
    amount: number;
    currency: string;
    name: string;
    description: string;
    prefill?: { name?: string; email?: string; contact?: string };
    notes?: Record<string, string>;
  };
};

type VerifyPayload = {
  success?: boolean;
  error?: string;
  giftCardCode?: string;
};

type Stage = "idle" | "submitting" | "verifying";

const loadRazorpay = () =>
  new Promise<NonNullable<Window["Razorpay"]>>((resolve, reject) => {
    if (window.Razorpay) return resolve(window.Razorpay);
    const fail = () => reject(new Error("Payment could not load. Check your connection and try again."));
    let script = document.querySelector<HTMLScriptElement>('script[data-razorpay-checkout="true"]');
    if (!script) {
      script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.dataset.razorpayCheckout = "true";
      document.body.appendChild(script);
    }
    const current = script;
    current.addEventListener("load", () => (window.Razorpay ? resolve(window.Razorpay) : fail()), { once: true });
    current.addEventListener(
      "error",
      () => {
        // Drop the failed tag so the next attempt fetches it again.
        current.remove();
        fail();
      },
      { once: true }
    );
  });

const inputClass =
  "min-h-[50px] w-full rounded-[12px] border border-black/20 bg-white px-4 text-[16px] text-[#1a1a1a] outline-none transition-colors placeholder:text-[#767068] focus:border-[#1a1a1a] focus:ring-2 focus:ring-[#1a1a1a]/15";
const labelClass = "flex flex-col gap-2 text-[14px] font-medium text-[#313131]";
const legendClass = "font-display text-[20px] text-[#1f1f1f] md:text-[22px]";

const GiftCardPurchaseForm = () => {
  const { amount, setAmount, design, setDesign, to, setTo, message, setMessage } = useGiftCard();
  const [purchaserName, setPurchaserName] = useState("");
  const [purchaserEmail, setPurchaserEmail] = useState("");
  const [stage, setStage] = useState<Stage>("idle");
  const [error, setError] = useState("");
  const [ready, setReady] = useState<ReadyCard | null>(null);
  const readyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ready) readyRef.current?.scrollIntoView({ block: "center" });
  }, [ready]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (stage !== "idle") return;
    setError("");
    if (!purchaserName.trim() || !purchaserEmail.trim()) {
      setError("Please enter your name and email.");
      return;
    }

    setStage("submitting");

    try {
      const Razorpay = await loadRazorpay();
      const response = await fetch("/api/gift-cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, purchaserName, purchaserEmail }),
      });
      const payload = (await response.json()) as GiftCardCheckoutPayload;

      if (!response.ok || !payload.success || !payload.orderId || !payload.orderKey || !payload.razorpay) {
        throw new Error(payload.error || "Unable to start your gift card purchase.");
      }

      const orderId = payload.orderId;
      const orderKey = payload.orderKey;
      const orderNumber = payload.orderNumber || String(orderId);

      const razorpay = new Razorpay({
        key: payload.razorpay.keyId,
        amount: payload.razorpay.amount,
        currency: payload.razorpay.currency,
        name: payload.razorpay.name,
        description: payload.razorpay.description,
        order_id: payload.razorpay.orderId,
        prefill: payload.razorpay.prefill,
        notes: payload.razorpay.notes,
        theme: { color: "#1f1f1f" },
        modal: {
          ondismiss: () => {
            setStage("idle");
            setError("Payment window closed before completion.");
          },
        },
        handler: async (razorpayResponse) => {
          try {
            setStage("verifying");
            const verifyResponse = await fetch("/api/checkout/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId,
                orderKey,
                razorpayOrderId: razorpayResponse.razorpay_order_id,
                razorpayPaymentId: razorpayResponse.razorpay_payment_id,
                razorpaySignature: razorpayResponse.razorpay_signature,
              }),
            });
            const verifyPayload = (await verifyResponse.json()) as VerifyPayload;

            if (!verifyResponse.ok || !verifyPayload.success) {
              setStage("idle");
              setError(verifyPayload.error || "Payment completed, but verification failed. Please contact support.");
              return;
            }

            trackGiftCard("purchased", { value: amount, currency: "INR", design });
            setReady({
              code: verifyPayload.giftCardCode || "",
              orderNumber,
              amount,
              design,
              to: to.trim(),
              from: purchaserName.trim(),
              message: message.trim(),
              email: purchaserEmail.trim(),
            });
          } catch {
            setStage("idle");
            setError("Payment completed, but verification failed. Please contact support.");
          }
        },
      });
      razorpay.open();
    } catch (err) {
      setStage("idle");
      setError(err instanceof Error ? err.message : "Unable to start your gift card purchase.");
    }
  };

  if (ready) {
    return (
      <div ref={readyRef}>
        <GiftCardReady card={ready} />
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
      <div className="lg:sticky lg:top-36 lg:self-start">
        <GiftCardFace design={design} amount={amount} to={to} from={purchaserName} message={message} />
        <p className="mt-4 text-[14px] leading-relaxed text-[#595959]">
          This is the card you&apos;ll share. The code appears on it once you&apos;ve paid.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-8 rounded-[24px] border border-black/10 bg-white p-5 md:p-8">
        <fieldset>
          <legend className={legendClass}>How much?</legend>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {DENOMINATIONS.map((value) => (
              <button
                key={value}
                type="button"
                aria-pressed={amount === value}
                onClick={() => setAmount(value)}
                className={`app-press min-h-[52px] rounded-[12px] border-2 text-[16px] font-semibold tabular-nums transition-colors ${
                  amount === value ? "border-[#1f1f1f] bg-[#1f1f1f] text-white" : "border-black/10 text-[#1f1f1f] hover:border-black/40"
                }`}
              >
                {formatInr(value)}
              </button>
            ))}
          </div>
          <p aria-live="polite" className="mt-3 text-[14px] leading-relaxed text-[#595959]">
            {GIFT_PICKS.find((picks) => picks.amount === amount)?.summary}
          </p>
        </fieldset>

        <fieldset>
          <legend className={legendClass}>Choose the artwork</legend>
          <div className="mt-3 grid grid-cols-5 gap-2">
            {GIFT_DESIGNS.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={design === item.id}
                onClick={() => setDesign(item.id)}
                className="app-press flex flex-col gap-1.5 text-center text-[12px] leading-tight text-[#313131]"
              >
                <span
                  className={`relative block aspect-square w-full overflow-hidden rounded-[10px] ring-offset-2 transition-shadow ${
                    design === item.id ? "ring-2 ring-[#1f1f1f]" : "ring-1 ring-black/10 hover:ring-black/40"
                  }`}
                >
                  <Image src={item.image} alt="" fill sizes="100px" className="object-cover" />
                  {design === item.id && (
                    <span className="absolute bottom-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#1f1f1f] text-white">
                      <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                    </span>
                  )}
                </span>
                {item.name}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className={`mb-3 ${legendClass}`}>Make it personal</legend>
          <label className={labelClass}>
            Who is it for? (Optional)
            <input
              type="text"
              value={to}
              maxLength={MAX_NAME_LENGTH}
              onChange={(event) => setTo(event.target.value)}
              placeholder="Their name"
              className={inputClass}
            />
          </label>
          <label className={labelClass}>
            Your message (Optional)
            <textarea
              value={message}
              rows={2}
              maxLength={MAX_MESSAGE_LENGTH}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Pick something you'll love looking at every day."
              className={`${inputClass} py-3`}
            />
            <span className="text-[13px] font-normal text-[#6b655c]">
              {MAX_MESSAGE_LENGTH - message.length} characters left
            </span>
          </label>
        </fieldset>

        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className={`mb-3 ${legendClass}`}>Your details</legend>
          <label className={labelClass}>
            Your name
            <input
              type="text"
              autoComplete="name"
              required
              maxLength={MAX_NAME_LENGTH}
              value={purchaserName}
              onChange={(event) => setPurchaserName(event.target.value)}
              placeholder="Enter your name"
              className={inputClass}
            />
          </label>
          <label className={labelClass}>
            Your email
            <input
              type="email"
              autoComplete="email"
              required
              value={purchaserEmail}
              onChange={(event) => setPurchaserEmail(event.target.value)}
              placeholder="you@email.com"
              className={inputClass}
            />
          </label>
          <p className="text-[14px] leading-relaxed text-[#595959] sm:col-span-2">
            The code is emailed to you, not to them, so you decide when to share it.
          </p>
        </fieldset>

        <div>
          {error && (
            <p role="alert" className="mb-4 rounded-[10px] bg-red-50 px-4 py-3 text-[14px] text-red-800">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={stage !== "idle"}
            className="app-press inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-[12px] bg-[#1a1a1a] px-5 text-[16px] font-medium text-white transition-colors hover:bg-black disabled:opacity-60"
          >
            {stage === "idle" ? (
              <>
                <Lock className="h-4 w-4" aria-hidden="true" />
                Pay {formatInr(amount)} and get the card
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            ) : stage === "verifying" ? (
              "Confirming payment..."
            ) : (
              "Opening payment..."
            )}
          </button>
          <p className="mt-3 text-[14px] leading-relaxed text-[#595959]">
            Secure payment through Razorpay. Gift cards can&apos;t be refunded, but they never expire.
          </p>
        </div>
      </form>
    </div>
  );
};

export default GiftCardPurchaseForm;
