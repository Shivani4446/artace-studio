import { decodeHtmlEntities } from "@/utils/text";
import { parseSizeDimensions } from "@/utils/product-size";

const DEFAULT_WOOCOMMERCE_SITE_URL = "https://api.artacestudio.com/";
const FALLBACK_PRODUCT_IMAGE = "/images/product-ship.png";
const STOREFRONT_REVALIDATE_SECONDS = 60;
// Keeps each request URL short (slugs can be long) and under the Store API's
// per_page limit of 100.
const PRODUCTS_PER_REQUEST = 40;

type WooStorePrices = {
  currency_code: string;
  currency_symbol: string;
  currency_minor_unit: number;
  price: string;
  regular_price: string;
  sale_price: string;
};

type WooStoreImage = {
  id: number;
  src: string;
  alt?: string;
  name?: string;
};

type WooStoreProduct = {
  id: number;
  slug: string;
  name: string;
  type?: string;
  is_in_stock?: boolean;
  images: WooStoreImage[];
  prices: WooStorePrices;
  categories?: Array<{ slug: string }>;
  attributes?: Array<{ name: string; terms?: Array<{ name: string }> }>;
};

/** Broad looks a shopper filters by, derived from WooCommerce categories. */
export type RoomTheme = "spiritual" | "abstract" | "nature" | "folk";

export type RoomProductCard = {
  id: number;
  slug: string;
  name: string;
  image: string;
  imageAlt: string;
  /** Second photo, usually the painting on a wall. Shown on hover. */
  hoverImage: string | null;
  price: number | null;
  /** Set only when the product is genuinely discounted in WooCommerce. */
  regularPrice: number | null;
  /** A size must be picked on the product page, so no one-tap add to cart. */
  hasOptions: boolean;
  /** Listed sizes in inches, as [side, side]. Empty when none are listed. */
  sizes: Array<[number, number]>;
  themes: RoomTheme[];
};

const THEME_PATTERNS: Array<[RoomTheme, RegExp]> = [
  ["spiritual", /ganapati|religious|radha-krishna|buddha|spiritual|mahadev/],
  ["abstract", /abstract|minimal|monochrome/],
  ["nature", /nature|landscape|flower|animal|deer|camel|tiger|marine/],
  ["folk", /madhubani|warli|tanjore/],
];

const getThemes = (product: WooStoreProduct): RoomTheme[] => {
  const categories = (product.categories ?? []).map((category) => category.slug).join(" ");
  return THEME_PATTERNS.filter(([, pattern]) => pattern.test(categories)).map(([theme]) => theme);
};

const getSizes = (product: WooStoreProduct): Array<[number, number]> =>
  (product.attributes ?? [])
    .filter((attribute) => /^size$/i.test(attribute.name.trim()))
    .flatMap((attribute) => attribute.terms ?? [])
    .map((term) => parseSizeDimensions(term.name))
    .filter((size): size is { width: number; height: number } => size !== null)
    .map((size): [number, number] => [size.width, size.height]);

/** "Vitthal | Handmade | ..." listings read better with just the title. */
const getDisplayName = (name: string) => {
  const [title] = decodeHtmlEntities(name).split(/\s+[|]\s+/);
  return title.trim() || decodeHtmlEntities(name);
};

const getApiBaseUrl = () => {
  const apiBaseUrl =
    process.env.NEXT_PUBLIC_WOOCOMMERCE_SITE_URL || DEFAULT_WOOCOMMERCE_SITE_URL;
  return apiBaseUrl.replace(/\/+$/, "");
};

const fetchBatch = async (slugs: readonly string[]): Promise<WooStoreProduct[]> => {
  try {
    const response = await fetch(
      `${getApiBaseUrl()}/wp-json/wc/store/v1/products?slug=${slugs.join(",")}&per_page=${slugs.length}`,
      { next: { revalidate: STOREFRONT_REVALIDATE_SECONDS } }
    );
    if (!response.ok) return [];

    const products = (await response.json()) as WooStoreProduct[];
    return Array.isArray(products) ? products : [];
  } catch {
    return [];
  }
};

/**
 * Room products in the given order. Sold-out and deleted products are left
 * out, so a curated list never sends a shopper to something they can't buy.
 */
export const fetchProductsBySlugs = async (
  slugs: readonly string[]
): Promise<RoomProductCard[]> => {
  const unique = [...new Set(slugs)];
  const batches: string[][] = [];
  for (let index = 0; index < unique.length; index += PRODUCTS_PER_REQUEST) {
    batches.push(unique.slice(index, index + PRODUCTS_PER_REQUEST));
  }

  const products = (await Promise.all(batches.map(fetchBatch))).flat();
  const bySlug = new Map(products.map((product) => [product.slug, product]));

  return unique
    .map((slug) => bySlug.get(slug))
    .filter((product): product is WooStoreProduct => Boolean(product))
    .filter((product) => product.is_in_stock !== false)
    .map((product) => {
      const divisor = 10 ** (product.prices?.currency_minor_unit ?? 2);
      const price = product.prices?.price ? Number(product.prices.price) / divisor : null;
      const regularPrice = product.prices?.regular_price
        ? Number(product.prices.regular_price) / divisor
        : null;

      return {
        id: product.id,
        slug: product.slug,
        name: getDisplayName(product.name),
        image: product.images?.[0]?.src || FALLBACK_PRODUCT_IMAGE,
        imageAlt: decodeHtmlEntities(
          product.images?.[0]?.alt || product.images?.[0]?.name || product.name
        ),
        hoverImage: product.images?.[1]?.src ?? null,
        price,
        regularPrice:
          price !== null && regularPrice !== null && regularPrice > price ? regularPrice : null,
        hasOptions: product.type === "variable",
        sizes: getSizes(product),
        themes: getThemes(product),
      };
    });
};

export const getLowestPrice = (products: RoomProductCard[]): number | null => {
  const prices = products.map((product) => product.price).filter((price) => price !== null);
  return prices.length > 0 ? Math.min(...prices) : null;
};
