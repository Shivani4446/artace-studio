// lib/atelier/collection.ts
//
// Data for the Atelier collection page (app/atelier-collection). Membership is
// the WooCommerce "atelier" category (see lib/atelier/index.ts). Per-piece
// provenance comes from the authenticated wc/v3 product meta
// (lib/atelier/meta.ts) and the artist from lib/artists/directory; both are
// optional enrichments, so a failure there drops those lines, never the piece.

import { cache } from "react";
import { fetchWithRetry } from "@/lib/http/fetch-with-retry";
import { getArtistForProduct } from "@/lib/artists/directory";
import { hasSamoraTag } from "@/lib/samora/products";
import { parsePrice } from "@/lib/currency/parse-price";
import { decodeHtmlEntities, stripHtmlAndDecode } from "@/utils/text";
import { ATELIER_CATEGORY_SLUG } from "@/lib/atelier";
import { EMPTY_ATELIER_META, readAtelierMeta, type AtelierMeta } from "@/lib/atelier/meta";

export const ATELIER_REVALIDATE_SECONDS = 300;

const DEFAULT_SITE_URL = "https://api.artacestudio.com";
const PUBLIC_HEADERS = {
  Accept: "application/json",
  "User-Agent": "ArtaceStudio-Storefront/1.0",
};

type StoreImage = { id: number; src: string; alt?: string; name?: string };
type StoreProduct = {
  id: number;
  slug: string;
  name: string;
  short_description?: string;
  description?: string;
  images?: StoreImage[];
  tags?: { slug?: string }[];
  is_in_stock?: boolean;
  is_purchasable?: boolean;
  date_created?: string;
  prices?: { price?: string; currency_minor_unit?: number };
  attributes?: { name: string; terms?: { name: string }[] }[];
};

export type AtelierPiece = {
  id: number;
  slug: string;
  /** The work's title, without the catalogue suffixes ("| Oil Painting | …"). */
  title: string;
  /** Short curatorial note (first sentences of the product's short description). */
  note: string;
  images: { src: string; alt: string }[];
  priceInInr: number | null;
  available: boolean;
  artist: { name: string; slug: string } | null;
  medium?: string;
  surface?: string;
  year?: string;
  size?: string;
  provenance?: string;
  certificateId?: string;
};

const siteUrl = () =>
  (
    process.env.WOOCOMMERCE_SITE_URL ||
    process.env.NEXT_PUBLIC_WOOCOMMERCE_SITE_URL ||
    DEFAULT_SITE_URL
  ).replace(/\/+$/, "");

const CATALOGUE_SUFFIX = /atelier|luxe|collection/i;
const MEDIUM_SEGMENT = /\b(oil|acrylic|watercolou?r|gouache|tempera|mixed media|ink|charcoal)\b/i;

/** "Shri Mahalakshmi | Oil Painting | Atelier Luxe Collection" → title + medium hint. */
const splitCatalogueName = (raw: string) => {
  const segments = decodeHtmlEntities(raw)
    .split("|")
    .map((segment) => segment.trim())
    .filter(Boolean);
  const title = segments[0] || decodeHtmlEntities(raw).trim();
  const mediumHint = segments
    .slice(1)
    .find((segment) => MEDIUM_SEGMENT.test(segment) && !CATALOGUE_SUFFIX.test(segment));
  return { title, mediumHint };
};

/** First one or two sentences, cut at a sentence boundary, ~260 characters max. */
const curatorialNote = (html: string | undefined) => {
  const text = stripHtmlAndDecode(html ?? "").replace(/\s+/g, " ").trim();
  if (!text) return "";
  const sentences = text.match(/[^.!?]+[.!?]+/g) ?? [text];
  let note = "";
  for (const sentence of sentences) {
    if ((note + sentence).length > 260 && note) break;
    note += sentence;
  }
  return note.trim();
};

const sizeFromAttributes = (attributes: StoreProduct["attributes"]) => {
  const size = (attributes ?? []).find((attribute) => /size|dimension/i.test(attribute.name));
  const value = size?.terms?.[0]?.name;
  return value ? decodeHtmlEntities(value) : undefined;
};

const wooAuthHeader = () => {
  const key = process.env.WOOCOMMERCE_CONSUMER_KEY;
  const secret = process.env.WOOCOMMERCE_CONSUMER_SECRET;
  return key && secret ? `Basic ${btoa(`${key}:${secret}`)}` : null;
};

type V3Product = { meta_data?: { key?: unknown; value?: unknown }[] };

const fetchV3Meta = async (productId: number): Promise<V3Product | null> => {
  const auth = wooAuthHeader();
  if (!auth) return null;
  try {
    const response = await fetchWithRetry(`${siteUrl()}/wp-json/wc/v3/products/${productId}`, {
      headers: { ...PUBLIC_HEADERS, Authorization: auth },
      next: { revalidate: ATELIER_REVALIDATE_SECONDS },
    });
    return response.ok ? ((await response.json()) as V3Product) : null;
  } catch {
    return null;
  }
};

const metaString = (product: V3Product | null, key: string) => {
  const entry = product?.meta_data?.find((meta) => meta.key === key);
  const value = typeof entry?.value === "string" ? entry.value.trim() : "";
  return value || undefined;
};

/**
 * Every Atelier piece, available works first (newest first), then acquired
 * ones. Throws when the catalogue itself can't be read, so the page's error
 * boundary shows a retry screen instead of an empty collection.
 */
export const getAtelierPieces = cache(async (): Promise<AtelierPiece[]> => {
  const response = await fetchWithRetry(
    `${siteUrl()}/wp-json/wc/store/v1/products?category=${ATELIER_CATEGORY_SLUG}&per_page=100&orderby=date&order=desc`,
    { headers: PUBLIC_HEADERS, next: { revalidate: ATELIER_REVALIDATE_SECONDS } }
  );
  if (!response.ok) {
    throw new Error(`Atelier catalogue request failed (${response.status}).`);
  }
  const products = ((await response.json()) as StoreProduct[]).filter(
    (product) => !hasSamoraTag(product.tags)
  );

  const pieces = await Promise.all(
    products.map(async (product): Promise<AtelierPiece> => {
      const v3 = await fetchV3Meta(product.id);
      const meta: AtelierMeta = v3 ? readAtelierMeta(v3.meta_data) : EMPTY_ATELIER_META;
      const artist = await getArtistForProduct(product.id, metaString(v3, "artist")).catch(
        () => undefined
      );
      const { title, mediumHint } = splitCatalogueName(product.name);
      const minorUnit = product.prices?.currency_minor_unit ?? 2;

      return {
        id: product.id,
        slug: product.slug,
        title,
        note: curatorialNote(product.short_description || product.description),
        images: (product.images ?? []).map((image) => ({
          src: image.src,
          alt: decodeHtmlEntities(image.alt || image.name || title),
        })),
        priceInInr: parsePrice(product.prices?.price, minorUnit),
        available: product.is_in_stock !== false && product.is_purchasable !== false,
        artist: artist ? { name: artist.name, slug: artist.slug } : null,
        medium: meta.artMedium || mediumHint,
        surface: meta.surface,
        year: meta.creationYear,
        size: sizeFromAttributes(product.attributes),
        provenance: meta.provenance,
        certificateId: meta.certificateId,
      };
    })
  );

  // Available works lead; acquired works stay on view as the archive.
  return pieces.sort((a, b) => Number(b.available) - Number(a.available));
});

const ROMAN: [number, string][] = [
  [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"],
  [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
];

/** 1 → "I", 14 → "XIV": catalogue numbering for the plates. */
export const toRoman = (value: number) => {
  let rest = value;
  let out = "";
  for (const [amount, numeral] of ROMAN) {
    while (rest >= amount) {
      out += numeral;
      rest -= amount;
    }
  }
  return out;
};
