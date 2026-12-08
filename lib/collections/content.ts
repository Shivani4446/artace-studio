// lib/collections/content.ts
//
// Hand-written copy for collections that need more than the generic template
// in app/collections/[slug]/page.tsx: SEO title/description, the intro shown
// under the hero, FAQs, and related collections for the "being curated" state
// shown while a collection has no products yet.
//
// Each key must match a WooCommerce product category slug. The page itself
// only goes fully live once products are assigned to that category.

import type { FAQItem } from "@/components/seo/FAQSection";

export type CollectionContent = {
  /** Display name used until the WooCommerce category exists. */
  name: string;
  title: string;
  metaDescription: string;
  keywords: string[];
  intro: (productCount: number) => string;
  faqs: FAQItem[];
  /** Live collections to suggest while this one has no products yet. */
  related: string[];
};

const works = (count: number) => `${count} ${count === 1 ? "work" : "works"}`;

export const COLLECTION_CONTENT: Record<string, CollectionContent> = {
  "tanjore-paintings": {
    name: "Tanjore Art",
    title: "Tanjore Paintings Online | Handmade Thanjavur Art | Artace Studio",
    metaDescription:
      "Shop handmade Tanjore paintings online at Artace Studio. Thanjavur-style devotional art with rich colour and gold detailing, for pooja rooms, living rooms and gifting.",
    keywords: [
      "Tanjore paintings online",
      "Tanjore art",
      "Thanjavur painting",
      "handmade Tanjore painting",
      "Tanjore painting for pooja room",
      "South Indian traditional art",
      "Tanjore painting gift",
    ],
    intro: (count) =>
      `Explore ${works(count)} of handmade Tanjore art, the classical South Indian painting tradition from Thanjavur known for deep reds and greens, ornate gold detailing and devotional subjects. Each piece is made for a pooja room, a festive living-room wall or a gift that carries meaning. Every product page lists the exact materials, size and finish.`,
    faqs: [
      {
        question: "What is a Tanjore painting?",
        answer:
          "Tanjore (Thanjavur) painting is a classical South Indian art form that grew under the Maratha rulers of Thanjavur. It is recognised by rich, flat colours, ornate borders, gold detailing and devotional subjects such as Krishna, Ganesha, Lakshmi and Balaji.",
      },
      {
        question: "Are Artace Studio Tanjore paintings handmade?",
        answer:
          "Yes. Every Tanjore painting in this collection is made by hand, not printed. Each product page shows the exact artwork, materials, size and price before you order.",
      },
      {
        question: "Where should I place a Tanjore painting at home?",
        answer:
          "Tanjore paintings are traditionally placed in pooja rooms and prayer corners, and they also make a strong focal point in living rooms and entryways. Hang them at eye level, away from direct sunlight and damp walls, to protect the colours and gold detailing.",
      },
      {
        question: "Is a Tanjore painting a good gift?",
        answer:
          "Yes. Tanjore paintings are a popular choice for housewarmings, weddings, festivals such as Diwali, and corporate gifting, because they combine devotional meaning with heirloom-style craftsmanship.",
      },
      {
        question: "Can I commission a custom Tanjore painting?",
        answer:
          "Yes. If you want a particular deity, size or colour palette, Artace Studio can guide a custom Tanjore-style commission around your wall, pooja room or gifting need.",
      },
    ],
    related: ["religious-paintings", "ganapati-paintings", "radha-krishna-paintings"],
  },

  "modern-contemporary-paintings": {
    name: "Modern & Contemporary",
    title: "Modern & Contemporary Paintings Online in India | Handmade Canvas Art | Artace Studio",
    metaDescription:
      "Shop modern and contemporary paintings online in India. Handmade canvas art with bold colour, texture and fresh takes on Indian themes, for homes, offices and statement walls.",
    keywords: [
      "modern paintings online",
      "contemporary paintings India",
      "modern art for living room",
      "contemporary Indian art",
      "modern canvas painting",
      "contemporary wall art",
      "handmade modern painting",
    ],
    intro: (count) =>
      `Explore ${works(count)} of modern and contemporary art: handmade canvases with bold colour, layered texture and fresh takes on Indian themes, from abstract florals to reimagined devotional subjects. Built for living rooms, workspaces and statement walls that need a current, design-led feel.`,
    faqs: [
      {
        question: "What is the difference between modern and contemporary art?",
        answer:
          "Modern art usually refers to work rooted in the late 19th to mid 20th century movements that broke from realism, such as abstraction and expressionism. Contemporary art is art being made today. This collection brings together handmade pieces in both spirits: bold, design-led and made now.",
      },
      {
        question: "Are these modern paintings handmade?",
        answer:
          "Yes. Every piece is painted by hand on canvas, not printed, so you get real texture and visible brushwork. Each product page shows the exact artwork, size, medium and price.",
      },
      {
        question: "Which rooms suit modern and contemporary paintings?",
        answer:
          "They work especially well in living rooms, home offices, workspaces, hotel and restaurant interiors, and any room with clean, current furniture. A single large canvas makes a strong focal wall; two or three smaller works suit a gallery arrangement.",
      },
      {
        question: "Can I get a modern painting in a custom size or palette?",
        answer:
          "Yes. If a piece is right but the size or colours need to match your room, you can request a custom version through the custom-order flow, with guidance on scale and placement.",
      },
    ],
    related: ["abstract-paintings", "landscapes-cityscapes-paintings", "figurative-paintings"],
  },

  "monochrome-paintings": {
    name: "Monochrome",
    title: "Monochrome Paintings Online | Black & White Canvas Wall Art | Artace Studio",
    metaDescription:
      "Shop handmade monochrome paintings online at Artace Studio. Black-and-white and single-tone canvas art with strong contrast and texture, for modern homes and offices.",
    keywords: [
      "monochrome paintings",
      "black and white painting",
      "black and white wall art",
      "monochrome canvas art",
      "monochrome wall art India",
      "grey abstract painting",
      "handmade monochrome painting",
    ],
    intro: (count) =>
      `Explore ${works(count)} of monochrome art: handmade canvases in black, white and single-tone palettes, where contrast, line and texture do the work colour usually does. Monochrome pieces suit almost any interior and bring a calm, graphic focus to modern living rooms, bedrooms and offices.`,
    faqs: [
      {
        question: "What is a monochrome painting?",
        answer:
          "A monochrome painting uses a single colour, or shades of one colour, most often black, white and grey. With colour held back, the eye goes to form, line, contrast and surface texture.",
      },
      {
        question: "Are these monochrome paintings handmade?",
        answer:
          "Yes. Every piece is painted by hand on canvas, not printed. Each product page shows the exact artwork, size, medium and price before you order.",
      },
      {
        question: "Where does monochrome wall art work best?",
        answer:
          "Monochrome art fits almost any colour scheme, so it is an easy choice for living rooms, bedrooms, studies, offices and hallways. Against a light wall it reads crisp and graphic; against a dark or textured wall it feels moody and gallery-like.",
      },
      {
        question: "How do I style a black-and-white painting with coloured decor?",
        answer:
          "Let the painting anchor the wall and pick up one accent colour from the room in a cushion, rug or frame. A pair of monochrome pieces side by side also works well above a sofa or bed.",
      },
      {
        question: "Can I order a monochrome painting in a custom size?",
        answer:
          "Yes. If you like a monochrome piece but need a different size or orientation, you can request a custom version through the custom-order flow.",
      },
    ],
    related: ["abstract-paintings", "figurative-paintings", "landscapes-cityscapes-paintings"],
  },

  "minimal-aesthetic-paintings": {
    name: "Minimal Aesthetic",
    title: "Minimalist Paintings Online | Minimal Aesthetic Wall Art | Artace Studio",
    metaDescription:
      "Shop minimalist paintings online at Artace Studio. Handmade minimal aesthetic canvas art with soft palettes, clean lines and calm negative space for serene, modern rooms.",
    keywords: [
      "minimalist paintings",
      "minimal aesthetic painting",
      "minimalist wall art",
      "minimal canvas painting",
      "aesthetic wall art for bedroom",
      "neutral wall art",
      "handmade minimalist painting",
    ],
    intro: (count) =>
      `Explore ${works(count)} of minimal aesthetic art: handmade canvases with soft, neutral palettes, clean lines and generous negative space. These quiet, considered pieces bring calm to bedrooms, reading corners, workspaces and modern homes that prefer less, done well.`,
    faqs: [
      {
        question: "What makes a painting minimalist?",
        answer:
          "Minimalist paintings pare a composition back to a few essential shapes, lines or tones, often with plenty of empty space. The result feels calm and deliberate rather than busy.",
      },
      {
        question: "Are these minimal paintings handmade?",
        answer:
          "Yes. Every piece is painted by hand on canvas, not printed, so even simple compositions carry real texture. Each product page shows the exact artwork, size, medium and price.",
      },
      {
        question: "Which rooms suit minimal aesthetic wall art?",
        answer:
          "Minimal art is a natural fit for bedrooms, home offices, reading nooks, Japandi and Scandinavian-style interiors, and any room where you want the wall to feel calm. Larger minimal canvases also work well in open-plan living spaces.",
      },
      {
        question: "Should I choose one large minimal painting or several small ones?",
        answer:
          "One large piece keeps the look clean and is usually the most minimal option. If you prefer a set, keep the palette consistent across two or three pieces and leave even spacing between them.",
      },
      {
        question: "Can I request a custom minimalist painting?",
        answer:
          "Yes. You can request a custom size, orientation or palette to match your walls and furniture through the custom-order flow.",
      },
    ],
    related: ["abstract-paintings", "landscapes-cityscapes-paintings", "buddha-paintings"],
  },
};
