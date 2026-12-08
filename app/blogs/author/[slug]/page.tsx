import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ArrowLeft } from "lucide-react";
import AuthorAvatar from "@/components/blog/AuthorAvatar";
import { PostCard } from "@/components/blogarchive/BlogArchiveCatalog";
import { generatePersonSchema } from "@/lib/schema";
import { buildSiteUrl } from "@/lib/site";
import {
  blogAuthorPath,
  collectBlogAuthors,
  fetchAllWordPressPosts,
  normalizeWordPressBlogPosts,
} from "@/utils/wordpress-blog";

// Same rendering setup as /blogs: server-rendered on the edge so crawlers see
// the author's bio and every article in the HTML.
export const runtime = "edge";
export const revalidate = 120;

type Props = {
  params: Promise<{ slug: string }>;
};

const GENERIC_CATEGORIES = new Set(["general", "uncategorized"]);

const publishedTime = (value: string | null) => {
  const timestamp = value ? new Date(value).getTime() : 0;
  return Number.isNaN(timestamp) ? 0 : timestamp;
};

// One WordPress request (all posts, each carrying its author), shared by
// generateMetadata and the page. Throws on a WordPress failure so
// app/blogs/error.tsx shows its self-retrying page rather than a false 404.
const loadAuthor = cache(async (rawSlug: string) => {
  const slug = decodeURIComponent(rawSlug).trim().toLowerCase();
  const posts = normalizeWordPressBlogPosts(await fetchAllWordPressPosts({ revalidate }), [], []);
  const author = collectBlogAuthors(posts).find((item) => item.slug === slug);
  if (!author) return null;

  const authorPosts = posts
    .filter((post) => post.author?.slug === slug)
    .sort((a, b) => publishedTime(b.publishedAt) - publishedTime(a.publishedAt));

  return { author, posts: authorPosts };
});

const describe = (name: string, bio: string) =>
  bio || `Articles by ${name} on the Artace Studio blog: guides to Indian art, painting and collecting.`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadAuthor(slug).catch(() => null);
  if (!data) return { title: "Author | Artace Studio" };

  const { author } = data;
  const title = `${author.name} | Author at Artace Studio`;
  const description = describe(author.name, author.description).slice(0, 300);
  const url = buildSiteUrl(blogAuthorPath(author.slug));
  const images = author.avatar ? [{ url: author.avatar, alt: author.name }] : undefined;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "profile", images },
    twitter: { card: "summary", title, description },
  };
}

const AuthorPage = async ({ params }: Props) => {
  const { slug } = await params;
  const data = await loadAuthor(slug);
  if (!data) notFound();

  const { author, posts } = data;
  const url = buildSiteUrl(blogAuthorPath(author.slug));

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        url,
        name: `${author.name} | Author at Artace Studio`,
        mainEntity: generatePersonSchema({
          name: author.name,
          url,
          image: author.avatar ?? undefined,
          description: author.description || undefined,
          sameAs: author.links,
        }),
        hasPart: posts.map((post) => ({
          "@type": "BlogPosting",
          headline: post.title,
          url: buildSiteUrl(`/blogs/${post.slug}`),
          datePublished: post.publishedAt ?? undefined,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", item: buildSiteUrl("/") },
          { name: "Blog", item: buildSiteUrl("/blogs") },
          { name: author.name, item: url },
        ].map((entry, index) => ({ "@type": "ListItem", position: index + 1, ...entry })),
      },
    ],
  };

  return (
    <main className="bg-[#f6f1ea] px-4 pb-20 pt-10 sm:px-6 md:px-10 md:pt-14 lg:px-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <div className="mx-auto max-w-[1320px]">
        <Link
          href="/blogs"
          className="inline-flex items-center gap-2 text-[14px] font-medium text-[#5f574d] transition-colors hover:text-[#181512]"
        >
          <ArrowLeft className="h-4 w-4" />
          All blogs
        </Link>

        <header className="mt-8 flex flex-col gap-6 border-b border-[#e3dbcf] pb-10 sm:flex-row sm:items-center sm:gap-8">
          <AuthorAvatar
            name={author.name}
            src={author.avatar}
            size={128}
            className="border-4 border-white shadow-sm"
          />
          <div className="min-w-0 max-w-[760px]">
            <p className="text-[13px] font-medium uppercase tracking-[0.1em] text-[#8a7f71]">
              Author
            </p>
            <h1 className="mt-2 font-display text-[40px] leading-[1.04] text-[#181512] md:text-[52px]">
              {author.name}
            </h1>
            {author.description && (
              <p className="mt-4 text-[16px] leading-7 text-[#4f483f] md:text-[17px]">
                {author.description}
              </p>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] text-[#8a7f71]">
              <span>
                {posts.length} {posts.length === 1 ? "article" : "articles"}
              </span>
              {author.links.map((link) => {
                let label = link;
                try {
                  label = new URL(link).hostname.replace(/^www\./, "");
                } catch {}
                return (
                  <a
                    key={link}
                    href={link}
                    target="_blank"
                    rel="me noopener noreferrer"
                    className="underline underline-offset-4 hover:text-[#181512]"
                  >
                    {label}
                  </a>
                );
              })}
            </div>
          </div>
        </header>

        <section aria-labelledby="author-posts-title" className="mt-10">
          <h2
            id="author-posts-title"
            className="font-display text-[28px] leading-[1.1] text-[#181512] md:text-[34px]"
          >
            Articles by {author.name}
          </h2>
          <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
            {posts.map((post, index) => (
              <PostCard
                key={post.id}
                post={post}
                label={
                  post.categories.find((name) => !GENERIC_CATEGORIES.has(name.toLowerCase())) ||
                  "Journal"
                }
                priority={index < 3}
              />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};

export default AuthorPage;
