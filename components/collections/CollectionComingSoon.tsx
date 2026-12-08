import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CollectionSuggestionCard } from "@/components/collections/CollectionLandingPage";
import { getCollectionHref, getCollectionTheme } from "@/utils/collections";

type Props = {
  name: string;
  categorySlug: string;
  intro: string;
  related: CollectionSuggestionCard[];
};

const FALLBACK_IMAGE = "/images/product-ship.png";

/**
 * Shown for a curated collection (lib/collections/content.ts) while no
 * paintings are assigned to its WooCommerce category yet. The page is
 * noindexed meanwhile; it becomes the full collection page automatically once
 * the category has products.
 */
const CollectionComingSoon = ({ name, categorySlug, intro, related }: Props) => {
  const theme = getCollectionTheme(categorySlug);

  return (
    <main style={{ backgroundColor: theme.panel }}>
      <section className="mx-auto max-w-[1100px] px-6 pb-14 pt-16 text-center md:px-12 md:pb-20 md:pt-24">
        <p
          className="text-[13px] font-medium uppercase tracking-[0.12em]"
          style={{ color: theme.accent }}
        >
          New collection · Being curated
        </p>
        <h1
          className="mt-4 font-display text-[40px] leading-[1.05] sm:text-[52px] md:text-[64px]"
          style={{ color: theme.accentStrong }}
        >
          {name}
        </h1>
        <p className="mx-auto mt-6 max-w-[680px] text-[17px] leading-8 text-[#4f483f]">{intro}</p>
        <p className="mx-auto mt-4 max-w-[680px] text-[15px] leading-7 text-[#6b6962]">
          Our artists are preparing the first pieces for this collection. In the meantime, you
          can commission one made to your size and palette, or explore related collections below.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/custom-order"
            className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-[15px] font-medium text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: theme.accentStrong }}
          >
            Commission a painting
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/shop"
            className="inline-flex items-center rounded-full border border-[#1f1f1f]/20 bg-white px-6 py-3 text-[15px] font-medium text-[#1f1f1f] transition-colors hover:border-[#1f1f1f]"
          >
            Browse all paintings
          </Link>
        </div>
      </section>

      {related.length > 0 && (
        <section className="bg-white py-12 md:py-16">
          <div className="mx-auto max-w-[1100px] px-6 md:px-12">
            <h2 className="font-display text-[28px] leading-[1.15] text-[#313131] md:text-[36px]">
              Related collections
            </h2>
            <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3">
              {related.map((item) => (
                <Link key={item.slug} href={getCollectionHref(item.slug)} className="group block">
                  <div className="relative aspect-square overflow-hidden rounded-[12px] bg-[#ded8ce]">
                    <Image
                      src={item.image || FALLBACK_IMAGE}
                      alt={item.imageAlt || item.name}
                      fill
                      sizes="(max-width: 1023px) 50vw, 33vw"
                      className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                    />
                  </div>
                  <h3 className="mt-3 font-display text-[18px] leading-[1.2] text-[#313131] md:text-[22px]">
                    {item.name.replace(/\bcollection\b/gi, "").trim()}
                  </h3>
                  <p className="text-[14px] text-[#8a7f71]">
                    {item.productCount} {item.productCount === 1 ? "painting" : "paintings"}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
};

export default CollectionComingSoon;
