import { DENOMINATIONS } from "./constants";

export type GiftAmount = (typeof DENOMINATIONS)[number];

export type GiftDesignId = "ganesha" | "radha-krishna" | "buddha" | "sunset" | "sunflower";

/** Card faces. Each artwork is a real painting from the shop. */
export type GiftDesign = {
  id: GiftDesignId;
  name: string;
  image: string;
  alt: string;
  /** Panel colour, dark enough for cream text. */
  panel: string;
};

export const GIFT_DESIGNS: GiftDesign[] = [
  { id: "ganesha", name: "Ganesha", image: "/gift-cards/ganesha.webp", alt: "Painting of Ganesha in teal, green and gold", panel: "#12403c" },
  { id: "radha-krishna", name: "Radha Krishna", image: "/gift-cards/radha-krishna.webp", alt: "Painting of Radha and Krishna, face to face", panel: "#2c3560" },
  { id: "buddha", name: "Buddha", image: "/gift-cards/buddha.webp", alt: "Painting of a serene Buddha with a lotus", panel: "#4b3524" },
  { id: "sunset", name: "Sunset", image: "/gift-cards/sunset.webp", alt: "Painting of a boat at sunset in orange and pink", panel: "#7a2a35" },
  { id: "sunflower", name: "Sunflower", image: "/gift-cards/sunflower.webp", alt: "Painting of a sunflower in orange and red", panel: "#7d2716" },
];

export const getDesign = (id: GiftDesignId) => GIFT_DESIGNS.find((design) => design.id === id) ?? GIFT_DESIGNS[0];

export const MAX_NAME_LENGTH = 30;
export const MAX_MESSAGE_LENGTH = 110;

export const formatInr = (value: number) => `₹${value.toLocaleString("en-IN")}`;

export type GiftOccasion = {
  name: string;
  text: string;
  design: GiftDesignId;
  message: string;
};

export const GIFT_OCCASIONS: GiftOccasion[] = [
  {
    name: "Housewarming and griha pravesh",
    text: "They're still working out which wall gets what. Let them choose once the furniture is in.",
    design: "ganesha",
    message: "Congratulations on your new home! Pick something lovely for the walls.",
  },
  {
    name: "Weddings and anniversaries",
    text: "A first painting they choose together, instead of another dinner set.",
    design: "radha-krishna",
    message: "For the home you're building together. Choose one you both love.",
  },
  {
    name: "Diwali and festivals",
    text: "Lasts longer than a box of sweets, and nothing has to be couriered in the festive rush.",
    design: "ganesha",
    message: "Wishing you light, colour and good fortune this festive season.",
  },
  {
    name: "Birthdays",
    text: "For the friend with firm opinions about decor. They get exactly what they'd have picked.",
    design: "sunflower",
    message: "Happy birthday! Treat your walls to something you love.",
  },
  {
    name: "Rakhi, for siblings far away",
    text: "It reaches another city by email, so distance and courier dates don't matter.",
    design: "sunset",
    message: "Happy Raksha Bandhan! Pick something that makes you smile.",
  },
  {
    name: "Thank you and farewell gifts",
    text: "For a teacher, a colleague or a host. Warm and personal, without guessing their taste.",
    design: "buddha",
    message: "Thank you for everything. This one is for you to choose.",
  },
];

export type GiftPicks = {
  amount: GiftAmount;
  summary: string;
  productSlugs: string[];
};

/**
 * Examples of what each amount can buy. Prices are read live from the shop and
 * anything sold out or priced above the amount is dropped before rendering.
 */
export const GIFT_PICKS: GiftPicks[] = [
  {
    amount: 1000,
    summary: "A small, handy gift: cotton tote bags, coasters or a tabletop print on an easel.",
    productSlugs: [
      "table-top-paintings-complete-focus",
      "retro-floral-mdf-tea-coasters-handmade-painted-drink-coasters",
      "siblings-handmade-cotton-tote-bag",
      "aries-zodiac-mdf-tea-coasters-courage-edition",
    ],
  },
  {
    amount: 2500,
    summary: "Their first piece of wall art: a canvas print for a desk, shelf or small wall.",
    productSlugs: [
      "radha-krishna-5-canvas-painitng",
      "abstract-buddha-canvas-print",
      "great-buddha-canvas-print",
      "timeless-by-nature-handmade-cotton-tote-bag",
    ],
  },
  {
    amount: 5000,
    summary: "A proper choice of canvases, with Ganesha and Buddha among the favourites at this price.",
    productSlugs: [
      "lord-ganesha-6-canvas-painting",
      "meditating-buddha-canvas-painting",
      "buddha-with-lotus-canvas-painting",
      "baasuri-ganesha-canvas-print",
    ],
  },
  {
    amount: 10000,
    summary: "The widest choice: paintings with real presence, for a living room, bedroom or pooja room.",
    productSlugs: [
      "ganesha-canvas-painting-india",
      "radha-krishna-canvas-painting-bansuri",
      "vibrant-abstract-sunflower",
      "rajasthani-camel-canvas-painting",
    ],
  },
];
