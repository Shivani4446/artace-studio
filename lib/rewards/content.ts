// Copy and product picks for /rewards. The rules describe what the code does:
// lib/checkout/finalize-order.ts (earning), the checkout route (using) and
// clawbackPointsForOrder in ./ledger (refunds). Change them together.

import type { FAQItem } from "@/components/seo/FAQSection";
import { MIN_REDEMPTION_POINTS, POINTS_PER_RUPEE_SPENT, PROGRAM_NAME } from "./constants";

export const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

export const RUPEES_PER_POINT = Math.round(1 / POINTS_PER_RUPEE_SPENT);
/** What a customer pays in total before points can first be used. */
export const SPEND_TO_UNLOCK = MIN_REDEMPTION_POINTS * RUPEES_PER_POINT;

export type PassbookPainting = { slug: string; name: string; image: string | null; price: number };

export const PASSBOOK_SLUGS = [
  "blue-buddha-canvas-painting",
  "elephant-2-canvas-painitng",
  "rajasthani-camel-canvas-painting",
  "fish-madhubani-painting-traditional-indian-folk-art-artace-studio",
];

/** Listing titles are long; these fit a passbook line. */
export const SHORT_NAMES: Record<string, string> = {
  "blue-buddha-canvas-painting": "Blue Buddha",
  "elephant-2-canvas-painitng": "Elephant",
  "rajasthani-camel-canvas-painting": "Rajasthani Camel",
  "fish-madhubani-painting-traditional-indian-folk-art-artace-studio": "Madhubani Fish",
};

/** Used if the shop can't be reached, so the example always works. */
export const FALLBACK_ORDERS: PassbookPainting[] = [5500, 7500, 9800].map((price) => ({
  slug: String(price),
  name: `${rupees(price)} order`,
  image: null,
  price,
}));

export const UNLOCK_SLUGS = [
  "amazing-bird-canvas-painting",
  "sacred-temple-reflections-indian-temple-painting-on-canvas",
  "ganesha-canvas-painting-playing-mrudanga",
  "bengal-tiger-canvas-painting-india",
  "handmade-lord-ganesha-canvas-painting-modern-spiritual-wall-art",
  "nandi",
];

export const EARNS = [
  { title: "Paintings and prints from our shop", text: "Any artist, any size, including sale prices." },
  { title: "Samora bags, trays, coasters and name plates", text: "They add to the same points balance." },
  { title: "Orders placed without signing in", text: "The points go to the account for the email you used." },
];

export const LIMITS = [
  { title: "Custom portrait deposits", text: "They don't earn points, and points can't be used on them." },
  { title: "The part you didn't pay", text: "Points count on the final amount, after codes, gift cards and points." },
  { title: "Refunded or cancelled orders", text: "We take back the points you earned and return the points you used." },
];

export const FAQS: FAQItem[] = [
  {
    question: "When do my points appear?",
    answer: "As soon as your payment goes through. You can see every entry and your balance in your account, under Rewards.",
  },
  {
    question: "How many points do I need before I can use them?",
    answer: `${MIN_REDEMPTION_POINTS} points, which takes ${rupees(SPEND_TO_UNLOCK)} of orders. It can be one painting or several. Each order is rounded down to a whole point.`,
  },
  {
    question: "Do points expire?",
    answer: "No. They stay in your account until you use them.",
  },
  {
    question: "Do I have to use all my points at once?",
    answer: `No. Once you have ${MIN_REDEMPTION_POINTS}, use any number from ${MIN_REDEMPTION_POINTS} up to your balance or the value of the order. The rest stays in your account.`,
  },
  {
    question: `Do I need an account to join ${PROGRAM_NAME}?`,
    answer: "You can order without one. We set up an account with your email so your points have somewhere to go. You do need to sign in to use them.",
  },
  {
    question: "Can I use points with a discount code or a gift card?",
    answer: "Yes. Points, a discount code and a gift card can all go on the same order.",
  },
];
