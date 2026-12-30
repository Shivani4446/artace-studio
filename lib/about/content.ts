// Content for /about-us. Facts follow lib/llm-info/content.ts and /team.
// Rajkot and the dates of the Trishakti exhibition are from the two press
// clippings shown on the page.

/** Real shop paintings with each photo's width / height, so they hang uncropped. */
export const WALL: { slug: string; name: string; ratio: number }[] = [
  { slug: "bengal-tiger-canvas-painting-india", name: "Bengal Tiger", ratio: 0.67 },
  { slug: "blue-buddha-canvas-painting", name: "Blue Buddha", ratio: 1 },
  { slug: "amazing-bird-canvas-painting", name: "Amazing Bird", ratio: 0.77 },
  { slug: "sacred-temple-reflections-indian-temple-painting-on-canvas", name: "Temple Reflections", ratio: 1 },
  { slug: "ganesha-canvas-painting-playing-mrudanga", name: "Ganesha with Mrudanga", ratio: 0.98 },
  { slug: "fish-madhubani-painting-traditional-indian-folk-art-artace-studio", name: "Madhubani Fish", ratio: 0.75 },
  { slug: "multi-color-buddha-canvas-painting", name: "Multi Color Buddha", ratio: 1.67 },
  { slug: "vitthal-canvas-painting-acrylic", name: "Vitthal", ratio: 0.77 },
  { slug: "rajasthani-camel-canvas-painting", name: "Rajasthani Camel", ratio: 1 },
  { slug: "radha-krishna-3-canvas-painting", name: "Radha Krishna", ratio: 0.98 },
];

export type ArtForm = { name: string; note: string; href: string; slug: string };

export const ART_FORMS: ArtForm[] = [
  { name: "Madhubani", note: "Folk painting from Bihar, all line and pattern", href: "/collections/madhubani-art", slug: "fish-madhubani-painting-traditional-indian-folk-art-artace-studio" },
  { name: "Warli", note: "Tribal figures from Maharashtra, painted here on a pot", href: "/warli-paintings", slug: "warli-art-painting" },
  { name: "Ganesha", note: "Often the first painting in a new home", href: "/collections/ganapati-paintings", slug: "ganesha-canvas-painting-playing-mrudanga" },
  { name: "Radha Krishna", note: "Devotion, music and a great deal of blue", href: "/collections/radha-krishna-paintings", slug: "radha-krishna-3-canvas-painting" },
  { name: "Buddha", note: "Quiet pieces for bedrooms and meditation rooms", href: "/collections/buddha-paintings", slug: "blue-buddha-canvas-painting" },
  { name: "Abstract", note: "Colour and texture for modern homes", href: "/collections/abstract-paintings", slug: "blue-orange-abstract-flower-canvas-painting-artace-studio" },
  { name: "Landscape", note: "Temples, gardens, ghats and hills", href: "/collections/landscapes-cityscapes-paintings", slug: "beauty-of-bamboo-canvas-painting" },
];

export const PROMISES = [
  { title: "A hand painted it", text: "Every original is made by hand and comes with a Certificate of Authenticity. We sell prints too, listed separately." },
  { title: "You know who painted it", text: "Each artwork is credited to its artist, who keeps full copyright." },
  { title: "You see it take shape", text: "Commission a painting and we share progress at every stage. You approve the concept before painting starts." },
];

// Published on the homepage (components/homepage/Testimonials.tsx).
export const REVIEWS = [
  { name: "Akshay Chaudhari", place: "Parbhani", text: "Purchased an ancient canvas painting of Madhavrao Peshwe Darbar and loved the details and accuracy of each character." },
  { name: "Anuj Kathed", place: "Mumbai", text: "Artace helped us choose the right piece and size for our living room. The final result changed the entire atmosphere of the space." },
];
