// Content for /reviews. Quotes are word for word: six from the homepage
// (components/homepage/Testimonials.tsx), two from product reviews in the store.
// Return rules follow /return-policy.

export type TopicId = "quality" | "handmade" | "packing" | "room" | "custom" | "price";

export type Topic = { id: TopicId; question: string; answer: string; link: { label: string; href: string } };

export const TOPICS: Topic[] = [
  { id: "quality", question: "Will it look good in person?", answer: "You can also ask us for extra photos of any painting before you order.", link: { label: "Ask for photos", href: "/contact-us" } },
  { id: "handmade", question: "Is it really handmade?", answer: "Every original comes with a Certificate of Authenticity. Prints are listed separately.", link: { label: "Who paints them", href: "/about-us" } },
  { id: "packing", question: "Will it arrive safely?", answer: "If it doesn't, email us photos within 24 hours of delivery and we'll sort it out.", link: { label: "What we do about damage", href: "#returns" } },
  { id: "room", question: "Will it suit my room?", answer: "Our room guides cover size, height and colour for each part of the house.", link: { label: "Find your room", href: "/rooms" } },
  { id: "custom", question: "Can you paint what I want?", answer: "Yes. You approve the concept before painting starts.", link: { label: "Start a custom painting", href: "/custom-order" } },
  { id: "price", question: "Is it worth the money?", answer: "Prices start at ₹1,000, and shipping within India is free.", link: { label: "See paintings and prices", href: "/shop" } },
];

export type Review = {
  id: string;
  name: string;
  place?: string;
  text: string;
  /** Exact phrases from `text` that speak to a topic. */
  marks: Partial<Record<TopicId, string[]>>;
  /** Set when the review was left on a painting's own page. */
  painting?: { slug: string; name: string };
};

export const GANESHA = { slug: "vakratund-ganesha-painting-for-living-room", name: "Vakratund Ganesha" };
export const SHANKAR_MAHARAJ = { slug: "shankar-maharaj-canvas-painting", name: "Shankar Maharaj" };

export const REVIEWS: Review[] = [
  {
    id: "neelam", name: "Neelam Desai", painting: GANESHA,
    text: "Best Ganesha painting I bought! The detail and strokes really are finest",
    marks: { quality: ["The detail and strokes really are finest"] },
  },
  {
    id: "anuj", name: "Anuj Kathed", place: "Mumbai",
    text: "Artace helped us choose the right piece and size for our living room. The final result changed the entire atmosphere of the space.",
    marks: { room: ["helped us choose the right piece and size", "changed the entire atmosphere of the space"] },
  },
  {
    id: "24bites", name: "24Bites", place: "Pune",
    text: "Purchased 2 canvas paintings of Radha Krishna and Mahadev. The quality they offer is so good and all the packaging is very neatly done with goodies also. Definitely suggesting if want canvas painting in Pune.",
    marks: { quality: ["The quality they offer is so good"], packing: ["all the packaging is very neatly done with goodies also"] },
  },
  {
    id: "shruti", name: "Shruti Prabhune", place: "Thane",
    text: "Excellent communication, secure packaging, and authentic handmade art. We are already planning our next purchase.",
    marks: { packing: ["secure packaging"], handmade: ["authentic handmade art"], price: ["We are already planning our next purchase"] },
  },
  {
    id: "akshay", name: "Akshay Chaudhari", place: "Parbhani",
    text: "Purchased an ancient canvas painting of Madhavrao Peshwe Darbar and loved the details and accuracy of each character.",
    marks: { quality: ["loved the details and accuracy of each character"] },
  },
  {
    id: "shreyas", name: "Shreyas Bangale", place: "Texas, USA",
    text: "Purchased 2 paintings one from the gallery and second I customized on my own preference. Thank You Artace Studio.",
    marks: { custom: ["second I customized on my own preference"] },
  },
  {
    id: "ritesh", name: "Ritesh Patil", painting: SHANKAR_MAHARAJ,
    text: "Purchased this great artwork from Artace Studio in Pune. Great work by the artist with such a affordable rates and such original artwork with canvas and acrylic colors.",
    marks: { price: ["such a affordable rates"], handmade: ["such original artwork with canvas and acrylic colors"] },
  },
  {
    id: "vaibhav", name: "Vaibhav Laturkar", place: "Pune",
    text: "Best Customizable painting store in Pune. I loved to purchase my own customized painting from Artace Studio.",
    marks: { custom: ["I loved to purchase my own customized painting"] },
  },
];

export const GOOGLE_READ_URL = "https://www.google.com/maps/search/?api=1&query=Artace+Studio";
export const GOOGLE_WRITE_URL = "https://g.page/r/CREUQjoV-JtBEBM/review";
export const TRUSTPILOT_URL = "https://www.trustpilot.com/review/artacestudio.com";

export const FAQS = [
  { question: "Where do these reviews come from?", answer: "Six are customer reviews we also show on our homepage, and two were left on the painting's own page in our shop. We picked them, and we haven't changed the wording. Our Google and Trustpilot profiles show reviews we didn't pick." },
  { question: "How can I be sure a painting is authentic?", answer: "Every original painting comes with a Certificate of Authenticity confirming it was made by hand. Prints are sold separately and are always labelled as prints." },
  { question: "Can I see more photos before I buy?", answer: "Yes. Send us the name of the painting through the contact page or WhatsApp and we'll share more photos and details." },
  { question: "What if the colours look different at home?", answer: "Screens show colour slightly differently, so a small shift is normal. If the painting is a standard size, unframed and delivered in India, you can ask to return it within 15 days of delivery." },
  { question: "Can I see the paintings in person?", answer: "Yes. Our studio is in Pune, Maharashtra. Call or WhatsApp +91 96576 09102 between 9 AM and 9 PM to plan a visit." },
  { question: "Do you deliver outside India?", answer: "Yes. Import duties and taxes are paid to the courier on delivery and aren't included in our prices. International orders can't be returned, so ask us for extra photos first." },
];

export type HeroSlide = {
  id: string;
  slug: string;
  painting: string;
  image: string;
  width: number;
  height: number;
  alt: string;
  before: string;
  /** Highlighted part of the quote. */
  mark: string;
  after: string;
  by: string;
  /** What the reviewer bought, when it isn't exactly the painting shown. */
  context?: string;
  wall: string;
};

/** Hero paintings. The first two were reviewed on their own pages; the others say what was bought. */
export const HERO_SLIDES: HeroSlide[] = [
  { id: "neelam", slug: GANESHA.slug, painting: GANESHA.name, image: "/reviews/vakratund-ganesha.webp", width: 900, height: 896, alt: "Vakratund Ganesha handmade canvas painting in orange and red", before: "Best Ganesha painting I bought! ", mark: "The detail and strokes really are finest", after: "", by: "Neelam Desai", wall: "#0d3b2e" },
  { id: "24bites", slug: "radha-krishna-3-canvas-painting", painting: "Radha Krishna", image: "/reviews/radha-krishna.webp", width: 640, height: 654, alt: "Radha Krishna canvas painting with Krishna playing the flute", before: "", mark: "The quality they offer is so good", after: " and all the packaging is very neatly done with goodies also", by: "24Bites, Pune", context: "Bought a Radha Krishna and a Mahadev painting", wall: "#8f3312" },
  { id: "ritesh", slug: SHANKAR_MAHARAJ.slug, painting: SHANKAR_MAHARAJ.name, image: "/reviews/shankar-maharaj.webp", width: 640, height: 973, alt: "Shankar Maharaj canvas painting", before: "Great work by the artist with ", mark: "such a affordable rates", after: "", by: "Ritesh Patil", wall: "#43265f" },
  { id: "anuj", slug: "sacred-temple-reflections-indian-temple-painting-on-canvas", painting: "Temple Reflections", image: "/reviews/temple-reflections.webp", width: 900, height: 899, alt: "Temple Reflections textured canvas painting of an Indian temple", before: "The final result ", mark: "changed the entire atmosphere of the space", after: "", by: "Anuj Kathed, Mumbai", context: "Bought a painting for the living room", wall: "#0f4a5c" },
];
