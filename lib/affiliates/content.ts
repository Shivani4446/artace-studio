// Content for /affiliates. The rules here mirror the code: 10% of the order total
// (lib/api-route-handlers/checkout), a 60-day cookie where the last link wins
// (middleware.ts), and pending/approved/paid (app/admin/affiliates).

export const COMMISSION = 0.1;
export const COOKIE_DAYS = 60;
export const commissionOn = (price: number) => Math.round(price * COMMISSION);

export const HERO_SLUG = "rajasthani-camel-canvas-painting";

/** The three paintings that hang in the hero, all square so they fit the frame. */
export const HERO_SALES = [
  { slug: HERO_SLUG, name: "Rajasthani Camel", image: "/team/camel.webp", question: "Your living room! Where's that painting from?", thanks: "Just ordered it!", price: 9800 },
  { slug: "radha-krishna-canvas-painting-bansuri", name: "Krishna Playing Bansuri with Radha", image: "/exhibitions/radha-krishna.webp", question: "Mummy loves this one. Where did you get it?", thanks: "Bought it for her!", price: 7499 },
  { slug: "ganesha-canvas-painting-playing-mrudanga", name: "Ganesha Playing Mrudanga", image: "/exhibitions/ganesha-mrudanga.webp", question: "We need this for our new flat. Link please?", thanks: "Done, ordered!", price: 15000 },
];

/** Real products from cheapest to dearest. `price` is used only if the shop can't be reached. */
export const LADDER = [
  { slug: "retro-floral-mdf-tea-coasters-handmade-painted-drink-coasters", name: "Retro Floral coaster", image: "/affiliates/coaster.webp", ratio: 1, price: 599 },
  { slug: "musical-ganesha-canvas-painting", name: "Ganesha Playing Veena", image: "/affiliates/veena-ganesha.webp", ratio: 0.75, price: 5500 },
  { slug: HERO_SLUG, name: "Rajasthani Camel", image: "/team/camel.webp", ratio: 1, price: 9800 },
  { slug: "fish-madhubani-painting-traditional-indian-folk-art-artace-studio", name: "Madhubani Fish", image: "/team/fish.webp", ratio: 0.75, price: 12999 },
  { slug: "bengal-tiger-canvas-painting-india", name: "Bengal Tiger", image: "/affiliates/tiger.webp", ratio: 0.667, price: 38999 },
  { slug: "mahalakshmi-ambabai-painting-kolhapur", name: "Shri Mahalakshmi of Kolhapur", image: "/affiliates/mahalakshmi.webp", ratio: 0.833, price: 149051 },
];
export type LadderItem = (typeof LADDER)[number] & { from: boolean };

/** Ready-to-use wording. "[your link]" is left for the affiliate to replace. */
export const PLACES = [
  {
    id: "whatsapp", name: "WhatsApp",
    place: "Send it straight after the question, while they're still thinking about it. Link the exact painting, not our homepage.",
    words: "It's from Artace Studio in Pune, painted by hand. Here's the one I have: [your link]\n\nI get a small commission if you buy through it.",
  },
  {
    id: "instagram", name: "Instagram",
    place: "Put it in a link sticker on a Story of the painting on your wall. Links in captions can't be tapped, so keep one in your bio too.",
    words: "Ad | Everyone asks about this wall, so here it is. Hand-painted, by Artace Studio in Pune. The link in my bio goes straight to it, and I earn a commission if you buy.",
  },
  {
    id: "youtube", name: "YouTube",
    place: "Put it in the first two lines of the description, before the “more” fold. Pin it as the top comment as well.",
    words: "The painting behind me: [your link]\n(Affiliate link. I earn a commission if you buy, and you pay the same price.)",
  },
  {
    id: "blog", name: "Blog",
    place: "Link the painting's name the first time you mention it, and again under the photo. Old posts keep earning if people still read them.",
    words: "The painting above the sofa is a handmade canvas from Artace Studio: [your link]. This is an affiliate link, so I earn a commission if you buy through it.",
  },
] as const;

export const FAQS = [
  { question: "How much commission does the Artace Studio affiliate programme pay?", answer: "10% of what your buyer pays. If they use a discount code, you earn 10% of the lower amount. A ₹10,000 order pays you ₹1,000." },
  { question: "Does it cost anything to join?", answer: "No. It's free, and you don't need a minimum number of followers. You do need an Artace Studio account, which is also free." },
  { question: "Which orders count?", answer: "Anything bought through our online checkout, even if it isn't the painting you linked to. Custom portraits and custom orders don't count, because they're arranged separately." },
  { question: "How do I get paid?", answer: "By UPI, or by transfer to an Indian bank account. You add your details in your dashboard once you're approved. We email you when we pay, with the orders it covers." },
  { question: "Can I join from outside India?", answer: "You can apply from anywhere and send buyers from any country. We only pay by UPI or to an Indian bank account at the moment, so you'll need one of those." },
  { question: "Do my friends pay more if they use my link?", answer: "No. The price is the same with or without your link, and they can still use a discount code." },
  { question: "What if the buyer switches phones?", answer: "Your link is remembered in the browser they opened it in. If they click on their phone but order on a laptop, we can't connect the two, so ask them to open your link again before they pay." },
  { question: "I'm an interior designer. Is this the right programme?", answer: "If you buy art for your clients' homes, our trade programme suits you better: it takes 15% off your own orders. This one pays you when other people buy." },
];
