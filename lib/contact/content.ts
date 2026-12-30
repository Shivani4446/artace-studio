// Contact details, topics and answers for /contact-us.
// Facts follow lib/llm-info/content.ts, /return-policy and /cancellation-policy.

import type { FAQItem } from "@/components/seo/FAQSection";

export const EMAIL = "info@artacestudio.com";
export const PHONES = [
  { label: "+91 96576 09102", href: "tel:+919657609102" },
  { label: "+91 70576 13224", href: "tel:+917057613224" },
];
export const CALL_BOOKING_URL = "https://cal.com/artace-studio";

/** Studio hours, in India time (24-hour clock). */
export const OPEN_HOUR = 9;
export const CLOSE_HOUR = 21;

export type TopicId = "choose" | "order" | "damage" | "custom" | "business" | "artist" | "other";

export type Topic = {
  id: TopicId;
  label: string;
  /** Often solves it without a message. */
  answer?: string;
  links?: { label: string; href: string }[];
  /** What to write so the first reply can be a useful one. */
  hint: string;
  asksOrderNumber?: boolean;
  asksCompany?: boolean;
};

export const TOPICS: Topic[] = [
  {
    id: "choose",
    label: "Choosing a painting",
    answer: "A photo of your wall helps us most, and WhatsApp is the easiest way to send one. You can also browse by room.",
    links: [{ label: "Paintings by room", href: "/rooms" }],
    hint: "The room, the wall size, your budget and any painting you already like",
  },
  {
    id: "order",
    label: "An order I've placed",
    answer: "Sign in to see where your order is. Delivery in India is free and usually takes 5-7 days.",
    links: [{ label: "Track your order", href: "/dashboard/orders" }],
    hint: "What you'd like to know or change",
    asksOrderNumber: true,
  },
  {
    id: "damage",
    label: "A damaged or wrong item",
    answer: `Please email photos to ${EMAIL} within 24 hours of delivery. This form can't carry photos.`,
    links: [
      { label: "Email photos", href: `mailto:${EMAIL}?subject=${encodeURIComponent("Damaged or wrong item, order number: ")}` },
      { label: "Return policy", href: "/return-policy" },
    ],
    hint: "What arrived, what's wrong with it and the delivery date",
    asksOrderNumber: true,
  },
  {
    id: "custom",
    label: "A custom painting or portrait",
    answer: "Our order pages let you add photos, size and colours, so you get a more exact quote.",
    links: [
      { label: "Custom painting", href: "/custom-order" },
      { label: "Portrait from a photo", href: "/custom-portraits" },
    ],
    hint: "Your idea, the size and when you need it",
  },
  {
    id: "business",
    label: "Business, trade or rentals",
    answer: "We supply offices, hotels, designers and resellers, with GST invoices.",
    links: [
      { label: "Bulk orders", href: "/corporate-bulk-orders" },
      { label: "Trade program", href: "/trade" },
      { label: "Rentals", href: "/rentals" },
    ],
    hint: "The kind of space, how many pieces, the city and your timeline",
    asksCompany: true,
  },
  {
    id: "artist",
    label: "Selling my art",
    answer: "Artists keep 70% of every sale and all of their copyright. You can apply online.",
    links: [{ label: "How selling works", href: "/sell-paintings" }],
    hint: "Your medium, your city and a link to your work",
  },
  { id: "other", label: "Something else", hint: "How can we help?" },
];

/** Time limits that catch people out, from the return and cancellation policies. */
export const DEADLINES = [
  {
    time: "24 hours",
    from: "from delivery",
    title: "It arrived damaged, or it's the wrong item",
    text: "Email us photos of the painting and the packaging, with your order number.",
    link: { label: "Email photos", href: `mailto:${EMAIL}?subject=${encodeURIComponent("Damaged or wrong item, order number: ")}` },
  },
  {
    time: "24 hours",
    from: "from ordering",
    title: "You want to cancel for a full refund",
    text: "After that you get 90% back, until you approve the first concept or sketch.",
    link: { label: "Cancellation policy", href: "/cancellation-policy" },
  },
  {
    time: "15 days",
    from: "from delivery",
    title: "You want to return a painting",
    text: "For default-size, unframed paintings delivered in India, unused and in their original packaging. Ask us for approval before you send it.",
    link: { label: "Return policy", href: "/return-policy" },
  },
];

export const FAQS: FAQItem[] = [
  {
    question: "What is the fastest way to reach Artace Studio?",
    answer: "WhatsApp or call +91 96576 09102 between 9 AM and 9 PM India time. If you use the form or email, we reply within 1-2 business days.",
  },
  {
    question: "Can I visit the studio?",
    answer: "Yes. Our studio is in Pune, Maharashtra. Call or WhatsApp us first so we can agree a time.",
  },
  {
    question: "Which languages can I write or speak in?",
    answer: "English, Hindi or Marathi.",
  },
  {
    question: "Can you help me choose from outside India?",
    answer: "Yes. We ship to the USA, UK, Europe, Canada, Australia, New Zealand, UAE and Sri Lanka. Tell us your city and we'll check the shipping cost for the painting you like. Customs duties are paid by you.",
  },
  {
    question: "Can I get a painting in a different size?",
    answer: "Yes. Send us the painting's name or link and the size of your wall, and we'll quote for the size you need.",
  },
];
