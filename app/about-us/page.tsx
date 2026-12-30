import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import ArtFormIndex from "@/components/about-page/ArtFormIndex";
import ArtistShare from "@/components/about-page/ArtistShare";
import PaintingWall from "@/components/about-page/PaintingWall";
import { ART_FORMS, PROMISES, REVIEWS, WALL } from "@/lib/about/content";
import { fetchProductsBySlugs } from "@/lib/rooms";
import { buildSiteUrl } from "@/lib/site";

export const runtime = "edge";
export const revalidate = 300;

const TITLE = "About Artace Studio | Handmade Indian Paintings from Pune, Since 2010";
const DESCRIPTION =
  "Artace Studio was founded in Pune in 2010 by Sampadaa Mahalley and her son Sahil. Today it brings together handmade paintings by 100+ artists from across India.";
const URL = buildSiteUrl("/about-us");
const OG_IMAGE = buildSiteUrl("/about/og.webp");

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, type: "website", images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Sampadaa Mahalley, founder of Artace Studio, by the sea at sunset" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
};

const person = (name: string, jobTitle: string, linkedin: string) => ({ "@type": "Person", name, jobTitle, sameAs: [linkedin] });

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "AboutPage", "@id": `${URL}#webpage`, url: URL, name: "About Artace Studio", description: DESCRIPTION, mainEntity: { "@id": `${buildSiteUrl("/")}#organization` } },
    {
      "@type": "ArtGallery",
      "@id": `${buildSiteUrl("/")}#organization`,
      name: "Artace Studio",
      slogan: "A Repository of Paintings",
      url: buildSiteUrl("/"),
      foundingDate: "2010",
      address: { "@type": "PostalAddress", addressLocality: "Pune", addressRegion: "Maharashtra", addressCountry: "IN" },
      founder: [
        person("Sampadaa Mahalley", "Founder and CEO", "https://www.linkedin.com/in/sampadaa-mahalley-6b6329244"),
        person("Sahil Mahalley", "Co-founder", "https://www.linkedin.com/in/sahil-mahalley"),
      ],
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: buildSiteUrl("/") },
        { "@type": "ListItem", position: 2, name: "About Us", item: URL },
      ],
    },
  ],
};

const h2 = "text-balance font-display text-[34px] leading-[1.08] md:text-[56px]";
const pad = "px-4 py-16 sm:px-6 md:px-12 md:py-28";

/** A picture set into the opening sentence, sized with the type around it. */
function InlinePicture({ src, alt, wide, delay }: { src: string; alt: string; wide?: boolean; delay: number }) {
  return (
    <span
      className={`rooms-rise relative mx-[0.08em] inline-block h-[0.98em] overflow-hidden rounded-[0.1em] align-[-0.16em] shadow-[0_8px_20px_-8px_rgba(15,26,69,0.5)] ${wide ? "w-[1.55em]" : "w-[1.1em]"}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      <Image src={src} alt={alt} fill priority sizes="(max-width: 767px) 80px, 170px" className="object-cover" />
    </span>
  );
}

export default async function AboutPage() {
  const slugs = [...new Set([...WALL, ...ART_FORMS].map(({ slug }) => slug))];
  const products = new Map((await fetchProductsBySlugs(slugs)).map((product) => [product.slug, product]));
  const withImage = <T extends { slug: string }>(items: T[]) =>
    items.flatMap((item) => {
      const image = products.get(item.slug)?.image;
      return image ? [{ ...item, image }] : [];
    });
  const wall = withImage(WALL);
  const forms = withImage(ART_FORMS);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <main className="bg-white text-[#0f1a45]">
        <section className="px-4 pb-12 pt-12 sm:px-6 md:px-12 md:pb-20 md:pt-20">
          <div className="mx-auto max-w-[1280px]">
            <h1 className="font-display text-[39px] leading-[1.22] md:text-[72px] md:leading-[1.16] xl:text-[86px]">
              Artace Studio began in 2010 with a{" "}
              <span className="whitespace-nowrap">mother <InlinePicture src="/about/sampadaa-face.webp" alt="Sampadaa Mahalley" delay={150} /></span> and her{" "}
              <span className="whitespace-nowrap">son <InlinePicture src="/about/sahil.webp" alt="Sahil Mahalley" delay={300} />.</span> Today it&apos;s home to the work of 100+ artists{" "}
              <InlinePicture src="/custom-order/folk.webp" alt="" delay={450} />
              <InlinePicture src="/custom-order/devotional.webp" alt="" delay={550} />
              <InlinePicture src="/custom-order/landscape.webp" alt="" wide delay={650} />
            </h1>
            <div className="mt-10 flex flex-col gap-6 md:mt-14 md:flex-row md:items-end md:justify-between">
              <p className="max-w-[520px] text-[18px] leading-[1.6] text-[#4a5170] md:text-[20px]">
                We&apos;re a family-run gallery in Pune. We find painters across India, and we help people live with real paintings.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link href="/shop" className="app-press inline-flex min-h-[54px] items-center justify-center rounded-[12px] bg-[#1f3aa8] px-7 text-[16px] font-semibold text-white transition-colors hover:bg-[#172c82] max-sm:w-full">See the paintings</Link>
                <Link href="/contact-us#visit" className="app-press inline-flex min-h-[54px] items-center justify-center rounded-[12px] border border-[#0f1a45]/45 px-7 text-[16px] font-semibold transition-colors hover:border-[#0f1a45] max-sm:w-full">Visit us in Pune</Link>
              </div>
            </div>
          </div>
        </section>

        {wall.length > 3 && (
          <section aria-label="Paintings by our artists" className="bg-[linear-gradient(#2443bd,#172c82)] pb-10 pt-14 md:pb-16 md:pt-20">
            <PaintingWall paintings={wall} />
          </section>
        )}

        <section className="lg:grid lg:grid-cols-2">
          <div className="relative aspect-[4/5] sm:aspect-[4/3] lg:aspect-auto lg:min-h-[860px]">
            <Image src="/about/sampadaa.webp" alt="Sampadaa Mahalley sitting on a sea wall at sunset" fill sizes="(max-width: 1023px) 100vw, 50vw" className="object-cover object-[50%_62%]" />
          </div>
          <div className="bg-[#ffe3c2] px-4 py-14 sm:px-6 md:px-12 md:py-24 lg:flex lg:flex-col lg:justify-center lg:px-16 xl:px-20">
            <h2 className={h2}>Sampadaa wanted meaningful art in more homes</h2>
            <p className="mt-6 max-w-[540px] text-[18px] leading-[1.7] text-[#3d3a4f]">
              Sampadaa Mahalley founded Artace Studio to make meaningful art accessible to modern homes. Our prices start at ₹1,000. She sets the creative direction, brings artists in, and looks after how each customer is treated.
            </p>
            <div className="mt-10 grid max-w-[560px] gap-8 sm:grid-cols-2">
              {[
                { src: "/about/sahil.webp", name: "Sahil Mahalley", role: "Co-founder", text: "Sampadaa's son. He builds the way you find, choose and order a painting." },
                { src: "/shivani-sank-profile.webp", name: "Shivani Sank", role: "Tech Head", text: "She keeps the website quick and reliable, from browsing to checkout." },
              ].map(({ src, name, role, text }) => (
                <div key={name}>
                  <div className="relative aspect-square w-[132px] overflow-hidden rounded-[4px] sm:w-full">
                    <Image src={src} alt={name} fill sizes="260px" className="object-cover object-[50%_22%]" />
                  </div>
                  <h3 className="mt-4 font-display text-[23px] leading-tight">{name}</h3>
                  <div className="mt-0.5 text-[15px] font-semibold">{role}</div>
                  <p className="mt-2 text-[16px] leading-[1.6] text-[#3d3a4f]">{text}</p>
                </div>
              ))}
            </div>
            <Link href="/team" className="mt-8 inline-flex min-h-[44px] items-center gap-2 self-start text-[16px] font-semibold underline underline-offset-4">Meet the team</Link>
          </div>
        </section>

        <section className={pad}>
          <div className="mx-auto max-w-[1200px]">
            <h2 className={`${h2} max-w-[760px]`}>We call it a repository of paintings</h2>
            <p className="mt-5 max-w-[600px] text-[18px] leading-[1.65] text-[#4a5170]">
              Folk forms that go back generations sit beside modern abstracts. Start anywhere.
            </p>
            <div className="mt-10 md:mt-14">
              <ArtFormIndex forms={forms} />
            </div>
          </div>
        </section>

        <section className={`bg-[#0f1a45] text-white ${pad}`}>
          <div className="mx-auto max-w-[1200px]">
            <h2 className={`${h2} max-w-[820px]`}>When an artist sells through us, most of it is theirs</h2>
            <p className="mt-5 max-w-[600px] text-[18px] leading-[1.65] text-white/85">Of every ₹100 you spend on their work:</p>
            <div className="mt-8 md:mt-10">
              <ArtistShare />
            </div>
            <ul className="mt-14 grid gap-10 md:mt-20 md:grid-cols-3 md:gap-12">
              {PROMISES.map(({ title, text }) => (
                <li key={title}>
                  <h3 className="font-display text-[26px] leading-tight md:text-[30px]">{title}</h3>
                  <p className="mt-3 text-[16px] leading-[1.65] text-white/80">{text}</p>
                </li>
              ))}
            </ul>
            <p className="mt-12 text-[17px]">
              Do you paint?{" "}
              <Link href="/sell-paintings" className="inline-flex min-h-[44px] items-center font-semibold text-[#ffb238] underline underline-offset-4">Sell your work with us</Link>
            </p>
          </div>
        </section>

        <section className={pad}>
          <div className="mx-auto max-w-[1200px]">
            <h2 className={`${h2} max-w-[720px]`}>Rajkot, April 2026</h2>
            <p className="mt-5 max-w-[620px] text-[18px] leading-[1.65] text-[#4a5170]">
              We showed our paintings at the Trishakti art exhibition in Gujarat. Visitors could stand close enough to see the brushwork.
            </p>
            <div className="mt-10 grid grid-cols-2 gap-4 md:mt-14 md:gap-6 lg:grid-cols-12">
              <figure className="col-span-2 lg:col-span-12">
                <Image src="/about/exhibition.webp" alt="Three visitors studying paintings on the gallery wall" width={1280} height={505} sizes="(max-width: 1200px) 100vw, 1200px" className="h-[240px] w-full rounded-[4px] object-cover object-[30%_50%] sm:h-auto" />
              </figure>
              <figure className="lg:col-span-6">
                <Image src="/about/press-samay-mirror.webp" alt="Samay Mirror newspaper report on the exhibition, in Gujarati" width={900} height={730} sizes="(max-width: 1023px) 46vw, 588px" className="aspect-[5/4] w-full rounded-[4px] border border-[#0f1a45]/20 object-cover object-top" />
                <figcaption className="mt-2 text-[14px] text-[#4a5170]">Samay Mirror</figcaption>
              </figure>
              <figure className="lg:col-span-6">
                <Image src="/about/press-bhavena-news.webp" alt="Bhavena News report showing artworks from the exhibition, in Gujarati" width={800} height={1132} sizes="(max-width: 1023px) 46vw, 588px" className="aspect-[5/4] w-full rounded-[4px] border border-[#0f1a45]/20 object-cover object-top" />
                <figcaption className="mt-2 text-[14px] text-[#4a5170]">Bhavena News, 29 March 2026</figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section className={`bg-[#ffe3c2] ${pad}`}>
          <div className="mx-auto max-w-[1200px]">
            <div className="grid gap-12 md:grid-cols-2 md:gap-16">
              {REVIEWS.map(({ name, place, text }) => (
                <figure key={name}>
                  <blockquote className="font-display text-[24px] leading-[1.38] md:text-[32px]">&ldquo;{text}&rdquo;</blockquote>
                  <figcaption className="mt-5 text-[16px] text-[#3d3a4f]">{name}, {place}</figcaption>
                </figure>
              ))}
            </div>
            <Link href="/reviews" className="mt-10 inline-flex min-h-[44px] items-center gap-2 text-[16px] font-semibold underline underline-offset-4">
              <Star className="h-[18px] w-[18px] fill-[#e08a00] text-[#e08a00]" aria-hidden="true" />
              Rated 4.9 on Google. Read the reviews
            </Link>
          </div>
        </section>

        <section className={`bg-[#1f3aa8] text-white ${pad}`}>
          <div className="mx-auto flex max-w-[1200px] flex-col gap-9 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="max-w-[720px] text-balance font-display text-[40px] leading-[1.05] md:text-[72px]">Come and see them for yourself</h2>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <Link href="/contact-us#visit" className="app-press inline-flex min-h-[56px] items-center justify-center rounded-[12px] bg-[#ffb238] px-7 text-[16px] font-semibold text-[#0f1a45] transition-colors hover:bg-[#ffc56a]">Plan a visit to Pune</Link>
              <Link href="/shop" className="app-press inline-flex min-h-[56px] items-center justify-center gap-2 rounded-[12px] border border-white/55 px-7 text-[16px] font-semibold transition-colors hover:bg-white/10">
                Shop online
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
