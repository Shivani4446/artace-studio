import type { PortraitType } from "./pricing";

export type PortraitWork = {
  src: string;
  width: number;
  height: number;
  type: PortraitType;
  title: string;
  alt: string;
  /** Only when the painting carries the artist's signature. */
  artist?: string;
  /** CSS object-position that keeps the faces in frame when cropped. */
  focus: string;
};

const art = (name: string) => `/portrait-art/${name}.webp`;

/** Real finished commissions, in gallery order. */
export const PORTRAIT_WORKS: PortraitWork[] = [
  {
    src: art("couple-engagement"), width: 808, height: 1250, type: "couple", title: "Couple portrait", artist: "Vekkas M",
    alt: "Hand-painted portrait of a couple in matching blue outfits", focus: "50% 18%",
  },
  {
    src: art("single-gentleman"), width: 942, height: 1132, type: "single", title: "Single portrait",
    alt: "Hand-painted portrait of a man in glasses, suit and tie", focus: "50% 35%",
  },
  {
    src: art("family-of-four"), width: 1000, height: 645, type: "family", title: "Family portrait", artist: "Vekkas M",
    alt: "Hand-painted portrait of a family of four", focus: "38% 40%",
  },
  {
    src: art("baby-yellow"), width: 835, height: 1210, type: "baby", title: "Baby portrait", artist: "Vekkas M",
    alt: "Hand-painted portrait of a smiling baby in yellow", focus: "50% 25%",
  },
  {
    src: art("couple-blue-waistcoat"), width: 895, height: 1163, type: "couple", title: "Couple portrait",
    alt: "Hand-painted portrait of a smiling couple in green and blue", focus: "50% 25%",
  },
  {
    src: art("single-hand-lettered"), width: 1000, height: 879, type: "single", title: "Single portrait with lettering", artist: "Vekkas M",
    alt: "Hand-painted portrait of a laughing woman in a green and yellow saree, with hand-lettered verse", focus: "55% 40%",
  },
  {
    src: art("baby-bow-tie"), width: 785, height: 1132, type: "baby", title: "Child portrait", artist: "Vekkas M",
    alt: "Hand-painted portrait of a little boy in a bow tie and braces", focus: "50% 25%",
  },
  {
    src: art("couple-red-saree"), width: 838, height: 1174, type: "couple", title: "Classic couple portrait",
    alt: "Hand-painted portrait of a woman in a red saree standing beside a seated man", focus: "50% 22%",
  },
  {
    src: art("couple-map"), width: 840, height: 1099, type: "couple", title: "Couple portrait on a map background",
    alt: "Hand-painted portrait of a couple embracing, on a vintage map background", focus: "50% 22%",
  },
];

/** The work that stands in for each type until the visitor adds a photo. */
export const SAMPLE_BY_TYPE: Record<PortraitType, PortraitWork> = {
  single: PORTRAIT_WORKS[1],
  couple: PORTRAIT_WORKS[0],
  family: PORTRAIT_WORKS[2],
  baby: PORTRAIT_WORKS[3],
};
