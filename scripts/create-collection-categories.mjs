// Creates the WooCommerce product categories behind the curated collections
// in lib/collections/content.ts, under "All Canvas Paintings". Safe to re-run:
// a category whose slug already exists is left untouched.
//
// Usage (from artace-studio/):  node scripts/create-collection-categories.mjs
//
// Reads WOOCOMMERCE_SITE_URL / WOOCOMMERCE_CONSUMER_KEY /
// WOOCOMMERCE_CONSUMER_SECRET from .env.local. Never prints the keys.

import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());

const PARENT_SLUG = "all-products"; // "All Canvas Paintings"

const CATEGORIES = [
  {
    name: "Tanjore Art",
    slug: "tanjore-paintings",
    description:
      "Handmade Tanjore (Thanjavur) paintings: classical South Indian devotional art with rich colour and gold detailing.",
  },
  {
    name: "Modern & Contemporary",
    slug: "modern-contemporary-paintings",
    description:
      "Handmade modern and contemporary canvases with bold colour, texture and fresh takes on Indian themes.",
  },
  {
    name: "Monochrome",
    slug: "monochrome-paintings",
    description: "Handmade black-and-white and single-tone canvas paintings.",
  },
  {
    name: "Minimal Aesthetic",
    slug: "minimal-aesthetic-paintings",
    description:
      "Handmade minimalist canvases with soft palettes, clean lines and calm negative space.",
  },
];

const baseUrl = (
  process.env.WOOCOMMERCE_SITE_URL ||
  process.env.NEXT_PUBLIC_WOOCOMMERCE_SITE_URL ||
  "https://api.artacestudio.com"
).replace(/\/+$/, "");
const key = process.env.WOOCOMMERCE_CONSUMER_KEY;
const secret = process.env.WOOCOMMERCE_CONSUMER_SECRET;

if (!key || !secret) {
  console.error("Missing WOOCOMMERCE_CONSUMER_KEY / WOOCOMMERCE_CONSUMER_SECRET in .env.local.");
  process.exit(1);
}

const headers = {
  Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}`,
  "Content-Type": "application/json",
  Accept: "application/json",
  "User-Agent": "ArtaceStudio-Storefront/1.0",
};

const api = async (path, init = {}) => {
  const response = await fetch(`${baseUrl}/wp-json/wc/v3${path}`, { ...init, headers });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(`${init.method ?? "GET"} ${path} failed (${response.status}): ${body?.message ?? ""}`);
  }
  return body;
};

const findBySlug = async (slug) =>
  (await api(`/products/categories?slug=${encodeURIComponent(slug)}`))[0] ?? null;

const parent = await findBySlug(PARENT_SLUG);
if (!parent) {
  console.error(`Parent category "${PARENT_SLUG}" not found; creating categories at the top level.`);
}

for (const category of CATEGORIES) {
  const existing = await findBySlug(category.slug);
  if (existing) {
    console.log(`exists   ${category.slug} (id ${existing.id}, ${existing.count} products)`);
    continue;
  }
  const created = await api("/products/categories", {
    method: "POST",
    body: JSON.stringify({ ...category, ...(parent ? { parent: parent.id } : {}) }),
  });
  console.log(`created  ${created.slug} (id ${created.id})`);
}

console.log(
  "\nNext: in WP admin → Products, assign paintings to these categories. Each collection page goes live once it has a product."
);
