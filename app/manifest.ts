import type { MetadataRoute } from "next";

// Home-screen app manifest. The PNG icons are generated from
// /Artace-logo.svg by scripts/generate-app-icons.mjs (the wordmark centred
// on a dark square tile; the maskable one keeps it inside Android's safe
// zone). Shortcuts show up on a long-press of the installed icon.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Artace Studio",
    short_name: "Artace",
    description:
      "Handcrafted canvas paintings, spiritual wall art, and custom commissions from Artace Studio.",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f4f2ee",
    theme_color: "#ffffff",
    categories: ["shopping", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Shop paintings", short_name: "Shop", url: "/shop?source=pwa", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Search", url: "/search?source=pwa", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Saved paintings", short_name: "Saved", url: "/wishlist?source=pwa", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Your bag", short_name: "Bag", url: "/cart?source=pwa", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
