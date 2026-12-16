export type CollectionTheme = {
  accent: string;
  accentSoft: string;
  accentStrong: string;
  panel: string;
  vector: [string, string, string];
};

export type CollectionLinkItem = {
  name: string;
  categorySlug: string;
};

const COLLECTION_LINK_ITEMS: CollectionLinkItem[] = [
  { name: "The Atelier", categorySlug: "atelier" },
  { name: "Ganapati Painting", categorySlug: "ganapati-paintings" },
  { name: "Radha Krishna", categorySlug: "radha-krishna-paintings" },
  { name: "Buddha Paintings", categorySlug: "buddha-paintings" },
  { name: "Abstract Paintings", categorySlug: "abstract-paintings" },
  {
    name: "Landscape & Cityscape",
    categorySlug: "landscapes-cityscapes-paintings",
  },
  { name: "Madhubani Art", categorySlug: "madhubani-art" },
  { name: "Tanjore Art", categorySlug: "tanjore-paintings" },
  { name: "Modern & Contemporary", categorySlug: "modern-contemporary-paintings" },
  { name: "Monochrome", categorySlug: "monochrome-paintings" },
  { name: "Minimal Aesthetic", categorySlug: "minimal-aesthetic-paintings" },
  { name: "Warli Paintings", categorySlug: "warli-paintings" },
];

const COLLECTION_THEME_MAP: Record<string, CollectionTheme> = {
  "atelier": {
    accent: "#B8963E",
    accentSoft: "#F3E6B8",
    accentStrong: "#1A1712",
    panel: "#F7F1DF",
    vector: ["#B8963E", "#D4AF37", "#F3E6B8"],
  },
  "ganapati-paintings": {
    accent: "#8C4B2F",
    accentSoft: "#EAD4B4",
    accentStrong: "#4F2313",
    panel: "#F7EEDF",
    vector: ["#8C4B2F", "#E6B97E", "#F7EEDF"],
  },
  "radha-krishna-paintings": {
    accent: "#6F7D4F",
    accentSoft: "#DFE7C8",
    accentStrong: "#2D3A22",
    panel: "#F2F3E8",
    vector: ["#6F7D4F", "#C4D49B", "#EDF2DF"],
  },
  "buddha-paintings": {
    accent: "#76643D",
    accentSoft: "#E6D9B5",
    accentStrong: "#43351C",
    panel: "#F5F0E3",
    vector: ["#76643D", "#C5AF76", "#EEE5CF"],
  },
  "abstract-paintings": {
    accent: "#5A6C8A",
    accentSoft: "#D5DFEE",
    accentStrong: "#2A364A",
    panel: "#F0F3F8",
    vector: ["#5A6C8A", "#A8BCD4", "#E6EDF5"],
  },
  "figurative-paintings": {
    accent: "#6F5C75",
    accentSoft: "#DDD1E1",
    accentStrong: "#35253B",
    panel: "#F3EDF5",
    vector: ["#6F5C75", "#BCA6C4", "#ECE2F0"],
  },
  "landscapes-cityscapes-paintings": {
    accent: "#4C6A7F",
    accentSoft: "#D8E4EC",
    accentStrong: "#233949",
    panel: "#EEF4F7",
    vector: ["#4C6A7F", "#9EB7C7", "#EEF4F7"],
  },
  "madhubani-art": {
    accent: "#9F3F24",
    accentSoft: "#F0D4A7",
    accentStrong: "#4B1F17",
    panel: "#FBF0DF",
    vector: ["#9F3F24", "#2F6B52", "#F0D4A7"],
  },
  "tanjore-paintings": {
    accent: "#9A2E1F",
    accentSoft: "#F1D9A0",
    accentStrong: "#4A140D",
    panel: "#FBF1DE",
    vector: ["#9A2E1F", "#C9A227", "#F1D9A0"],
  },
  "modern-contemporary-paintings": {
    accent: "#2F6F6A",
    accentSoft: "#CFE5E2",
    accentStrong: "#163834",
    panel: "#EEF6F5",
    vector: ["#2F6F6A", "#E0A458", "#E3F0EE"],
  },
  "monochrome-paintings": {
    accent: "#3A3A3A",
    accentSoft: "#E2E2E2",
    accentStrong: "#111111",
    panel: "#F4F4F2",
    vector: ["#1F1F1F", "#8C8C8C", "#E8E8E6"],
  },
  "minimal-aesthetic-paintings": {
    accent: "#8A7A66",
    accentSoft: "#ECE4D8",
    accentStrong: "#3F362B",
    panel: "#F8F5F0",
    vector: ["#8A7A66", "#CDBFAC", "#F3EEE6"],
  },
};

export const collectionLinkItems = COLLECTION_LINK_ITEMS;

// Collections with their own standalone page instead of /collections/[slug].
// next.config.ts redirects the /collections/<slug> URL to it.
const STANDALONE_COLLECTION_PATHS: Record<string, string> = {
  atelier: "/atelier-collection",
  "warli-paintings": "/warli-paintings",
};

export const getCollectionHref = (categorySlug: string) =>
  STANDALONE_COLLECTION_PATHS[categorySlug] ?? `/collections/${encodeURIComponent(categorySlug)}`;

export const getCollectionTheme = (categorySlug: string): CollectionTheme => {
  return (
    COLLECTION_THEME_MAP[categorySlug] ?? {
      accent: "#3A5C74",
      accentSoft: "#D3E1EA",
      accentStrong: "#183142",
      panel: "#EEF3F6",
      vector: ["#3A5C74", "#9CB8C8", "#E6EFF4"],
    }
  );
};

export const getCollectionHeadline = (categoryName: string) => {
  const trimmedName = categoryName.trim();
  if (!trimmedName) return "Curated Collection";

  return /collection/i.test(trimmedName) ? trimmedName : `${trimmedName} Collection`;
};
