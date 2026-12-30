"use client";

import Image from "next/image";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, animate, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, ImagePlus, Loader2, Lock, RotateCw, X } from "lucide-react";
import {
  PORTRAIT_TYPES,
  calculatePortraitEstimate,
  MIN_DIMENSION_INCHES,
  MAX_DIMENSION_INCHES,
  type PortraitType,
} from "@/lib/custom-portraits/pricing";
import { formatDay, getDeadline, getUpcomingOccasions, todayInIndia } from "@/lib/custom-portraits/occasions";
import { SAMPLE_BY_TYPE } from "@/lib/custom-portraits/gallery";
import { SIZE_PRESETS } from "@/lib/custom-portraits/sizes";
import { useNow } from "./OccasionDeadlines";
import PhotoPicker from "./PhotoPicker";
import PortraitPreview from "./PortraitPreview";
import { MAX_PHOTOS, trackPortrait, usePortraitOrder } from "./PortraitOrderProvider";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";

type Stage = "idle" | "submitting" | "paying" | "verifying" | "confirmed";
type Step = 1 | 2 | 3;

const STEPS: { step: Step; label: string }[] = [
  { step: 1, label: "Portrait" },
  { step: 2, label: "Photo" },
  { step: 3, label: "Confirm" },
];

const TYPE_NOTES: Record<PortraitType, string> = {
  single: "One person",
  couple: "Two people together",
  family: "The whole family",
  baby: "Your little one",
};

const WHATSAPP_URL =
  "https://wa.me/919657609102?text=Hi%20Artace%20Studio%2C%20I%20need%20a%20custom%20portrait%20by%20a%20close%20date.%20Can%20you%20help%3F";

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

type CustomPortraitCheckoutPayload = {
  success?: boolean;
  error?: string;
  orderId?: number;
  orderKey?: string;
  orderNumber?: string;
  estimatedPrice?: number;
  depositAmount?: number;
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


const loadRazorpay = () =>
  new Promise<NonNullable<Window["Razorpay"]>>((resolve, reject) => {
    if (window.Razorpay) return resolve(window.Razorpay);

    const fail = () => reject(new Error("Payment could not load. Check your connection and try again."));
    const done = () => (window.Razorpay ? resolve(window.Razorpay) : fail());

    let script = document.querySelector<HTMLScriptElement>('script[data-razorpay-checkout="true"]');
    if (!script) {
      script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.dataset.razorpayCheckout = "true";
      document.body.appendChild(script);
    }
    const current = script;
    current.addEventListener("load", done, { once: true });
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

const rupees = (value: number) => `₹${value.toLocaleString("en-IN")}`;

/** Rolls to the new amount when the price changes. */
const Price = ({ value }: { value: number }) => {
  const reduceMotion = useReducedMotion();
  const [shown, setShown] = useState(value);
  const shownRef = useRef(value);

  useEffect(() => {
    const controls = animate(shownRef.current, value, {
      duration: reduceMotion ? 0 : 0.5,
      ease: "easeOut",
      onUpdate: (latest) => {
        shownRef.current = latest;
        setShown(Math.round(latest));
      },
    });
    return () => controls.stop();
  }, [value, reduceMotion]);

  return <span className="tabular-nums">{rupees(shown)}</span>;
};

const inputClass =
  "min-h-[50px] w-full rounded-[12px] border border-black/20 bg-white px-4 text-[16px] text-[#1a1a1a] outline-none transition-colors placeholder:text-[#767068] focus:border-[#1a1a1a] focus:ring-2 focus:ring-[#1a1a1a]/15";
const labelClass = "flex flex-col gap-2 text-[14px] font-medium text-[#313131]";
const optionClass = (selected: boolean) =>
  `app-press rounded-[14px] border-2 text-left transition-colors ${
    selected ? "border-[#1f1f1f] bg-[#fbf6ec]" : "border-black/10 bg-white hover:border-black/35"
  }`;

const CustomPortraitForm = () => {
  const {
    portraitType,
    setPortraitType,
    width,
    height,
    setSize,
    estimate,
    discount,
    applyCode,
    photos,
    photoError,
    removePhoto,
    neededBy,
    setNeededBy,
  } = usePortraitOrder();
  const reduceMotion = useReducedMotion();
  const now = useNow(60_000);

  const [step, setStep] = useState<Step>(1);
  const [customSize, setCustomSize] = useState<{ width: string; height: string } | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [codeInput, setCodeInput] = useState<string | null>(null);
  const [codeError, setCodeError] = useState<string | null>(null);

  const [stage, setStage] = useState<Stage>("idle");
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState("");
  const [confirmedDeposit, setConfirmedDeposit] = useState(0);

  const rootRef = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);

  // The size can also be set from the size guide above; drop the typed values
  // when they no longer describe it.
  useEffect(() => {
    setCustomSize((current) =>
      current && (!Object.is(Number(current.width), width) || !Object.is(Number(current.height), height)) ? null : current
    );
  }, [width, height]);

  // Warm up the payment script once the visitor is about to need it.
  useEffect(() => {
    if (step === 3) loadRazorpay().catch(() => undefined);
  }, [step]);

  useEffect(() => {
    if (stage === "confirmed") rootRef.current?.scrollIntoView({ block: "center" });
  }, [stage]);

  const sizeError = `Enter a size between ${MIN_DIMENSION_INCHES}" and ${MAX_DIMENSION_INCHES}" on each side.`;

  const goTo = (next: Step) => {
    if (stage !== "idle") return;
    setError(null);
    if (next === step) return;
    moveFocus.current = true;
    setStep(next);
    trackPortrait("step", { step: next });
  };

  // Runs as each step's heading mounts: after a step change, move focus there.
  const headingRef = useCallback((heading: HTMLHeadingElement | null) => {
    if (!heading || !moveFocus.current) return;
    moveFocus.current = false;
    heading.focus({ preventScroll: true });
    // On phones the preview sits above the form, so bring the new step into view.
    const { top } = heading.getBoundingClientRect();
    if (top < 120 || top > window.innerHeight * 0.6) heading.scrollIntoView({ block: "center" });
  }, []);

  const stopAt = (target: Step, message: string) => {
    if (target !== step) {
      moveFocus.current = true;
      setStep(target);
    }
    setError(message);
  };

  const updateCustomSize = (next: { width: string; height: string }) => {
    setCustomSize(next);
    setSize(Number(next.width), Number(next.height));
  };

  const submitCode = () => {
    const message = applyCode(codeInput ?? "") ?? (codeInput ? null : "Enter a code.");
    setCodeError(message);
    if (!message) {
      setCodeInput(null);
      trackPortrait("code_applied");
    }
  };

  const rotate = () => {
    if (customSize) setCustomSize({ width: customSize.height, height: customSize.width });
    setSize(height, width);
  };

  const uploading = photos.some((photo) => !photo.url);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (stage !== "idle") return;

    setError(null);

    if (!estimate) return stopAt(1, sizeError);
    if (step === 1) return goTo(2);
    if (photos.length === 0) return stopAt(2, "Add at least one photo so our artists have something to paint from.");
    if (step === 2) return goTo(3);
    if (uploading) return setError("Your photo is still uploading. Give it a few seconds and try again.");
    if (!name.trim() || !email.trim() || !phone.trim()) {
      return setError("Please fill in your name, email, and phone number.");
    }

    setStage("submitting");

    try {
      const Razorpay = await loadRazorpay();
      const response = await fetch("/api/custom-portraits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          portraitType,
          discountCode: discount?.code,
          widthInches: width,
          heightInches: height,
          name,
          email,
          phone,
          notes: [
            neededBy ? `Needed by ${formatDay(neededBy.date, true)} (${neededBy.label})` : "",
            notes.trim(),
          ]
            .filter(Boolean)
            .join(". "),
          referenceImages: photos.flatMap((photo) => (photo.url ? [photo.url] : [])),
        }),
      });

      const payload = (await response.json()) as CustomPortraitCheckoutPayload;

      if (
        !response.ok ||
        !payload.success ||
        !payload.orderId ||
        !payload.orderKey ||
        !payload.orderNumber ||
        !payload.razorpay
      ) {
        throw new Error(payload.error || "Unable to start your portrait request.");
      }

      const orderId = payload.orderId;
      const orderKey = payload.orderKey;
      const orderNumber = payload.orderNumber;
      const depositAmount = payload.depositAmount ?? estimate.depositAmount;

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

            const verifyPayload = (await verifyResponse.json()) as {
              success?: boolean;
              error?: string;
            };

            if (!verifyResponse.ok || !verifyPayload.success) {
              setStage("idle");
              setError(
                verifyPayload.error ||
                  "Payment was completed, but we could not verify it yet. Please contact support if the status does not update."
              );
              return;
            }

            setConfirmedOrderNumber(orderNumber);
            setConfirmedDeposit(depositAmount);
            trackPortrait("deposit_paid", { value: depositAmount, currency: "INR" });
            setStage("confirmed");
          } catch {
            setStage("idle");
            setError(
              "Payment was completed, but we could not verify it yet. Please contact support if the status does not update."
            );
          }
        },
      });

      setStage("paying");
      razorpay.open();
    } catch (err) {
      setStage("idle");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  };

  if (stage === "confirmed") {
    return (
      <div ref={rootRef} className="rounded-[24px] bg-[#4a2024] p-8 text-center text-[#fbf6ec] md:p-14">
        <motion.span
          initial={reduceMotion ? false : { scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#eab658] text-[#2c1215]"
        >
          <Check className="h-8 w-8" strokeWidth={2.5} />
        </motion.span>
        <h3 className="mt-6 font-display text-[28px] leading-tight md:text-[38px]">Your Portrait Request Is Confirmed!</h3>
        <p className="mt-4 text-[16px]">
          Order #{confirmedOrderNumber} · Deposit paid: {rupees(confirmedDeposit)}
        </p>
        <p className="mx-auto mt-4 max-w-[520px] text-[16px] leading-7 text-[#fbf6ec]/85">
          Our team will review your photo and reach out within 24-48 hours with your final price and
          timeline. If you review the concept and decide not to go ahead, we&apos;ll refund your deposit
          in full.
        </p>
      </div>
    );
  }

  const occasions = now === null ? [] : getUpcomingOccasions(now, 3);
  const deadline = neededBy ? getDeadline(neededBy.date) : null;
  const tooTight = deadline !== null && now !== null && deadline.closesAt <= now;
  const presetIndex = customSize
    ? -1
    : SIZE_PRESETS.findIndex(
        (preset) =>
          (preset.width === width && preset.height === height) || (preset.width === height && preset.height === width)
      );

  return (
    <div ref={rootRef} className="grid gap-6 lg:grid-cols-2 lg:gap-10">
      <div className="lg:sticky lg:top-36 lg:self-start">
        <PortraitPreview />
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex flex-col rounded-[24px] border border-black/10 bg-white p-5 md:p-8">
        <ol className="grid grid-cols-3 gap-2">
          {STEPS.map(({ step: number, label }) => {
            const done = number === 1 ? step > 1 && !!estimate : number === 2 ? photos.length > 0 : false;
            const current = number === step;
            return (
              <li key={number}>
                <button
                  type="button"
                  aria-current={current ? "step" : undefined}
                  onClick={() => goTo(number)}
                  className={`flex min-h-[48px] w-full items-center gap-2 border-t-[3px] pt-2 text-[14px] font-medium transition-colors ${
                    current ? "border-[#c2673d] text-[#1f1f1f]" : done ? "border-[#c2673d]/45 text-[#595959]" : "border-black/10 text-[#6b655c]"
                  }`}
                >
                  {label}
                  {done && !current && <Check className="h-4 w-4 text-[#a04e29]" strokeWidth={2.5} aria-label="Done" />}
                </button>
              </li>
            );
          })}
        </ol>

        <div className="mt-5 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={reduceMotion ? false : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0, transitionEnd: { transform: "none" } }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -24 }}
              transition={{ duration: reduceMotion ? 0 : 0.2 }}
            >
              {step === 1 && (
                <>
                  <h3 ref={headingRef} tabIndex={-1} className="font-display text-[22px] text-[#1f1f1f] outline-none md:text-[26px]">
                    Who is in the portrait?
                  </h3>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    {PORTRAIT_TYPES.map((type) => {
                      const price = calculatePortraitEstimate({
                        portraitType: type.value,
                        widthInches: 12,
                        heightInches: 12,
                      })?.estimatedPrice;
                      return (
                        <button
                          key={type.value}
                          type="button"
                          aria-pressed={portraitType === type.value}
                          onClick={() => setPortraitType(type.value)}
                          className={`flex flex-col gap-2.5 p-2.5 ${optionClass(portraitType === type.value)}`}
                        >
                          <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-[9px] sm:aspect-[16/10]">
                            <Image
                              src={SAMPLE_BY_TYPE[type.value].src}
                              alt=""
                              fill
                              sizes="(max-width: 640px) 42vw, 240px"
                              className="object-cover"
                              style={{ objectPosition: SAMPLE_BY_TYPE[type.value].focus }}
                            />
                          </span>
                          <span className="min-w-0 px-1 pb-1">
                            <span className="block text-[15px] font-semibold text-[#1f1f1f]">{type.label}</span>
                            <span className="mt-0.5 block text-[13px] text-[#6b655c]">{TYPE_NOTES[type.value]}</span>
                            {price && <span className="mt-1 block text-[14px] text-[#1f1f1f]">From {rupees(price)}</span>}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-7 flex items-center justify-between gap-3">
                    <h4 className="font-display text-[20px] text-[#1f1f1f]">What size?</h4>
                    {estimate && width !== height && (
                      <button
                        type="button"
                        onClick={rotate}
                        className="inline-flex min-h-[44px] items-center gap-2 text-[14px] font-medium text-[#1f1f1f] underline underline-offset-4"
                      >
                        <RotateCw className="h-4 w-4" />
                        Make it {width > height ? "tall" : "wide"}
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-[14px] text-[#6b655c]">Larger sizes cost less per square inch.</p>
                  <div className="mt-3 flex flex-col gap-2.5">
                    {SIZE_PRESETS.map((preset, index) => {
                      const option = calculatePortraitEstimate({
                        portraitType,
                        widthInches: preset.width,
                        heightInches: preset.height,
                        discountPercent: discount?.percent,
                      });
                      return (
                        <button
                          key={preset.label}
                          type="button"
                          aria-pressed={presetIndex === index}
                          onClick={() => {
                            setCustomSize(null);
                            setSize(preset.width, preset.height);
                          }}
                          className={`flex min-h-[60px] items-center gap-3 px-4 py-2.5 ${optionClass(presetIndex === index)}`}
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block text-[15px] font-semibold text-[#1f1f1f]">{preset.label}</span>
                            <span className="block text-[13px] text-[#6b655c]">{preset.hint}</span>
                          </span>
                          {option && (
                            <span className="shrink-0 text-right">
                              <span className="block text-[15px] font-semibold text-[#1f1f1f]">{rupees(option.estimatedPrice)}</span>
                              <span className="block text-[13px] text-[#6b655c]">{rupees(option.depositAmount)} today</span>
                            </span>
                          )}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      aria-pressed={customSize !== null}
                      onClick={() => {
                        if (!customSize) updateCustomSize({ width: String(width), height: String(height) });
                      }}
                      className={`min-h-[52px] px-4 py-2.5 text-[15px] font-semibold text-[#1f1f1f] ${optionClass(customSize !== null)}`}
                    >
                      Custom size
                    </button>
                  </div>
                  {customSize && (
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <label className={labelClass}>
                        Width (inches)
                        <input
                          type="number"
                          inputMode="decimal"
                          min={MIN_DIMENSION_INCHES}
                          max={MAX_DIMENSION_INCHES}
                          value={customSize.width}
                          onChange={(event) => updateCustomSize({ ...customSize, width: event.target.value })}
                          className={inputClass}
                        />
                      </label>
                      <label className={labelClass}>
                        Height (inches)
                        <input
                          type="number"
                          inputMode="decimal"
                          min={MIN_DIMENSION_INCHES}
                          max={MAX_DIMENSION_INCHES}
                          value={customSize.height}
                          onChange={(event) => updateCustomSize({ ...customSize, height: event.target.value })}
                          className={inputClass}
                        />
                      </label>
                      {!estimate && <p className="col-span-2 text-[14px] text-[#a04e29]">{sizeError}</p>}
                    </div>
                  )}
                </>
              )}

              {step === 2 && (
                <>
                  <h3 ref={headingRef} tabIndex={-1} className="font-display text-[22px] text-[#1f1f1f] outline-none md:text-[26px]">
                    Which photo should we paint?
                  </h3>
                  {photos.length > 0 && (
                    <ul className="mt-4 grid grid-cols-3 gap-3">
                      {photos.map((photo) => (
                        <li key={photo.id} className="relative aspect-square overflow-hidden rounded-[12px] bg-[#eadfce]">
                          {/* HEIC can't be shown by most browsers; the file name stays readable underneath. */}
                          <span className="absolute inset-0 flex items-center justify-center break-all p-2 text-center text-[12px] text-[#5d5046]">
                            {photo.name}
                          </span>
                          {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                          <img src={photo.preview} alt="" className="absolute inset-0 h-full w-full object-cover" />
                          {!photo.url && (
                            <span role="status" className="absolute inset-0 flex items-center justify-center bg-black/45 text-white">
                              <Loader2 className="h-6 w-6 animate-spin" />
                              <span className="sr-only">Uploading {photo.name}</span>
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => removePhoto(photo.id)}
                            aria-label={`Remove ${photo.name}`}
                            className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center"
                          >
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-black shadow">
                              <X className="h-4 w-4" />
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {photos.length < MAX_PHOTOS && (
                    <PhotoPicker
                      className={`mt-4 flex flex-col items-center justify-center rounded-[16px] border-2 border-dashed border-[#c2673d]/50 bg-[#fbf6ec] px-5 text-center transition-colors hover:border-[#c2673d] ${
                        photos.length ? "py-6" : "py-12"
                      }`}
                    >
                      <ImagePlus className="h-8 w-8 text-[#a04e29]" strokeWidth={1.5} />
                      <span className="mt-3 text-[16px] font-semibold text-[#1f1f1f]">
                        {photos.length ? "Add another photo" : "Choose a photo"}
                      </span>
                      <span className="mt-1 text-[13px] text-[#6b655c]">
                        Or drop or paste it here. JPG, PNG, WEBP or HEIC, up to 10 MB. Up to {MAX_PHOTOS} photos.
                      </span>
                    </PhotoPicker>
                  )}
                  {photoError && (
                    <p role="alert" className="mt-3 text-[14px] text-red-700">
                      {photoError}
                    </p>
                  )}
                  <h4 className="mt-6 text-[15px] font-semibold text-[#1f1f1f]">Photos that paint well</h4>
                  <ul className="mt-2 flex flex-col gap-1.5 text-[14px] leading-relaxed text-[#595959]">
                    <li>Faces are large, sharp and in focus.</li>
                    <li>Light comes from a window or outdoors, not a flash.</li>
                    <li>It&apos;s the original file, not a screenshot.</li>
                  </ul>
                </>
              )}

              {step === 3 && (
                <>
                  <h3 ref={headingRef} tabIndex={-1} className="font-display text-[22px] text-[#1f1f1f] outline-none md:text-[26px]">
                    Where should we send your concept?
                  </h3>
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <label className={labelClass}>
                      Full Name
                      <input
                        type="text"
                        autoComplete="name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Enter your name"
                        required
                        className={inputClass}
                      />
                    </label>
                    <label className={labelClass}>
                      Email Address
                      <input
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="you@email.com"
                        required
                        className={inputClass}
                      />
                    </label>
                    <label className={`${labelClass} sm:col-span-2`}>
                      Phone / WhatsApp Number
                      <input
                        type="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        placeholder="+91 00000 00000"
                        required
                        className={inputClass}
                      />
                    </label>
                  </div>

                  <fieldset className="mt-5">
                    <legend className="text-[14px] font-medium text-[#313131]">Is it for a date? (Optional)</legend>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {occasions.map((occasion) => {
                        const selected = neededBy?.date === occasion.date;
                        return (
                          <button
                            key={occasion.date}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => setNeededBy(selected ? null : { label: occasion.name, date: occasion.date })}
                            className={`min-h-[44px] rounded-full border px-4 text-[14px] transition-colors ${
                              selected ? "border-[#1f1f1f] bg-[#1f1f1f] text-white" : "border-black/20 bg-white text-[#313131] hover:border-black/50"
                            }`}
                          >
                            {occasion.name}
                          </button>
                        );
                      })}
                      <input
                        type="date"
                        aria-label="Another date"
                        min={now === null ? undefined : todayInIndia(now)}
                        value={neededBy?.date ?? ""}
                        onChange={(event) =>
                          setNeededBy(event.target.value ? { label: "chosen date", date: event.target.value } : null)
                        }
                        className="min-h-[44px] rounded-full border border-black/20 bg-white px-4 text-[16px] text-[#313131]"
                      />
                    </div>
                    {neededBy && deadline && now !== null && (
                      <p role="status" className="mt-2.5 text-[14px] leading-relaxed text-[#595959]">
                        {tooTight ? (
                          <>
                            That&apos;s sooner than our usual two weeks.{" "}
                            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-[#1f1f1f] underline underline-offset-2">
                              <WhatsAppIcon className="mr-1 inline-block h-4 w-4 align-[-3px]" />
                              Ask us on WhatsApp
                            </a>{" "}
                            before you pay.
                          </>
                        ) : (
                          `Order by ${formatDay(deadline.orderBy)} to have it in India by ${formatDay(neededBy.date)}. We'll confirm the date after seeing your photo.`
                        )}
                      </p>
                    )}
                  </fieldset>

                  <label className={`mt-5 ${labelClass}`}>
                    Notes (Optional)
                    <textarea
                      value={notes}
                      onChange={(event) => setNotes(event.target.value)}
                      rows={2}
                      placeholder="Pose, background or framing: anything our artists should know."
                      className={`${inputClass} py-3`}
                    />
                  </label>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-6 border-t border-black/10 pt-5">
          {estimate ? (
            <dl>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-[15px] text-[#595959]">Estimated price</dt>
                <dd className="text-[17px] text-[#1f1f1f]">
                  {discount && (
                    <s className="mr-2 text-[15px] text-[#6b655c]">
                      <span className="sr-only">Was </span>
                      {rupees(estimate.fullPrice)}
                    </s>
                  )}
                  <Price value={estimate.estimatedPrice} />
                </dd>
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-4">
                <dt className="text-[16px] font-semibold text-[#1f1f1f]">You pay today (10%)</dt>
                <dd className="font-display text-[30px] leading-tight text-[#1f1f1f]">
                  <Price value={estimate.depositAmount} />
                </dd>
              </div>
              <div className="mt-1 flex items-baseline justify-between gap-4 text-[14px] text-[#595959]">
                <dt>Balance, after we confirm your final price</dt>
                <dd>
                  <Price value={estimate.estimatedPrice - estimate.depositAmount} />
                </dd>
              </div>
            </dl>
          ) : (
            <p className="text-[15px] text-[#595959]">Enter a size to see your price.</p>
          )}

          {discount ? (
            <p role="status" className="mt-3 flex min-h-[44px] items-center gap-2 text-[14px] text-[#126849]">
              <Check className="h-4 w-4 shrink-0" strokeWidth={2.5} />
              <span>
                {discount.code} applied, {discount.percent}% off
              </span>
              <button
                type="button"
                onClick={() => applyCode("")}
                className="ml-auto min-h-[44px] px-1 text-[#595959] underline underline-offset-2"
              >
                Remove
              </button>
            </p>
          ) : codeInput === null ? (
            <button
              type="button"
              onClick={() => setCodeInput("")}
              className="mt-1 min-h-[44px] text-[14px] text-[#595959] underline underline-offset-4 hover:text-black"
            >
              Have a discount code?
            </button>
          ) : (
            <div className="mt-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  autoFocus
                  autoCapitalize="characters"
                  autoComplete="off"
                  aria-label="Discount code"
                  aria-invalid={codeError ? true : undefined}
                  value={codeInput}
                  onChange={(event) => {
                    setCodeInput(event.target.value);
                    setCodeError(null);
                  }}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter") return;
                    // Enter applies the code instead of submitting the step.
                    event.preventDefault();
                    submitCode();
                  }}
                  placeholder="Discount code"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={submitCode}
                  className="app-press min-h-[50px] shrink-0 rounded-[12px] border border-black/25 px-5 text-[15px] font-medium text-[#1f1f1f] hover:border-black/60"
                >
                  Apply
                </button>
              </div>
              {codeError && (
                <p role="alert" className="mt-2 text-[14px] text-red-700">
                  {codeError}
                </p>
              )}
            </div>
          )}

          {error && (
            <p role="alert" className="mt-4 rounded-[10px] bg-red-50 px-4 py-3 text-[14px] text-red-800">
              {error}
            </p>
          )}

          <div className="mt-4 flex gap-3">
            {step > 1 && (
              <button
                type="button"
                onClick={() => goTo((step - 1) as Step)}
                aria-label="Back"
                className="app-press flex min-h-[54px] w-[54px] shrink-0 items-center justify-center rounded-[12px] border border-black/20 text-[#1f1f1f] hover:border-black/50"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            )}
            <button
              type="submit"
              disabled={stage !== "idle"}
              className="app-press inline-flex min-h-[54px] flex-1 items-center justify-center gap-2 rounded-[12px] bg-[#1a1a1a] px-4 text-[16px] font-medium text-white transition-colors hover:bg-black disabled:cursor-not-allowed disabled:opacity-60"
            >
              {stage === "submitting" ? (
                "Preparing Payment..."
              ) : stage === "paying" ? (
                "Complete Payment in Razorpay"
              ) : stage === "verifying" ? (
                "Verifying Payment..."
              ) : step === 3 ? (
                <>
                  <Lock className="h-4 w-4" />
                  {estimate ? `Pay ${rupees(estimate.depositAmount)} & Confirm My Portrait` : "Pay & Confirm My Portrait"}
                </>
              ) : (
                <>
                  {step === 1 ? "Next: your photo" : "Next: your details"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
          <p className="mt-3 text-[14px] leading-relaxed text-[#595959]">
            Full deposit refund if you don&apos;t go ahead after seeing the concept. The balance is
            invoiced only once we&apos;ve confirmed your final price.
          </p>
        </div>
      </form>
    </div>
  );
};

export default CustomPortraitForm;
