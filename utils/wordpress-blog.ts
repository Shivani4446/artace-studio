import { stripHtmlAndDecode } from "@/utils/text";
import { fetchWithRetry } from "@/lib/http/fetch-with-retry";

export const DEFAULT_WORDPRESS_SITE_URL = "https://api.artacestudio.com/";
export const WORDPRESS_BLOG_REVALIDATE_SECONDS = 120;
const FALLBACK_BLOG_IMAGE = "/journal-img.webp";
const PUBLIC_WORDPRESS_HEADERS = {
  Accept: "application/json",
  "Content-Type": "application/json",
  "User-Agent": "ArtaceStudio-Storefront/1.0",
};

type WordPressRendered = {
  rendered?: string;
};

type WordPressEmbeddedMedia = {
  source_url?: string;
  alt_text?: string;
};

export type WordPressEmbeddedTerm = {
  id: number;
  name?: string;
  slug?: string;
  taxonomy?: string;
};

/** Set by wordpress/mu-plugins/artace-blog-authors.php. */
export type WordPressPostAuthorField = {
  id?: number;
  name?: string;
  slug?: string;
  description?: string;
  avatar?: string | null;
  links?: string[];
};

export type BlogAuthor = {
  id: number;
  name: string;
  slug: string;
  description: string;
  avatar: string | null;
  links: string[];
};

export type WordPressBlogPost = {
  id: number;
  slug: string;
  title?: WordPressRendered;
  excerpt?: WordPressRendered;
  content?: WordPressRendered;
  date?: string;
  modified?: string;
  author?: number;
  categories?: number[];
  tags?: number[];
  artace_author?: WordPressPostAuthorField | null;
  _embedded?: {
    author?: Array<Record<string, unknown>>;
    ["wp:featuredmedia"]?: WordPressEmbeddedMedia[];
    ["wp:term"]?: WordPressEmbeddedTerm[][];
  };
};

export type WordPressTaxonomyTerm = {
  id: number;
  name: string;
  slug?: string;
  count?: number;
  description?: string;
};

export type WordPressNormalizedBlogPost = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  categories: string[];
  tags: string[];
  publishedAt: string | null;
  modifiedAt: string | null;
  author: BlogAuthor | null;
};

type FetchOptions = {
  siteUrl?: string;
  revalidate?: number;
};

const uniqueSortedStrings = (values: string[]) =>
  Array.from(new Set(values.filter(Boolean))).sort((first, second) =>
    first.localeCompare(second)
  );

export const getWordPressBlogSiteUrl = () =>
  (
    process.env.WORDPRESS_API_URL ||
    process.env.WOOCOMMERCE_SITE_URL ||
    process.env.NEXT_PUBLIC_WOOCOMMERCE_SITE_URL ||
    DEFAULT_WORDPRESS_SITE_URL
  ).replace(/\/+$/, "");

const fetchWordPressCollection = async <T>(
  path: string,
  { siteUrl = getWordPressBlogSiteUrl(), revalidate = WORDPRESS_BLOG_REVALIDATE_SECONDS }: FetchOptions = {}
): Promise<T[]> => {
  const allItems: T[] = [];
  let page = 1;
  let totalPages = 1;

  do {
    const separator = path.includes("?") ? "&" : "?";
    const requestPath = `${path}${separator}per_page=100&page=${page}`;
    const primaryUrl = `${siteUrl}${requestPath}`;
    const restRoutePath = requestPath.replace(/^\/wp-json/, "");

    let response: Response;

    try {
      response = await fetchWithRetry(primaryUrl, {
        headers: PUBLIC_WORDPRESS_HEADERS,
        next: { revalidate },
      });
    } catch {
      const fallbackUrl = `${siteUrl}/?rest_route=${encodeURIComponent(restRoutePath)}`;
      response = await fetchWithRetry(fallbackUrl, {
        headers: PUBLIC_WORDPRESS_HEADERS,
        next: { revalidate },
      });
    }

    if (response.status === 404) {
      const fallbackUrl = `${siteUrl}/?rest_route=${encodeURIComponent(restRoutePath)}`;
      response = await fetchWithRetry(fallbackUrl, {
        headers: PUBLIC_WORDPRESS_HEADERS,
        next: { revalidate },
      });
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch WordPress collection (${response.status}).`);
    }

    const payload = (await response.json()) as T[];
    allItems.push(...(Array.isArray(payload) ? payload : []));

    const totalPagesHeader = response.headers.get("x-wp-totalpages");
    const parsedTotalPages = totalPagesHeader ? Number(totalPagesHeader) : 1;
    totalPages =
      Number.isFinite(parsedTotalPages) && parsedTotalPages > 0 ? parsedTotalPages : 1;

    page += 1;
  } while (page <= totalPages);

  return allItems;
};

export const fetchAllWordPressPosts = async (
  options?: FetchOptions
): Promise<WordPressBlogPost[]> =>
  fetchWordPressCollection<WordPressBlogPost>("/wp-json/wp/v2/posts?status=publish&_embed", options);

export const fetchAllWordPressCategories = async (
  options?: FetchOptions
): Promise<WordPressTaxonomyTerm[]> => {
  try {
    return await fetchWordPressCollection<WordPressTaxonomyTerm>("/wp-json/wp/v2/categories", options);
  } catch {
    return [];
  }
};

export const fetchAllWordPressTags = async (
  options?: FetchOptions
): Promise<WordPressTaxonomyTerm[]> => {
  try {
    return await fetchWordPressCollection<WordPressTaxonomyTerm>("/wp-json/wp/v2/tags", options);
  } catch {
    return [];
  }
};

const getEmbeddedTermsByTaxonomy = (
  post: WordPressBlogPost,
  taxonomy: "category" | "post_tag"
) =>
  (post._embedded?.["wp:term"] ?? [])
    .flat()
    .filter((term) => term.taxonomy === taxonomy);

export const resolveWordPressPostCategories = (
  post: WordPressBlogPost,
  categories: WordPressTaxonomyTerm[]
) => {
  const categoryNameById = new Map(categories.map((category) => [category.id, category.name]));

  const categoriesFromIds = (post.categories ?? [])
    .map((categoryId) => categoryNameById.get(categoryId))
    .filter((value): value is string => typeof value === "string" && value.length > 0);

  const categoriesFromEmbedded = getEmbeddedTermsByTaxonomy(post, "category")
    .map((term) => stripHtmlAndDecode(term.name ?? ""))
    .filter(Boolean);

  const resolvedCategories = uniqueSortedStrings([...categoriesFromIds, ...categoriesFromEmbedded]);

  return resolvedCategories.length > 0 ? resolvedCategories : ["Uncategorized"];
};

export const resolveWordPressPostTags = (
  post: WordPressBlogPost,
  tags: WordPressTaxonomyTerm[]
) => {
  const tagNameById = new Map(tags.map((tag) => [tag.id, tag.name]));

  const tagsFromIds = (post.tags ?? [])
    .map((tagId) => tagNameById.get(tagId))
    .filter((value): value is string => typeof value === "string" && value.length > 0);

  const tagsFromEmbedded = getEmbeddedTermsByTaxonomy(post, "post_tag")
    .map((term) => stripHtmlAndDecode(term.name ?? ""))
    .filter(Boolean);

  return uniqueSortedStrings([...tagsFromIds, ...tagsFromEmbedded]);
};

const slugifyName = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const toAuthor = (
  id: number,
  raw: { name?: unknown; slug?: unknown; description?: unknown; avatar?: unknown; links?: unknown }
): BlogAuthor | null => {
  const name = typeof raw.name === "string" ? stripHtmlAndDecode(raw.name) : "";
  if (!id || !name) return null;
  const slug =
    (typeof raw.slug === "string" && slugifyName(raw.slug)) ||
    slugifyName(name) ||
    `author-${id}`;
  return {
    id,
    name,
    slug,
    description: typeof raw.description === "string" ? stripHtmlAndDecode(raw.description) : "",
    avatar: typeof raw.avatar === "string" && raw.avatar ? raw.avatar : null,
    links: Array.isArray(raw.links)
      ? raw.links.filter(
          (link): link is string => typeof link === "string" && /^https?:\/\//i.test(link)
        )
      : [],
  };
};

/**
 * The post's own author. Reads the artace_author field first: WordPress's
 * /wp/v2/users (and so _embedded.author) is blocked by Wordfence and comes
 * back as an error object, which must not be mistaken for an author.
 */
export const resolveWordPressPostAuthor = (post: WordPressBlogPost): BlogAuthor | null => {
  const field = post.artace_author;
  if (field && typeof field === "object") {
    const author = toAuthor(Number(field.id ?? post.author ?? 0), field);
    if (author) return author;
  }

  const embedded = post._embedded?.author?.[0];
  if (embedded && typeof embedded === "object" && !("code" in embedded)) {
    const avatarUrls = embedded.avatar_urls as Record<string, string> | undefined;
    // The embedded slug is the user_nicename (often the login), so the public
    // slug is derived from the display name instead.
    return toAuthor(Number(embedded.id ?? post.author ?? 0), {
      name: embedded.name,
      description: embedded.description,
      avatar: avatarUrls?.["96"] ?? avatarUrls?.["48"],
    });
  }

  return null;
};

export type BlogAuthorSummary = BlogAuthor & { postCount: number };

/**
 * One entry per author slug with at least one post. The slug comes from the
 * WordPress display name, so each author needs a distinct display name
 * (two users with the same one would share a page).
 */
export const collectBlogAuthors = (
  posts: Array<{ author: BlogAuthor | null }>
): BlogAuthorSummary[] => {
  const bySlug = new Map<string, BlogAuthorSummary>();
  for (const post of posts) {
    if (!post.author) continue;
    const existing = bySlug.get(post.author.slug);
    if (existing) existing.postCount += 1;
    else bySlug.set(post.author.slug, { ...post.author, postCount: 1 });
  }
  return [...bySlug.values()];
};

export const blogAuthorPath = (slug: string) => `/blogs/author/${slug}`;

export const normalizeWordPressBlogPosts = (
  posts: WordPressBlogPost[],
  categories: WordPressTaxonomyTerm[],
  tags: WordPressTaxonomyTerm[]
): WordPressNormalizedBlogPost[] =>
  posts.map((post) => {
    const title = stripHtmlAndDecode(post.title?.rendered ?? "");
    const excerpt = stripHtmlAndDecode(post.excerpt?.rendered ?? "");
    const featuredMedia = post._embedded?.["wp:featuredmedia"]?.[0];
    const image = featuredMedia?.source_url || FALLBACK_BLOG_IMAGE;
    const imageAlt = stripHtmlAndDecode(featuredMedia?.alt_text || title || "Blog image");

    return {
      id: post.id,
      slug: post.slug,
      title: title || "Untitled",
      excerpt: excerpt || "Read the full story to explore this blog post.",
      image,
      imageAlt,
      categories: resolveWordPressPostCategories(post, categories),
      tags: resolveWordPressPostTags(post, tags),
      publishedAt: post.date || null,
      modifiedAt: post.modified || post.date || null,
      author: resolveWordPressPostAuthor(post),
    };
  });

export const getWordPressTaxonomyNames = (
  terms: WordPressTaxonomyTerm[],
  fallbackValues: string[] = []
) => {
  const primaryNames = uniqueSortedStrings(
    terms.map((term) => stripHtmlAndDecode(term.name ?? "")).filter(Boolean)
  );

  if (primaryNames.length > 0) {
    return primaryNames;
  }

  return uniqueSortedStrings(fallbackValues);
};
