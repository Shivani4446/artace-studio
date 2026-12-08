import { cache } from "react";
import { hasSamoraTag } from "@/lib/samora/products";
import { decodeHtmlEntities } from "@/utils/text";
import type { CountryConfig } from "./countries";

const DEFAULT_WOOCOMMERCE_SITE_URL = "https://api.artacestudio.com/";
const FALLBACK_PRODUCT_IMAGE = "/images/product-ship.png";
const MAX_PRODUCTS = 12;
// Prints aren't originals; these pages sell hand-painted work only.
const EXCLUDED_CATEGORY_SLUGS = new Set(["prints", "art-prints", "photography", "tote-bags", "tea-coaster"]);

type StoreProduct = {
  id: number;
  slug: string;
  name: string;
  images?: { src: string; alt?: string; name?: string }[];
  prices?: { price?: string; currency_minor_unit?: number };
  categories?: { slug: string }[];
  tags?: { slug: string }[];
  is_in_stock?: boolean;
  is_purchasable?: boolean;
};

export type CountryProduct = {
  id: number;
  slug: string;
  name: string;
  image: string;
  imageAlt: string;
  /** Price in INR, the store currency. */
  priceInInr: number | null;
};

const apiBase = () =>
  (process.env.NEXT_PUBLIC_WOOCOMMERCE_SITE_URL || DEFAULT_WOOCOMMERCE_SITE_URL).replace(/\/+$/, "");

const fetchProducts = async (query: string): Promise<StoreProduct[]> => {
  try {
    const response = await fetch(`${apiBase()}/wp-json/wc/store/v1/products?${query}`, {
      next: { revalidate: 300 },
    });
    if (!response.ok) return [];
    const data = (await response.json()) as unknown;
    return Array.isArray(data) ? (data as StoreProduct[]) : [];
  } catch {
    return [];
  }
};

const toCard = (product: StoreProduct): CountryProduct => {
  const minorUnit = product.prices?.currency_minor_unit ?? 2;
  const raw = product.prices?.price;
  const image = product.images?.[0];
  return {
    id: product.id,
    slug: product.slug,
    name: decodeHtmlEntities(product.name),
    image: image?.src || FALLBACK_PRODUCT_IMAGE,
    imageAlt: decodeHtmlEntities(image?.alt || image?.name || product.name),
    priceInInr: raw ? Number(raw) / 10 ** minorUnit : null,
  };
};

const isSellableOriginal = (product: StoreProduct) =>
  product.is_purchasable !== false &&
  product.is_in_stock !== false &&
  (product.images?.length ?? 0) > 0 &&
  !hasSamoraTag(product.tags) &&
  !(product.categories ?? []).some((category) => EXCLUDED_CATEGORY_SLUGS.has(category.slug));

/**
 * Products for a country page. The Store API ignores a comma-separated
 * category list, so each category is fetched on its own (most popular
 * first) and the lists are interleaved, giving a varied grid rather than
 * twelve abstracts followed by nothing else.
 */
export const getCountryProducts = cache(async (source: CountryConfig["products"]): Promise<CountryProduct[]> => {
  if (source.kind === "slugs") {
    const products = await fetchProducts(`slug=${source.slugs.join(",")}&per_page=${source.slugs.length}`);
    // Keep the curated order.
    const bySlug = new Map(products.filter(isSellableOriginal).map((product) => [product.slug, product]));
    return source.slugs.flatMap((slug) => {
      const product = bySlug.get(slug);
      return product ? [toCard(product)] : [];
    });
  }

  const perCategory = Math.max(4, Math.ceil(MAX_PRODUCTS / source.categories.length) + 2);
  const lists = await Promise.all(
    source.categories.map((category) =>
      fetchProducts(`category=${encodeURIComponent(category)}&orderby=popularity&per_page=${perCategory}`)
    )
  );

  const seen = new Set<number>();
  const merged: CountryProduct[] = [];
  const longest = Math.max(0, ...lists.map((list) => list.length));
  for (let i = 0; i < longest && merged.length < MAX_PRODUCTS; i++) {
    for (const list of lists) {
      const product = list[i];
      if (!product || seen.has(product.id) || !isSellableOriginal(product)) continue;
      seen.add(product.id);
      merged.push(toCard(product));
      if (merged.length >= MAX_PRODUCTS) break;
    }
  }
  return merged;
});
