// Views and wishlist changes for the artist portal's per-artwork stats
// (dashboard.artacestudio.com → Your artworks). The browser only tells our own
// /api/artist-events which product it saw; that route signs the event with
// ARTACE_EVENTS_SECRET and forwards it, so the secret never reaches the client.
// No cookies or stored ids: unique visitors are a daily server-side hash.
// Products that aren't portal artworks are ignored by the portal.

export type ArtistEventType = "view" | "wishlist_add" | "wishlist_remove";

/** WooCommerce product ids only (wishlist ids can be strings). */
export const toProductId = (id: unknown): number | null => {
  const n = typeof id === "string" ? Number(id) : id;
  return typeof n === "number" && Number.isInteger(n) && n > 0 ? n : null;
};

/** Fire-and-forget: never blocks the page and never surfaces an error. */
export const trackArtistEvent = (type: ArtistEventType, id: unknown) => {
  const productId = toProductId(id);
  if (productId === null || typeof window === "undefined") return;
  try {
    fetch("/api/artist-events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, productId }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Best-effort only.
  }
};
