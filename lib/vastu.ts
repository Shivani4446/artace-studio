// lib/vastu.ts
//
// Traditional Vastu associations used by the direction guide on room pages.
// Worded as custom and belief only. Never claim that art causes an outcome.

export type VastuDirection =
  | "north" | "northeast" | "east" | "southeast"
  | "south" | "southwest" | "west" | "northwest";

export type VastuGuide = {
  id: VastuDirection;
  label: string;
  short: string;
  element: string;
  subjects: string;
  text: string;
  link: { label: string; href: string };
};

/** Clockwise from north, matching the positions on the compass. */
export const VASTU_GUIDES: VastuGuide[] = [
  {
    id: "north", label: "North", short: "N", element: "Water, career",
    subjects: "Rivers, blue and green tones",
    text: "Associated with Kuber and with career. Water scenes and cool colours are the traditional choice.",
    link: { label: "See landscapes", href: "/collections/landscapes-cityscapes-paintings" },
  },
  {
    id: "northeast", label: "North-east", short: "NE", element: "Prayer, clarity",
    subjects: "Deities, Buddha, lotus",
    text: "Called Ishan kon and treated as the most sacred corner. Devotional art and calm Buddhas belong here.",
    link: { label: "See Buddha paintings", href: "/collections/buddha-paintings" },
  },
  {
    id: "east", label: "East", short: "E", element: "Sunrise, social life",
    subjects: "Sunrise, greenery, birds",
    text: "The direction of the rising sun. Fresh, bright nature scenes suit this wall.",
    link: { label: "See landscapes", href: "/collections/landscapes-cityscapes-paintings" },
  },
  {
    id: "southeast", label: "South-east", short: "SE", element: "Fire, energy",
    subjects: "Warm reds, oranges, florals",
    text: "The Agni corner. Warm colour and lively abstracts are a natural match.",
    link: { label: "See abstract paintings", href: "/collections/abstract-paintings" },
  },
  {
    id: "south", label: "South", short: "S", element: "Recognition",
    subjects: "Horses, strong figures, reds",
    text: "Linked with fame and success. Confident subjects and deeper colours are often placed here.",
    link: { label: "Browse all paintings", href: "/shop" },
  },
  {
    id: "southwest", label: "South-west", short: "SW", element: "Stability, relationships",
    subjects: "Couples, mountains, earth tones",
    text: "Associated with steadiness in relationships. Radha Krishna is a favourite for bedrooms on this side.",
    link: { label: "See Radha Krishna", href: "/collections/radha-krishna-paintings" },
  },
  {
    id: "west", label: "West", short: "W", element: "Creativity, children",
    subjects: "Folk art, gold and white tones",
    text: "Connected with creativity and children. Cheerful folk art works nicely.",
    link: { label: "See Madhubani art", href: "/collections/madhubani-art" },
  },
  {
    id: "northwest", label: "North-west", short: "NW", element: "Air, movement",
    subjects: "Birds, journeys, open skies",
    text: "The direction of Vayu, or air. Scenes with travel and movement fit the theme.",
    link: { label: "See landscapes", href: "/collections/landscapes-cityscapes-paintings" },
  },
];
