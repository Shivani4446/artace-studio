"use client";

import { useEffect, useId, useState, type FormEvent } from "react";

export const SELECT_PIECE_EVENT = "atelier:select-piece";

type PieceOption = { id: number; slug: string; title: string; available: boolean };

type Props = { pieces: PieceOption[] };

type Status = "idle" | "submitting" | "success" | "error";

const GENERAL = "collection";
const COMMISSION = "commission";

/**
 * The Atelier's main conversion path: a private viewing request (or a
 * commission enquiry). Posts to the existing /api/atelier-enquiries route,
 * which stores the request and emails the studio.
 */
export default function PrivateViewingForm({ pieces }: Props) {
  const uid = useId();
  const [interest, setInterest] = useState<string>(
    pieces.find((piece) => piece.available) ? String(pieces.find((piece) => piece.available)!.id) : GENERAL
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  // "Enquire" on a plate preselects that piece here.
  useEffect(() => {
    const onSelect = (event: Event) => {
      const id = (event as CustomEvent<number>).detail;
      if (pieces.some((piece) => piece.id === id)) setInterest(String(id));
    };
    window.addEventListener(SELECT_PIECE_EVENT, onSelect);
    return () => window.removeEventListener(SELECT_PIECE_EVENT, onSelect);
  }, [pieces]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setStatus("submitting");
    setError("");

    const piece = pieces.find((item) => String(item.id) === interest);
    const body = piece
      ? {
          productId: String(piece.id),
          productName: piece.title,
          productSlug: piece.slug,
          intent: piece.available ? "private_viewing" : "commission",
        }
      : interest === COMMISSION
        ? { productId: COMMISSION, productName: "Atelier commission", productSlug: "", intent: "commission" }
        : { productId: GENERAL, productName: "The Atelier collection", productSlug: "", intent: "private_viewing" };

    try {
      const response = await fetch("/api/atelier-enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, name, email, phone, message }),
      });
      const payload = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(payload.error || "Your request could not be sent. Please try again.");
        setStatus("error");
        return;
      }
      setStatus("success");
    } catch {
      setError("Your request could not be sent. Please check your connection and try again.");
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div className="border border-[#c9a961]/30 px-8 py-14 text-center" role="status">
        <p className="text-[12px] uppercase tracking-[0.32em] text-[#c9a961]">Request received</p>
        <p className="mx-auto mt-5 max-w-[440px] font-display text-[28px] leading-[1.25] text-[#f4efe6]">
          Thank you, {name.split(" ")[0] || "and welcome"}.
        </p>
        <p className="mx-auto mt-4 max-w-[440px] text-[15px] leading-7 text-[#f4efe6]/65">
          A member of the studio will be in touch personally to arrange your viewing.
        </p>
      </div>
    );
  }

  const field =
    "w-full border-0 border-b border-[#f4efe6]/20 bg-transparent px-0 py-3 text-[16px] text-[#f4efe6] placeholder:text-[#f4efe6]/30 transition-colors focus:border-[#c9a961] focus:outline-none focus:ring-0";
  const label = "block text-[11px] uppercase tracking-[0.28em] text-[#f4efe6]/50";

  return (
    <form onSubmit={submit} className="grid gap-8" noValidate={false}>
      <div>
        <label htmlFor={`${uid}-interest`} className={label}>
          I would like to view
        </label>
        <select
          id={`${uid}-interest`}
          value={interest}
          onChange={(event) => setInterest(event.target.value)}
          className={`${field} cursor-pointer appearance-none`}
        >
          {pieces.map((piece) => (
            <option key={piece.id} value={piece.id} className="bg-[#14120f]">
              {piece.title}
              {piece.available ? "" : " (acquired)"}
            </option>
          ))}
          <option value={GENERAL} className="bg-[#14120f]">
            The collection, with no particular piece in mind
          </option>
          <option value={COMMISSION} className="bg-[#14120f]">
            A commissioned original
          </option>
        </select>
      </div>

      <div className="grid gap-8 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-name`} className={label}>
            Name
          </label>
          <input
            id={`${uid}-name`}
            required
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={field}
          />
        </div>
        <div>
          <label htmlFor={`${uid}-email`} className={label}>
            Email
          </label>
          <input
            id={`${uid}-email`}
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={field}
          />
        </div>
      </div>

      <div>
        <label htmlFor={`${uid}-phone`} className={label}>
          Phone or WhatsApp <span className="normal-case tracking-normal text-[#f4efe6]/35">(optional)</span>
        </label>
        <input
          id={`${uid}-phone`}
          type="tel"
          autoComplete="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          className={field}
        />
      </div>

      <div>
        <label htmlFor={`${uid}-message`} className={label}>
          Anything we should know <span className="normal-case tracking-normal text-[#f4efe6]/35">(optional)</span>
        </label>
        <textarea
          id={`${uid}-message`}
          rows={3}
          placeholder="The room it will live in, a preferred time to talk, questions about the work…"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          className={`${field} resize-none`}
        />
      </div>

      {status === "error" && (
        <p role="alert" className="text-[14px] text-[#e8a598]">
          {error}
        </p>
      )}

      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="group relative inline-flex min-h-[52px] items-center justify-center overflow-hidden border border-[#c9a961] px-9 text-[12px] uppercase tracking-[0.3em] text-[#f4efe6] transition-colors duration-700 hover:text-[#0d0c0a] disabled:opacity-60"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 origin-left scale-x-0 bg-[#c9a961] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
          />
          <span className="relative">{status === "submitting" ? "Sending…" : "Request a private viewing"}</span>
        </button>
        <p className="text-[13px] text-[#f4efe6]/40">Answered personally by the studio. No obligation.</p>
      </div>
    </form>
  );
}
