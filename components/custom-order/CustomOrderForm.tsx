"use client";

import { useCallback, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, ImagePlus, Loader2, MessageCircle, RotateCw, X } from "lucide-react";
import { whatsappHref } from "@/components/rooms/filters";
import {
  BRIEF_ROOMS,
  BRIEF_SIZES,
  BUDGETS,
  FINISHES,
  MAX_SIDE,
  MIN_SIDE,
  PALETTES,
  STYLES,
} from "@/lib/custom-order/content";
import BriefPreview from "./BriefPreview";
import { MAX_REFERENCES, REFERENCE_ACCEPT, isValidSize, trackBrief, useBrief } from "./BriefProvider";

type Step = 1 | 2 | 3;
const STEPS: Array<{ step: Step; label: string }> = [
  { step: 1, label: "Your idea" },
  { step: 2, label: "Your wall" },
  { step: 3, label: "Your details" },
];

const inputClass =
  "min-h-[50px] w-full rounded-[12px] border border-black/20 bg-white px-4 text-[16px] text-[#1a1a1a] outline-none transition-colors placeholder:text-[#767068] focus:border-[#1a1a1a] focus:ring-2 focus:ring-[#1a1a1a]/15";
const labelClass = "flex flex-col gap-2 text-[14px] font-medium text-[#313131]";
const legendClass = "text-[15px] font-semibold text-[#1f1f1f]";
const chipClass = (selected: boolean) =>
  `app-press min-h-[44px] rounded-full border px-4 text-[14px] font-medium transition-colors ${
    selected ? "border-[#17324d] bg-[#17324d] text-white" : "border-black/20 bg-white text-[#313131] hover:border-black/50"
  }`;

// Stable, so it runs once when the confirmation appears and not on every render.
const centerInView = (element: HTMLElement | null) => element?.scrollIntoView({ block: "center" });

export default function CustomOrderForm() {
  const brief = useBrief();
  const { style, concept, room, size, wide, palette, finish, update, shownSize, references, referenceError, addReferences, removeReference } = brief;

  const [step, setStep] = useState<Step>(1);
  // Text the visitor is typing for a custom size, kept separate so half-typed numbers are allowed.
  const [custom, setCustom] = useState<{ width: string; height: string } | null>(null);
  const [contact, setContact] = useState({ name: "", email: "", phone: "", city: "" });
  const [budget, setBudget] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [neededBy, setNeededBy] = useState("");
  const [status, setStatus] = useState<"idle" | "sending">("idle");
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState<string | null>(null);
  const moveFocus = useRef(false);

  const styleName = STYLES.find((item) => item.id === style)?.name ?? (style === "other" ? "Something else" : "");
  const roomName = BRIEF_ROOMS.find((item) => item.id === room)?.name ?? "";
  // A size set elsewhere (an idea, a preset) replaces whatever was typed.
  const isCustom = custom !== null && size !== null;
  const sizeText = size ? `${size.width} x ${size.height} inches` : `Please suggest (about ${shownSize.width} x ${shownSize.height} inches)`;
  const uploading = references.some((item) => !item.url);

  // Runs as each step's heading mounts: after a step change, move focus there.
  const headingRef = useCallback((heading: HTMLHeadingElement | null) => {
    if (!heading || !moveFocus.current) return;
    moveFocus.current = false;
    heading.focus({ preventScroll: true });
    const { top } = heading.getBoundingClientRect();
    if (top < 120 || top > window.innerHeight * 0.6) heading.scrollIntoView({ block: "center" });
  }, []);

  const goTo = (next: Step, message = "") => {
    setError(message);
    if (next === step) return;
    moveFocus.current = true;
    setStep(next);
    trackBrief("step", { step: next });
  };

  const typeSize = (next: { width: string; height: string }) => {
    setCustom(next);
    update({ size: { width: Number(next.width), height: Number(next.height) } });
  };

  const rotate = () => {
    if (custom && size) typeSize({ width: custom.height, height: custom.width });
    else update({ wide: !wide, size: size && { width: size.height, height: size.width } });
  };

  const whatsappBrief = [
    "Hi Artace Studio, I'd like a custom painting.",
    concept.trim() && `Idea: ${concept.trim()}`,
    styleName && `Style: ${styleName}`,
    `Room: ${roomName}`,
    `Size: ${sizeText}`,
    palette && `Colours: ${palette}`,
    finish !== "Not sure yet" && `Finish: ${finish}`,
    budget && `Budget: ${budget}`,
    neededBy && `Needed by: ${neededBy}`,
  ]
    .filter(Boolean)
    .join("\n");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending") return;
    if (!concept.trim()) return goTo(1, "Tell us a little about the painting. One sentence is enough.");
    if (step === 1) return goTo(2);
    if (size && !isValidSize(size)) return goTo(2, `Enter a size between ${MIN_SIDE} and ${MAX_SIDE} inches on each side.`);
    if (step === 2) return goTo(3);
    if (!contact.name.trim() || !contact.email.trim() || !contact.phone.trim()) {
      return setError("Please fill in your name, email and phone number.");
    }
    if (uploading) return setError("Your images are still uploading. Give it a few seconds and try again.");

    setError("");
    setStatus("sending");
    try {
      const response = await fetch("/api/custom-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: contact.name,
          email: contact.email,
          phone: contact.phone,
          address: contact.city,
          concept,
          size: sizeText,
          colors: palette,
          referenceImages: references.flatMap((item) => (item.url ? [item.url] : [])).join(","),
          rooms: roomName,
          numberOfPaintings: quantity,
          budgetRange: budget,
          categories: styleName,
          additionalNotes: [`Finish: ${finish}`, neededBy && `Needed by: ${neededBy}`].filter(Boolean).join(". "),
        }),
      });
      const data = (await response.json().catch(() => null)) as { orderId?: string; error?: string } | null;
      if (!response.ok || !data?.orderId) throw new Error(data?.error || "We couldn't send your idea. Please try again.");
      trackBrief("submitted", { style: styleName, budget });
      setOrderId(data.orderId);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "We couldn't send your idea. Please try again.");
    } finally {
      setStatus("idle");
    }
  };

  if (orderId) {
    return (
      <div
        role="status"
        ref={centerInView}
        className="rounded-[24px] bg-[#17324d] p-7 text-white md:p-14"
      >
        <motion.span
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f0a04b] text-[#1d1408]"
        >
          <Check className="h-7 w-7" strokeWidth={2.5} aria-hidden="true" />
        </motion.span>
        <h3 className="mt-6 font-display text-[30px] leading-tight md:text-[40px]">We have your idea, {contact.name.trim()}</h3>
        <div className="mt-3 max-w-[560px] text-[16px] leading-[1.65] text-white/85">
          We&apos;ll reply within 24 hours on {contact.phone} or {contact.email} with questions and a quote. Your reference is{" "}
          <strong className="text-white">{orderId}</strong>.
        </div>
        <div className="mt-7 flex flex-wrap gap-3">
          <a
            href={whatsappHref(`Hi Artace Studio, I just sent a custom painting request (${orderId}).`)}
            target="_blank"
            rel="noopener noreferrer"
            className="app-press inline-flex min-h-[52px] items-center gap-2.5 rounded-[12px] bg-white px-6 text-[16px] font-semibold text-[#17324d]"
          >
            <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />
            Continue on WhatsApp
          </a>
          <Link href="/shop" className="inline-flex min-h-[52px] items-center px-2 text-[16px] font-medium underline underline-offset-4">
            Browse paintings meanwhile
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:gap-10">
      <div className="lg:sticky lg:top-36 lg:self-start">
        <BriefPreview />
      </div>

      <form onSubmit={handleSubmit} noValidate className="flex min-w-0 flex-col rounded-[24px] border border-black/10 bg-white p-5 md:p-8">
        <ol className="grid grid-cols-3 gap-2">
          {STEPS.map(({ step: number, label }) => (
            <li key={number}>
              <button
                type="button"
                aria-current={number === step ? "step" : undefined}
                onClick={() => goTo(number)}
                className={`flex min-h-[48px] w-full items-center gap-1.5 border-t-[3px] pt-2 text-left text-[14px] font-medium transition-colors ${
                  number === step ? "border-[#d9762b] text-[#1f1f1f]" : number < step ? "border-[#d9762b]/45 text-[#595959]" : "border-black/10 text-[#6b655c]"
                }`}
              >
                {label}
                {number < step && <Check className="h-4 w-4 text-[#a65414]" strokeWidth={2.5} aria-label="Done" />}
              </button>
            </li>
          ))}
        </ol>

        <div className="mt-6 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col gap-7"
            >
              {step === 1 && (
                <>
                  <div>
                    <h3 ref={headingRef} tabIndex={-1} className="font-display text-[24px] outline-none md:text-[28px]">
                      What should we paint?
                    </h3>
                    <textarea
                      aria-label="Describe your painting"
                      value={concept}
                      rows={4}
                      onChange={(event) => update({ concept: event.target.value })}
                      placeholder="For example: the Ganga ghat at sunrise, with a small boat for my parents in it. Calm, warm colours."
                      className={`mt-4 py-3 leading-[1.55] ${inputClass}`}
                    />
                  </div>
                  <fieldset className="min-w-0">
                    <legend className={legendClass}>Closest style</legend>
                    <div className="mt-3 grid grid-cols-3 items-start gap-2.5 sm:grid-cols-4">
                      {STYLES.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={style === item.id}
                          onClick={() => update(size ? { style: item.id } : { style: item.id, wide: item.ratio >= 1 })}
                          className="app-press text-left text-[13px] leading-tight text-[#313131]"
                        >
                          <span
                            className={`relative block aspect-square overflow-hidden rounded-[12px] ring-offset-2 transition-shadow ${
                              style === item.id ? "ring-2 ring-[#17324d]" : "ring-1 ring-black/10 hover:ring-black/40"
                            }`}
                          >
                            <Image src={item.image} alt="" fill sizes="(max-width: 640px) 28vw, 120px" className="object-cover" />
                          </span>
                          <span className="mt-1.5 block">{item.name}</span>
                        </button>
                      ))}
                      <button
                        type="button"
                        aria-pressed={style === "other"}
                        onClick={() => update({ style: "other" })}
                        className="app-press text-left text-[13px] leading-tight text-[#313131]"
                      >
                        <span
                          className={`flex aspect-square items-center justify-center rounded-[12px] bg-[#eef1f4] font-display text-[30px] text-[#17324d] ring-offset-2 ${
                            style === "other" ? "ring-2 ring-[#17324d]" : "ring-1 ring-black/10 hover:ring-black/40"
                          }`}
                          aria-hidden="true"
                        >
                          ?
                        </span>
                        <span className="mt-1.5 block">Something else</span>
                      </button>
                    </div>
                    <div className="mt-3 text-[14px] text-[#595959]">
                      Want faces painted from a photo?{" "}
                      <Link href="/custom-portraits" className="font-medium text-[#1f1f1f] underline underline-offset-2">
                        See portraits with instant prices
                      </Link>
                    </div>
                  </fieldset>
                  <div>
                    <span className={legendClass}>Reference images (optional)</span>
                    {references.length > 0 && (
                      <ul className="mt-3 grid grid-cols-4 gap-2.5">
                        {references.map((item) => (
                          <li key={item.id} className="relative aspect-square overflow-hidden rounded-[10px] bg-[#e7e3db]">
                            {/* HEIC can't be shown by most browsers; the file name stays readable underneath. */}
                            <span className="absolute inset-0 flex items-center justify-center break-all p-1 text-center text-[11px]">{item.name}</span>
                            {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
                            <img src={item.preview} alt="" className="absolute inset-0 h-full w-full object-cover" />
                            {!item.url && (
                              <span role="status" className="absolute inset-0 flex items-center justify-center bg-black/45 text-white">
                                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                                <span className="sr-only">Uploading {item.name}</span>
                              </span>
                            )}
                            <button
                              type="button"
                              aria-label={`Remove ${item.name}`}
                              onClick={() => removeReference(item.id)}
                              className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center"
                            >
                              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white shadow">
                                <X className="h-3.5 w-3.5" aria-hidden="true" />
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    {references.length < MAX_REFERENCES && (
                      <label
                        onDragOver={(event) => event.preventDefault()}
                        onDrop={(event) => {
                          event.preventDefault();
                          addReferences(Array.from(event.dataTransfer.files));
                        }}
                        className="mt-3 flex cursor-pointer items-center gap-4 rounded-[14px] border-2 border-dashed border-[#17324d]/35 bg-[#f3f6f8] px-5 py-4 transition-colors hover:border-[#17324d] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2"
                      >
                        <input
                          type="file"
                          multiple
                          accept={REFERENCE_ACCEPT}
                          className="sr-only"
                          onChange={(event) => {
                            addReferences(Array.from(event.target.files ?? []));
                            // Lets the same file be picked again after it was removed.
                            event.target.value = "";
                          }}
                        />
                        <ImagePlus className="h-7 w-7 shrink-0 text-[#17324d]" strokeWidth={1.5} aria-hidden="true" />
                        <span className="text-[14px] leading-snug text-[#595959]">
                          <span className="block text-[15px] font-semibold text-[#1f1f1f]">Add images</span>
                          Your room, a place, a colour or a painting you like. Up to {MAX_REFERENCES}.
                        </span>
                      </label>
                    )}
                    {referenceError && <p role="alert" className="mt-2 text-[14px] text-red-700">{referenceError}</p>}
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <fieldset>
                    <legend>
                      <h3 ref={headingRef} tabIndex={-1} className="font-display text-[24px] outline-none md:text-[28px]">
                        Where will it hang?
                      </h3>
                    </legend>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {BRIEF_ROOMS.map((item) => (
                        <button key={item.id} type="button" aria-pressed={room === item.id} onClick={() => update({ room: item.id })} className={chipClass(room === item.id)}>
                          {item.name}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset>
                    <legend className={legendClass}>Size in inches</legend>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        aria-pressed={!size}
                        onClick={() => {
                          setCustom(null);
                          update({ size: null });
                        }}
                        className={chipClass(!size)}
                      >
                        Suggest one for me
                      </button>
                      {BRIEF_SIZES.map(([long, short]) => {
                        const option = wide ? { width: long, height: short } : { width: short, height: long };
                        const selected = !isCustom && size?.width === option.width && size.height === option.height;
                        return (
                          <button
                            key={long}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => {
                              setCustom(null);
                              update({ size: option });
                            }}
                            className={chipClass(selected)}
                          >
                            {option.width} x {option.height}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        aria-pressed={isCustom}
                        onClick={() => typeSize({ width: String(shownSize.width), height: String(shownSize.height) })}
                        className={chipClass(isCustom)}
                      >
                        My own size
                      </button>
                    </div>
                    {isCustom && (
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        {(["width", "height"] as const).map((side) => (
                          <label key={side} className={labelClass}>
                            {side === "width" ? "Width (inches)" : "Height (inches)"}
                            <input
                              type="number"
                              inputMode="decimal"
                              min={MIN_SIDE}
                              max={MAX_SIDE}
                              value={custom[side]}
                              onChange={(event) => typeSize({ ...custom, [side]: event.target.value })}
                              className={inputClass}
                            />
                          </label>
                        ))}
                      </div>
                    )}
                    <button type="button" onClick={rotate} className="mt-1 inline-flex min-h-[44px] items-center gap-2 text-[14px] font-medium underline underline-offset-4">
                      <RotateCw className="h-4 w-4" aria-hidden="true" />
                      Make it {shownSize.width >= shownSize.height ? "tall" : "wide"}
                    </button>
                  </fieldset>
                  <fieldset>
                    <legend className={legendClass}>Colours (optional)</legend>
                    <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                      {PALETTES.map((item) => (
                        <button
                          key={item.name}
                          type="button"
                          aria-pressed={palette === item.name}
                          onClick={() => update({ palette: palette === item.name ? "" : item.name })}
                          className={`app-press flex min-h-[52px] items-center gap-2.5 rounded-[12px] border-2 px-2.5 text-[14px] font-medium transition-colors ${
                            palette === item.name ? "border-[#17324d] bg-[#f3f6f8]" : "border-black/10 hover:border-black/35"
                          }`}
                        >
                          <span className="flex shrink-0 overflow-hidden rounded-[6px]" aria-hidden="true">
                            {item.colors.map((color) => (
                              <span key={color} className="h-7 w-3.5" style={{ backgroundColor: color }} />
                            ))}
                          </span>
                          {item.name}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <fieldset>
                    <legend className={legendClass}>How should it arrive?</legend>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {FINISHES.map((item) => (
                        <button key={item} type="button" aria-pressed={finish === item} onClick={() => update({ finish: item })} className={chipClass(finish === item)}>
                          {item}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                </>
              )}

              {step === 3 && (
                <>
                  <div>
                    <h3 ref={headingRef} tabIndex={-1} className="font-display text-[24px] outline-none md:text-[28px]">
                      Where should we send your quote?
                    </h3>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      {(
                        [
                          { key: "name", label: "Full name", type: "text", autoComplete: "name", placeholder: "Enter your name" },
                          { key: "phone", label: "Phone or WhatsApp", type: "tel", autoComplete: "tel", placeholder: "+91 00000 00000" },
                          { key: "email", label: "Email", type: "email", autoComplete: "email", placeholder: "you@email.com" },
                          { key: "city", label: "City (optional)", type: "text", autoComplete: "address-level2", placeholder: "Where we'll deliver" },
                        ] as const
                      ).map((field) => (
                        <label key={field.key} className={labelClass}>
                          {field.label}
                          <input
                            type={field.type}
                            autoComplete={field.autoComplete}
                            placeholder={field.placeholder}
                            required={field.key !== "city"}
                            value={contact[field.key]}
                            onChange={(event) => setContact({ ...contact, [field.key]: event.target.value })}
                            className={inputClass}
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                  <fieldset>
                    <legend className={legendClass}>Budget (optional)</legend>
                    <div className="mt-1 text-[14px] text-[#595959]">It helps us suggest a size and level of detail that fits.</div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {BUDGETS.map((item) => (
                        <button key={item} type="button" aria-pressed={budget === item} onClick={() => setBudget(budget === item ? "" : item)} className={chipClass(budget === item)}>
                          {item}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className={labelClass}>
                      How many paintings?
                      <input type="number" min={1} max={100} value={quantity} onChange={(event) => setQuantity(event.target.value)} className={inputClass} />
                    </label>
                    <label className={labelClass}>
                      Needed by (optional)
                      <input type="date" value={neededBy} onChange={(event) => setNeededBy(event.target.value)} className={inputClass} />
                    </label>
                  </div>
                  <dl className="rounded-[14px] bg-[#f3f6f8] p-4 text-[14px] leading-[1.55] text-[#454545]">
                    {[
                      ["Idea", concept.trim() || "Not described yet"],
                      ["Painting", [styleName, size ? sizeText : `about ${shownSize.width} x ${shownSize.height} inches (suggested)`, palette && `${palette} colours`, finish !== "Not sure yet" && finish].filter(Boolean).join(", ")],
                      ["For", roomName],
                    ].map(([term, detail]) => (
                      <div key={term} className="flex gap-3 py-0.5">
                        <dt className="w-[64px] shrink-0 font-semibold text-[#1f1f1f]">{term}</dt>
                        <dd className="line-clamp-3 min-w-0 break-words">{detail}</dd>
                      </div>
                    ))}
                  </dl>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-7 border-t border-black/10 pt-5">
          {error && <p role="alert" className="mb-4 rounded-[10px] bg-red-50 px-4 py-3 text-[14px] text-red-800">{error}</p>}
          <div className="flex gap-3">
            {step > 1 && (
              <button
                type="button"
                aria-label="Back"
                onClick={() => goTo((step - 1) as Step)}
                className="app-press flex min-h-[54px] w-[54px] shrink-0 items-center justify-center rounded-[12px] border border-black/20 hover:border-black/50"
              >
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
            <button
              type="submit"
              disabled={status === "sending"}
              className="app-press inline-flex min-h-[54px] flex-1 items-center justify-center gap-2 rounded-[12px] bg-[#17324d] px-4 text-[16px] font-semibold text-white transition-colors hover:bg-[#0f2438] disabled:opacity-60"
            >
              {status === "sending" ? "Sending..." : step === 1 ? "Next: your wall" : step === 2 ? "Next: your details" : "Get my quote"}
              {status === "idle" && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
            </button>
          </div>
          <a
            href={whatsappHref(whatsappBrief)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackBrief("whatsapp", { place: "form", step })}
            className="mt-2 inline-flex min-h-[46px] items-center gap-2 text-[15px] font-medium underline underline-offset-4"
          >
            <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />
            Send this on WhatsApp instead
          </a>
          <div className="mt-1 text-[14px] leading-relaxed text-[#595959]">
            You pay nothing now. We use your details only as described in our{" "}
            <Link href="/privacy-policy" className="underline underline-offset-2">Privacy Policy</Link>.
          </div>
        </div>
      </form>
    </div>
  );
}
