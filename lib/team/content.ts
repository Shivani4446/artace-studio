// Content for /team. Roles follow the previous team page and lib/llm-info/content.ts.
// Artworks are the ones credited to each person in the shop (/artists/<slug>).

export type PersonId = "sampadaa" | "sahil" | "shivani";

export type Person = {
  id: PersonId;
  name: string;
  first: string;
  role: string;
  /** The layer of a painting this person's work is compared to. */
  layer: string;
  linkedin: string;
  schemaBio: string;
};

export const PEOPLE: Person[] = [
  {
    id: "sampadaa", name: "Sampadaa Mahalley", first: "Sampadaa", role: "Founder and CEO", layer: "The drawing",
    linkedin: "https://www.linkedin.com/in/sampadaa-mahalley-6b6329244",
    schemaBio: "Sampadaa Mahalley founded Artace Studio in 2010 with her son Sahil. She sets the creative direction, brings artists in and looks after how customers are treated. She is also one of its artists.",
  },
  {
    id: "sahil", name: "Sahil Mahalley", first: "Sahil", role: "Co-founder", layer: "The colour",
    linkedin: "https://www.linkedin.com/in/sahil-mahalley",
    schemaBio: "Sahil Mahalley co-founded Artace Studio with his mother, Sampadaa. He shapes how people find, choose and order art. He is also one of its artists.",
  },
  {
    id: "shivani", name: "Shivani Sank", first: "Shivani", role: "Tech Head", layer: "The varnish",
    linkedin: "https://www.linkedin.com/in/shivani-sank-a6bb311a9/",
    schemaBio: "Shivani Sank leads technology at Artace Studio. She builds and looks after the systems behind browsing, search and checkout.",
  },
];

export const getPerson = (id: PersonId) => PEOPLE.find((person) => person.id === id)!;

export type Work = { image: string; width: number; height: number; name: string; href: string; alt: string };

export const SAMPADAA_WORKS: Work[] = [
  { image: "/team/fish.webp", width: 760, height: 1013, name: "Madhubani Fish", href: "/shop/fish-madhubani-painting-traditional-indian-folk-art-artace-studio", alt: "Madhubani painting of a fish inside a patterned arch" },
  { image: "/team/camel.webp", width: 760, height: 760, name: "Rajasthani Camel", href: "/shop/rajasthani-camel-canvas-painting", alt: "Painting of a decorated Rajasthani camel in bright colours" },
  { image: "/team/flower.webp", width: 702, height: 891, name: "Orange Abstract Flower", href: "/shop/orange-abstract-flower-canvas-painting-artace-studio", alt: "White line-drawn flower on an orange background" },
];

export const SAHIL_WORKS: Work[] = [
  { image: "/reviews/vakratund-ganesha.webp", width: 900, height: 896, name: "Vakratund Ganesha", href: "/shop/vakratund-ganesha-painting-for-living-room", alt: "Vakratund Ganesha painting in orange and red" },
  { image: "/team/banaras.webp", width: 1100, height: 734, name: "Banaras, evening ritual", href: "/shop/banaras-varanasi-ghat-evening-ritual-limited-edition-fine-art-photograph", alt: "Night photograph of crowds and boats at a Varanasi ghat" },
];

export const JOURNEY: { title: string; who: PersonId; text: string }[] = [
  { title: "An artist joins us", who: "sampadaa", text: "Sampadaa builds our partnerships with artists, so there's something worth finding in the first place." },
  { title: "You find a painting", who: "sahil", text: "Sahil shapes how you look around, compare pieces and settle on one that suits your wall." },
  { title: "You place the order", who: "shivani", text: "Shivani builds the checkout and keeps it steady, from your cart to your order confirmation." },
  { title: "You live with it", who: "sampadaa", text: "It comes back to Sampadaa. How each customer is treated is hers to look after, and that doesn't stop at delivery." },
];
