import { ARTIST_DASHBOARD_URL } from "@/lib/artists/dashboard";
import { toProductId, type ArtistEventType } from "@/lib/artist-events/client";

export const runtime = "edge";

// Receives { type, productId } from our own pages (lib/artist-events/client.ts)
// and forwards it to the artist portal, signed:
//   POST <portal>/api/public/events
//   x-artace-signature: t=<unix s>,v1=<hex HMAC-SHA256(secret, "<t>.<body>")>
// Contract: Artist Dashboard docs/main-site-integration.md ("Views and
// wishlist events"). The secret is ARTACE_EVENTS_SECRET here and
// STOREFRONT_EVENTS_SECRET on the portal (same value). Without it this route
// does nothing. Always answers 204: a tracking beacon must never surface an
// error on the page that sent it.

const TYPES: ReadonlySet<string> = new Set<ArtistEventType>(["view", "wishlist_add", "wishlist_remove"]);
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|preview|headless|lighthouse|pagespeed|monitor|curl|wget|python|axios|node-fetch|go-http/i;
const ALLOWED_HOSTS = new Set(["artacestudio.com", "www.artacestudio.com", "localhost"]);

const done = () => new Response(null, { status: 204 });

const hex = (buf: ArrayBuffer) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, "0")).join("");

const sha256Hex = async (text: string) => hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));

const hmacSha256Hex = async (secret: string, message: string) => {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message)));
};

/** India date: unique visitors are counted per IST day on the portal too. */
const istDay = (d: Date) => new Date(d.getTime() + 330 * 60_000).toISOString().slice(0, 10);

/** Only our own pages may send events (browsers always send Origin on POST). */
const fromOurSite = (request: Request) => {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const host = new URL(origin).hostname;
    return ALLOWED_HOSTS.has(host) || host === new URL(request.url).hostname;
  } catch {
    return false;
  }
};

export async function POST(request: Request) {
  const secret = process.env.ARTACE_EVENTS_SECRET;
  if (!secret || secret.length < 32) return done();
  if (!fromOurSite(request)) return done();
  const userAgent = request.headers.get("user-agent") || "";
  if (!userAgent || BOT.test(userAgent)) return done();

  let type: string;
  let productId: number | null;
  try {
    const payload = (await request.json()) as { type?: unknown; productId?: unknown };
    type = String(payload.type ?? "");
    productId = toProductId(payload.productId);
  } catch {
    return done();
  }
  if (!TYPES.has(type) || productId === null) return done();

  const now = new Date();
  const ip = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "";
  // Anonymous daily visitor id: changes every day, never stored here; the
  // portal hashes it again and deletes it after two days.
  const visitor = ip ? (await sha256Hex(`${secret}:${istDay(now)}:${ip}:${userAgent}`)).slice(0, 32) : undefined;

  const body = JSON.stringify({ events: [{ type, productId, ...(visitor ? { visitor } : {}), at: now.toISOString() }] });
  const t = Math.floor(now.getTime() / 1000);
  try {
    await fetch(`${ARTIST_DASHBOARD_URL}/api/public/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-artace-signature": `t=${t},v1=${await hmacSha256Hex(secret, `${t}.${body}`)}` },
      body,
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    // Best-effort: a missed view is fine, a broken page is not.
  }
  return done();
}
