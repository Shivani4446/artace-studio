const DEFAULT_RETRIES = 1;
const DEFAULT_RETRY_DELAY_MS = 400;
const MAX_RETRY_DELAY_MS = 5_000;
// 429 is deliberately NOT retried. A 429 means WordPress (or Hostinger's
// firewall in front of it) is already rate-limiting our egress IP; retrying
// within milliseconds from the same IP only adds requests to the window that
// tripped the limit and keeps the block alive longer. Every page fetch here
// uses Next's data cache, which keeps serving the last good (stale) response
// when a background revalidation fails, so not retrying costs nothing for
// warm pages. Gateway/server errors and network failures still get one retry.
const DEFAULT_RETRY_STATUSES = new Set([500, 502, 503, 504]);

type FetchWithRetryOptions = {
  retries?: number;
  retryDelayMs?: number;
  retryStatuses?: number[];
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Public, read-only WordPress routes that are identical for every visitor —
// the same list wordpress/mu-plugins/artace-rest-cache.php marks cacheable.
// Never add cart/checkout/order/customer routes here.
const EDGE_CACHEABLE_ROUTES = [
  "/wc/store/v1/products",
  "/wp/v2/posts",
  "/wp/v2/categories",
  "/wp/v2/tags",
  "/wp/v2/media",
  "/wp/v2/artist",
];
const EDGE_CACHE_SECONDS = 300;

const restRouteOf = (url: URL) =>
  url.pathname.startsWith("/wp-json/")
    ? url.pathname.slice("/wp-json".length)
    : url.searchParams.get("rest_route") ?? "";

const hasCredentials = (url: URL, init?: RequestInit) => {
  if (url.searchParams.has("consumer_key") || url.username) return true;
  const headers = new Headers(init?.headers);
  return headers.has("authorization") || headers.has("cookie");
};

// On Cloudflare (Pages runs this app on Workers) every storefront request to
// api.artacestudio.com arrives from the same few Cloudflare addresses, so a
// per-IP rate limit on WordPress sees all shoppers as one client and answers
// 429 to the whole site. Caching public catalog/blog reads at Cloudflare's
// edge means repeat renders are served from the edge instead of reaching
// WordPress. `cf` is a Workers-only fetch option; Node (next dev) ignores it.
const withEdgeCache = (input: string | URL, init?: RequestInit): RequestInit | undefined => {
  if (init?.method && init.method.toUpperCase() !== "GET") return init;
  if (init?.cache === "no-store") return init;

  let url: URL;
  try {
    url = new URL(input.toString());
  } catch {
    return init;
  }

  const route = restRouteOf(url);
  if (!EDGE_CACHEABLE_ROUTES.some((prefix) => route.startsWith(prefix))) return init;
  if (hasCredentials(url, init)) return init;

  return {
    ...init,
    cf: {
      cacheEverything: true,
      // Only successful answers are cached (-1 = never store), so a 429/5xx
      // is never pinned at the edge.
      cacheTtlByStatus: { "200-299": EDGE_CACHE_SECONDS, "300-599": -1 },
    },
  } as RequestInit;
};

const getRetryDelay = (response: Response, fallbackDelayMs: number) => {
  const retryAfter = response.headers.get("retry-after");
  const retryAfterSeconds = retryAfter ? Number(retryAfter) : Number.NaN;

  if (Number.isFinite(retryAfterSeconds) && retryAfterSeconds >= 0) {
    return Math.min(retryAfterSeconds * 1_000, MAX_RETRY_DELAY_MS);
  }

  const retryAfterDate = retryAfter ? Date.parse(retryAfter) : Number.NaN;
  if (Number.isFinite(retryAfterDate)) {
    return Math.min(Math.max(retryAfterDate - Date.now(), 0), MAX_RETRY_DELAY_MS);
  }

  return Math.min(fallbackDelayMs, MAX_RETRY_DELAY_MS);
};

const shouldRetryResponse = (response: Response, retryStatuses: Set<number>) =>
  retryStatuses.has(response.status);

// Retries network-level failures plus temporary gateway/server errors once.
// 429 and permanent responses like 404 are returned as-is so callers can keep
// their normal fallback behavior (see DEFAULT_RETRY_STATUSES for why 429 is
// not retried).
export const fetchWithRetry = async (
  input: string | URL,
  init?: RequestInit,
  {
    retries = DEFAULT_RETRIES,
    retryDelayMs = DEFAULT_RETRY_DELAY_MS,
    retryStatuses,
  }: FetchWithRetryOptions = {}
): Promise<Response> => {
  let lastError: unknown;
  const statuses = retryStatuses ? new Set(retryStatuses) : DEFAULT_RETRY_STATUSES;
  const requestInit = withEdgeCache(input, init);

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(input, requestInit);
      if (!shouldRetryResponse(response, statuses) || attempt === retries) {
        return response;
      }

      await sleep(getRetryDelay(response, retryDelayMs * 2 ** attempt));
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        await sleep(retryDelayMs * 2 ** attempt);
      }
    }
  }

  throw lastError;
};
