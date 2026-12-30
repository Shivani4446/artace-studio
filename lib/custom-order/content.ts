import type { FurnitureType } from "@/lib/rooms-content";

export type StyleId = "devotional" | "landscape" | "abstract" | "folk" | "wildlife" | "heritage" | "vastu" | "other";

export type PaintingStyle = {
  id: StyleId;
  name: string;
  /** Real painting from the shop, used as an example of the style. */
  image: string;
  alt: string;
  /** Width divided by height of the example. */
  ratio: number;
};

const art = (name: string) => `/custom-order/${name}.webp`;

export const STYLES: PaintingStyle[] = [
  { id: "devotional", name: "Devotional", image: art("devotional"), alt: "Painting of Ganesha with a Shivling", ratio: 1 },
  { id: "landscape", name: "Landscape", image: art("landscape"), alt: "Painting of a garden path with autumn trees and white flowers", ratio: 0.67 },
  { id: "abstract", name: "Abstract", image: art("abstract"), alt: "Abstract painting of a city skyline in yellow, red and green", ratio: 1 },
  { id: "folk", name: "Madhubani or folk", image: art("folk"), alt: "Madhubani painting of red lotuses", ratio: 0.64 },
  { id: "wildlife", name: "Animals", image: art("wildlife"), alt: "Painting of a tiger walking through dry grass", ratio: 0.67 },
  { id: "heritage", name: "Heritage and history", image: art("heritage"), alt: "Painting of Chhatrapati Shivaji Maharaj", ratio: 0.75 },
  { id: "vastu", name: "Vastu", image: art("vastu"), alt: "Colourful painting of a fish in green water", ratio: 1 },
];

export type RoomId = "living" | "bedroom" | "pooja" | "dining" | "entrance" | "office" | "other";

export type BriefRoom = { id: RoomId; name: string; furniture: FurnitureType; furnitureLabel: string; widthIn: number };

export const BRIEF_ROOMS: BriefRoom[] = [
  { id: "living", name: "Living room", furniture: "sofa", furnitureLabel: "sofa", widthIn: 84 },
  { id: "bedroom", name: "Bedroom", furniture: "bed", furnitureLabel: "bed", widthIn: 72 },
  { id: "pooja", name: "Pooja room", furniture: "mandir", furnitureLabel: "mandir", widthIn: 36 },
  { id: "dining", name: "Dining room", furniture: "dining", furnitureLabel: "dining table", widthIn: 72 },
  { id: "entrance", name: "Entrance", furniture: "console", furnitureLabel: "console", widthIn: 48 },
  { id: "office", name: "Office", furniture: "desk", furnitureLabel: "desk", widthIn: 60 },
  { id: "other", name: "Somewhere else", furniture: "bench", furnitureLabel: "bench", widthIn: 60 },
];

/** Long side first; the visitor turns it. */
export const BRIEF_SIZES: Array<[number, number]> = [
  [20, 16],
  [24, 18],
  [36, 24],
  [48, 36],
  [60, 40],
];

export const MIN_SIDE = 4;
export const MAX_SIDE = 120;

// Share of the furniture's width that looks balanced. Tall canvases carry more
// height, so they look right at a narrower width than wide ones.
const BALANCE = {
  wide: { target: 0.62, small: 0.35, quiet: 0.5, bold: 0.85 },
  tall: { target: 0.4, small: 0.22, quiet: 0.3, bold: 0.65 },
};

/** The ready size that looks most balanced above this furniture. */
export const suggestSize = (furnitureWidth: number, wide: boolean): { width: number; height: number } => {
  const target = furnitureWidth * (wide ? BALANCE.wide : BALANCE.tall).target;
  const [long, short] = BRIEF_SIZES.reduce((best, size) => {
    const side = (candidate: [number, number]) => (wide ? candidate[0] : candidate[1]);
    return Math.abs(side(size) - target) < Math.abs(side(best) - target) ? size : best;
  });
  return wide ? { width: long, height: short } : { width: short, height: long };
};

export const sizeVerdict = (width: number, height: number, furnitureWidth: number, furnitureLabel: string) => {
  const share = width / furnitureWidth;
  const balance = width >= height ? BALANCE.wide : BALANCE.tall;
  if (share < balance.small) return `Small for a wall above this ${furnitureLabel}. It may look lost on its own.`;
  if (share < balance.quiet) return `A quieter look above the ${furnitureLabel}. One size up would feel fuller.`;
  if (share <= balance.bold) return `A balanced size above the ${furnitureLabel}.`;
  return `A bold choice: large next to the ${furnitureLabel}.`;
};

export type Palette = { name: string; colors: string[] };

export const PALETTES: Palette[] = [
  { name: "Warm", colors: ["#a8321f", "#e0762f", "#f0b445"] },
  { name: "Cool", colors: ["#1d3f66", "#3f8391", "#9cc4b8"] },
  { name: "Earthy", colors: ["#5b3a26", "#a8744a", "#d9bd93"] },
  { name: "Pastel", colors: ["#e8b8b4", "#c5d5c0", "#bccbe0"] },
  { name: "Vibrant", colors: ["#d41f5c", "#1f8fd4", "#f5c518"] },
  { name: "Monochrome", colors: ["#1c1c1c", "#7d7d7d", "#e4e1dc"] },
];

export const FINISHES = ["Rolled canvas", "Stretched canvas", "Framed", "Not sure yet"] as const;
export type Finish = (typeof FINISHES)[number];

export const BUDGETS = [
  "Under ₹5,000",
  "₹5,000 - ₹10,000",
  "₹10,000 - ₹25,000",
  "₹25,000 - ₹50,000",
  "₹50,000 - ₹1,00,000",
  "Over ₹1,00,000",
];

export type Idea = {
  title: string;
  text: string;
  style: StyleId;
  room: RoomId;
  concept: string;
  link: { label: string; href: string };
};

export const IDEAS: Idea[] = [
  {
    title: "Your family deity",
    text: "A kuldevta or the exact form your family worships is hard to find ready-made. Send a photo of the murti or temple.",
    style: "devotional",
    room: "pooja",
    concept: "A painting of our family deity for the pooja room. I'll share a photo of the murti as a reference.",
    link: { label: "Radha Krishna paintings", href: "/collections/radha-krishna-paintings" },
  },
  {
    title: "A place that matters to you",
    text: "The ghat you visit every year, your hometown street, or the view from a grandparent's house.",
    style: "landscape",
    room: "living",
    concept: "A painting of a place that's special to us. The place is ",
    link: { label: "Landscape paintings", href: "/collections/landscapes-cityscapes-paintings" },
  },
  {
    title: "Art matched to your sofa",
    text: "Share a photo of the room, and your artist works with the colours that are already there.",
    style: "abstract",
    room: "living",
    concept: "An abstract painting that goes with the colours in our living room. I'll share a photo of the room.",
    link: { label: "Abstract paintings", href: "/collections/abstract-paintings" },
  },
  {
    title: "A Vastu painting in the right size",
    text: "You know the subject and the direction. We paint it to fit that wall.",
    style: "vastu",
    room: "entrance",
    concept: "A Vastu painting for our home. The wall faces ",
    link: { label: "Vastu paintings", href: "/collections/vastu-paintings" },
  },
  {
    title: "Madhubani and folk stories",
    text: "A wedding, a village scene or a family story, told in a traditional Indian style.",
    style: "folk",
    room: "dining",
    concept: "A folk-style painting that tells the story of ",
    link: { label: "Madhubani art", href: "/collections/madhubani-art" },
  },
  {
    title: "A figure from history",
    text: "For an office, a school or a study: a leader or moment that means something to you.",
    style: "heritage",
    room: "office",
    concept: "A painting of a historical figure for our office. The person is ",
    link: { label: "Art for offices", href: "/rooms/office" },
  },
];

/** Ready paintings shown as a price guide. Prices and sizes are read live from the shop. */
export const PRICE_GUIDE_SLUGS = [
  "ganesha-canvas-painting-india",
  "shiv-ganesh-canvas-painting-abhisheka",
  "beauty-of-landscape",
  "chhatrapati-shivaji-maharaj-painting-canvas-painting-24-x-36-in",
];
