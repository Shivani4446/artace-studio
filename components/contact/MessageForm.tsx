"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { whatsappHref } from "@/components/rooms/filters";
import WhatsAppIcon from "@/components/ui/WhatsAppIcon";
import { TOPICS, type TopicId } from "@/lib/contact/content";

const EMPTY = { name: "", email: "", phone: "", order: "", company: "", message: "" };
type Field = keyof typeof EMPTY;
type Errors = Partial<Record<Field | "consent", string>>;

const inputClass =
  "mt-1.5 block w-full rounded-[10px] border border-[#7d8f89] bg-white px-4 text-[16px] font-normal text-[#14211d] placeholder:text-[#65756f] focus:border-[#0d5a4a] focus:outline-2 focus:outline-offset-1 focus:outline-[#0d5a4a] aria-[invalid=true]:border-[#b3261e]";
const linkClass = "inline-flex min-h-[44px] items-center text-[15px] font-semibold underline underline-offset-4";

const track = (event: string, params: Record<string, string>) =>
  (window as Window & { gtag?: (...args: unknown[]) => void }).gtag?.("event", `contact_${event}`, params);

export default function MessageForm() {
  const [topicId, setTopicId] = useState<TopicId | null>(null);
  const [values, setValues] = useState(EMPTY);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [failure, setFailure] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const sentRef = useRef<HTMLHeadingElement>(null);

  // Other pages link here with the topic chosen, e.g. /contact-us?topic=order#message.
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("topic");
    const match = TOPICS.find((item) => item.id === wanted);
    if (match) setTopicId(match.id);
  }, []);
  useEffect(() => {
    if (status !== "sent") return;
    // The confirmation is shorter than the form, so bring it back into view.
    sentRef.current?.focus({ preventScroll: true });
    sentRef.current?.scrollIntoView({ block: "center" });
  }, [status]);

  const topic = TOPICS.find((item) => item.id === topicId);
  const set = (key: Field, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };
  const context = [
    topic && `Topic: ${topic.label}`,
    topic?.asksOrderNumber && values.order.trim() && `Order number: ${values.order.trim()}`,
  ].filter(Boolean);
  const whatsappText = ["Hi Artace Studio,", ...context, values.message.trim()].filter(Boolean).join("\n");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found: Errors = {};
    if (!values.name.trim()) found.name = "Enter your name";
    if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) found.email = "Enter an email address like you@email.com";
    if (!values.message.trim()) found.message = "Write a short message";
    if (!consent) found.consent = "Tick the box so we can use your details to reply";
    setErrors(found);
    const [first] = Object.keys(found);
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    setStatus("sending");
    setFailure("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          company: topic?.asksCompany ? values.company.trim() : "",
          message: [...context, values.message.trim()].join("\n"),
          consent,
        }),
      });
      if (!response.ok) throw new Error();
      track("message_sent", { topic: topicId ?? "none" });
      setStatus("sent");
    } catch {
      setStatus("idle");
      setFailure("Your message didn't go through. Please try again, or send it on WhatsApp below.");
    }
  };

  const field = (key: Exclude<Field, "message">, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div>
      <label htmlFor={`contact-${key}`} className="text-[15px] font-semibold">{label}</label>
      <input
        id={`contact-${key}`}
        name={key}
        value={values[key]}
        onChange={(event) => set(key, event.target.value)}
        aria-invalid={Boolean(errors[key])}
        aria-describedby={errors[key] ? `contact-${key}-error` : undefined}
        className={`${inputClass} h-[52px]`}
        {...props}
      />
      {errors[key] && <p id={`contact-${key}-error`} className="mt-1.5 text-[14px] text-[#b3261e]">{errors[key]}</p>}
    </div>
  );

  return (
    <section id="message" className="scroll-mt-[var(--app-header-h,95px)] md:scroll-mt-[var(--app-header-h,139px)] bg-[#0d5a4a] px-4 py-14 text-white sm:px-6 md:px-12 md:py-24">
      <div className="mx-auto grid max-w-[1200px] gap-8 lg:grid-cols-[0.8fr_1fr] lg:gap-20">
        <div className="lg:sticky lg:top-[calc(var(--app-header-h,0px)+40px)] lg:self-start">
          <h2 className="font-display text-[32px] leading-[1.1] md:text-[46px]">What is it about?</h2>
          <p className="mt-3 max-w-[420px] text-[16px] leading-[1.6] text-white/85 md:text-[17px]">
            Pick one and you may get your answer straight away. If not, write to us.
          </p>
          <fieldset className="mt-6 flex flex-wrap gap-2 lg:mt-8 lg:block" disabled={status === "sent"}>
            <legend className="sr-only">Topic</legend>
            {TOPICS.map(({ id, label }) => (
              <label
                key={id}
                className="group flex min-h-[46px] cursor-pointer items-center rounded-[10px] border border-white/40 px-4 text-[15px] transition-colors hover:border-white has-checked:border-white has-checked:bg-white has-checked:text-[#0d5a4a] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-white lg:min-h-[58px] lg:rounded-none lg:border-0 lg:border-b lg:border-white/25 lg:px-0 lg:text-[21px] lg:text-white/80 lg:hover:text-white lg:has-checked:bg-transparent lg:has-checked:text-white"
              >
                <input
                  type="radio"
                  name="topic"
                  value={id}
                  checked={topicId === id}
                  onChange={() => {
                    setTopicId(id);
                    track("topic", { topic: id });
                  }}
                  className="sr-only"
                />
                <span aria-hidden="true" className="hidden h-[3px] w-0 bg-[#ff7a4d] transition-[width,margin] duration-300 group-has-checked:mr-4 group-has-checked:w-8 lg:block" />
                {label}
              </label>
            ))}
          </fieldset>
        </div>

        <div className="rounded-[18px] bg-white p-5 text-[#14211d] sm:p-8 md:p-10">
          {status === "sent" ? (
            <div className="flex min-h-[420px] flex-col justify-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0d5a4a] text-white">
                <Check className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 ref={sentRef} tabIndex={-1} className="mt-6 font-display text-[30px] leading-[1.15] outline-none md:text-[38px]">
                Thank you, we have your message
              </h3>
              <p className="mt-3 text-[16px] leading-[1.65] text-[#4d5f59]">
                We&apos;ll reply to <span className="break-words font-semibold text-[#14211d]">{values.email.trim()}</span> within 1-2 business days. If it can&apos;t wait, message us on WhatsApp.
              </p>
              <a href={whatsappHref(whatsappText)} target="_blank" rel="noopener noreferrer" className={`${linkClass} mt-4 gap-2`}>
                <WhatsAppIcon className="h-5 w-5" />
                Continue on WhatsApp
              </a>
            </div>
          ) : (
            <form ref={formRef} onSubmit={submit} noValidate>
              <div aria-live="polite">
                {topic?.answer && (
                  <div key={topic.id} className="rooms-rise mb-8 border-b border-[#0d5a4a]/20 pb-5">
                    <p className="text-[17px] leading-[1.55] md:text-[18px]">{topic.answer}</p>
                    <div className="mt-1 flex flex-wrap gap-x-6 text-[#0d5a4a]">
                      {topic.links?.map(({ label, href }) =>
                        href.startsWith("mailto:") ? (
                          <a key={href} href={href} className={linkClass}>{label}</a>
                        ) : (
                          <Link key={href} href={href} className={linkClass}>{label}</Link>
                        )
                      )}
                    </div>
                  </div>
                )}
              </div>
              <h3 className="font-display text-[26px] leading-tight md:text-[30px]">Write to us</h3>
              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                {field("name", "Your name", { autoComplete: "name" })}
                {field("email", "Email", { type: "email", autoComplete: "email" })}
                {field("phone", "Phone (optional)", { type: "tel", autoComplete: "tel" })}
                {topic?.asksOrderNumber && field("order", "Order number (optional)")}
                {topic?.asksCompany && field("company", "Company (optional)", { autoComplete: "organization" })}
                <div className="sm:col-span-2">
                  <label htmlFor="contact-message" className="text-[15px] font-semibold">Message</label>
                  <p id="contact-message-hint" className="mt-0.5 text-[14px] leading-snug text-[#4d5f59]">
                    {topic ? topic.hint : "How can we help?"}
                  </p>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    value={values.message}
                    onChange={(event) => set("message", event.target.value)}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={`contact-message-hint${errors.message ? " contact-message-error" : ""}`}
                    className={`${inputClass} resize-y py-3 leading-[1.55]`}
                  />
                  {errors.message && <p id="contact-message-error" className="mt-1.5 text-[14px] text-[#b3261e]">{errors.message}</p>}
                </div>
              </div>

              <div className="mt-4 flex items-start gap-3 text-[15px] leading-[1.5]">
                <input
                  id="contact-consent"
                  name="consent"
                  type="checkbox"
                  checked={consent}
                  onChange={(event) => {
                    setConsent(event.target.checked);
                    setErrors((current) => ({ ...current, consent: undefined }));
                  }}
                  aria-invalid={Boolean(errors.consent)}
                  aria-describedby={errors.consent ? "contact-consent-error" : undefined}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-[#0d5a4a]"
                />
                <div>
                  <label htmlFor="contact-consent">I agree to the </label>
                  <Link href="/privacy-policy" target="_blank" className="font-medium underline underline-offset-2">Privacy Policy</Link>
                  {errors.consent && <p id="contact-consent-error" className="mt-1 text-[14px] text-[#b3261e]">{errors.consent}</p>}
                </div>
              </div>

              {failure && <p role="alert" className="mt-5 rounded-[10px] bg-[#fdecea] px-4 py-3 text-[15px] text-[#8c1d18]">{failure}</p>}

              <div className="mt-6 flex flex-col gap-x-6 gap-y-2 sm:flex-row sm:flex-wrap sm:items-center">
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="app-press inline-flex min-h-[54px] items-center justify-center gap-2.5 rounded-[12px] bg-[#c73a17] px-7 text-[16px] font-semibold text-white transition-colors hover:bg-[#a92f11] disabled:opacity-60"
                >
                  {status === "sending" ? "Sending..." : "Send message"}
                  {status === "idle" && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
                </button>
                <a
                  href={whatsappHref(whatsappText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track("whatsapp", { topic: topicId ?? "none" })}
                  className={`${linkClass} justify-center gap-2`}
                >
                  <WhatsAppIcon className="h-5 w-5" />
                  Send it on WhatsApp instead
                </a>
              </div>
              <p className="mt-4 text-[14px] text-[#4d5f59]">We reply to messages within 1-2 business days.</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
