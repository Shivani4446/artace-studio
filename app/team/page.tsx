import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import OrderJourney from "@/components/team/OrderJourney";
import PageSpeed from "@/components/team/PageSpeed";
import ScrollPortrait from "@/components/team/ScrollPortrait";
import TeamTriptych from "@/components/team/TeamTriptych";
import VarnishPainting from "@/components/team/VarnishPainting";
import { getAllArtists } from "@/lib/artists/directory";
import { generatePersonSchema } from "@/lib/schema";
import { buildSiteUrl } from "@/lib/site";
import { PEOPLE, SAHIL_WORKS, SAMPADAA_WORKS, getPerson, type PersonId, type Work } from "@/lib/team/content";

export const runtime = "edge";
export const revalidate = 300;

const TITLE = "Our Team | The People Behind Artace Studio, Pune";
const DESCRIPTION =
  "Meet the team behind Artace Studio: founder Sampadaa Mahalley, her son and co-founder Sahil, and Tech Head Shivani Sank. See the art they make and what each one looks after.";
const URL = buildSiteUrl("/team");
const OG_IMAGE = buildSiteUrl("/team/og.webp");

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, type: "website", images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Portraits of Sampadaa Mahalley, Sahil Mahalley and Shivani Sank, part painted and part in pencil" }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [OG_IMAGE] },
};

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "AboutPage", "@id": `${URL}#webpage`, url: URL, name: "The team behind Artace Studio", description: DESCRIPTION, about: { "@id": `${buildSiteUrl("/")}#organization` } },
    ...PEOPLE.map(({ id, name, role, schemaBio, linkedin }) =>
      generatePersonSchema({ name, jobTitle: role, image: buildSiteUrl(`/team/${id}.webp`), description: schemaBio, sameAs: [linkedin] })
    ),
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: buildSiteUrl("/") },
        { "@type": "ListItem", position: 2, name: "Team", item: URL },
      ],
    },
  ],
};

const h2 = "text-balance font-display text-[36px] leading-[1.08] md:text-[60px]";
const pad = "px-4 py-16 sm:px-6 md:px-12 md:py-28";
const textLink = "inline-flex min-h-[44px] items-center gap-2 text-[16px] font-semibold underline underline-offset-4";

/** Opening half of a person's chapter: portrait on one side, their layer on the other. */
function Chapter({ id, line, flip, children }: { id: PersonId; line: string; flip?: boolean; children: React.ReactNode }) {
  const { name, role, layer, linkedin } = getPerson(id);
  return (
    <div className="lg:grid lg:grid-cols-2">
      <ScrollPortrait person={id} className={`aspect-[0.8] sm:aspect-[5/4] lg:aspect-auto lg:min-h-[820px] ${flip ? "lg:order-2" : ""}`} />
      <div className="px-4 py-14 sm:px-6 md:px-12 md:py-24 lg:flex lg:flex-col lg:justify-center lg:px-16 xl:px-24">
        <h2 className="font-display text-[54px] leading-[0.98] md:text-[88px]">{layer}</h2>
        <p className="mt-5 max-w-[480px] text-balance text-[22px] leading-[1.4] md:text-[26px]">{line}</p>
        <div className="mt-10 border-t border-current/30 pt-7">
          <h3 className="font-display text-[30px] leading-tight md:text-[36px]">{name}</h3>
          <div className="mt-1 text-[17px] font-semibold">{role}</div>
          <div className="mt-4 max-w-[500px] space-y-4 text-[18px] leading-[1.65]">{children}</div>
          <a href={linkedin} target="_blank" rel="noopener noreferrer" className={`mt-4 ${textLink}`}>
            {name.split(" ")[0]} on LinkedIn
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}

function WorkCard({ work, sizes, className = "" }: { work: Work; sizes: string; className?: string }) {
  return (
    <Link href={work.href} className={`group block ${className}`}>
      <Image src={work.image} alt={work.alt} width={work.width} height={work.height} sizes={sizes} className="h-auto w-full rounded-[2px] shadow-[0_26px_44px_-22px_rgba(0,0,0,0.6)] transition-transform duration-500 group-hover:-translate-y-1.5 motion-reduce:transition-none" />
      <span className="mt-4 block text-[16px] font-semibold underline-offset-4 group-hover:underline">{work.name}</span>
    </Link>
  );
}

export default async function TeamPage() {
  const founders = new Set(["sampadaa-mahalley", "sahil-mahalley"]);
  const artists = (await getAllArtists().catch(() => [])).filter(({ slug }) => !founders.has(slug)).slice(0, 6);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <main className="bg-white text-[#2b2c38]">
        <section className="px-4 pb-14 pt-9 sm:px-6 md:px-12 md:pb-20 md:pt-12">
          <div className="mx-auto max-w-[1376px]">
            <div className="lg:grid lg:grid-cols-[1.5fr_1fr] lg:items-end lg:gap-16">
              <h1 className="text-balance font-display text-[40px] leading-[1.05] md:text-[72px]">The team behind Artace Studio</h1>
              <p className="mt-4 max-w-[440px] text-[18px] leading-[1.6] text-[#50525f] md:text-[20px] lg:mt-0 lg:pb-2">
                A mother, her son and the engineer who holds it all together. We begin the way a painting does, in pencil.
              </p>
            </div>
            <div className="mt-7 md:mt-10"><TeamTriptych /></div>
          </div>
        </section>

        <section id="sampadaa" className="bg-[#ffa090] text-[#3b1018]">
          <Chapter id="sampadaa" line="A painting starts with one line, and everything after it follows. Ours was hers.">
            <p>Sampadaa founded Artace Studio in 2010, with her son, to bring meaningful art into more homes. She sets its creative direction, brings artists in, and looks after how each customer is treated.</p>
            <p>She also runs <Link href="/samora" className="font-semibold underline underline-offset-4">Samora</Link>, our handmade home brand.</p>
          </Chapter>
          <div className={pad}>
            <div className="mx-auto max-w-[1280px]">
              <h3 className="max-w-[640px] text-balance font-display text-[32px] leading-[1.12] md:text-[48px]">She makes art of her own, too</h3>
              <div className="mt-10 grid grid-cols-2 items-end gap-x-5 gap-y-10 md:mt-14 md:grid-cols-[1fr_1.25fr_1fr] md:gap-10">
                {SAMPADAA_WORKS.map((work, index) => (
                  <WorkCard key={work.href} work={work} sizes="(max-width: 767px) 90vw, 440px" className={index === 1 ? "max-md:order-first max-md:col-span-2" : ""} />
                ))}
              </div>
              <Link href="/artists/sampadaa-mahalley" className={`mt-8 ${textLink}`}>
                See all of Sampadaa&apos;s work
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        <section id="sahil" className="bg-[#1f4229] text-white">
          <Chapter id="sahil" flip line="Colour is what reaches you first. It's how a drawing gets across a room.">
            <p>Sahil started the studio with his mother. He looks after everything between you and the painting: how you find it, how you picture it at home, and how you order it.</p>
            <p>He works to make buying handmade art feel simple and open, even if you&apos;ve never done it before.</p>
          </Chapter>
          <div className={pad}>
            <div className="mx-auto grid max-w-[1280px] gap-12 md:grid-cols-[1fr_1.35fr] md:items-start md:gap-16">
              <div>
                <WorkCard work={SAHIL_WORKS[0]} sizes="(max-width: 767px) 92vw, 520px" />
                <figure className="mt-7 border-t border-white/30 pt-6">
                  <blockquote className="font-display text-[24px] leading-[1.35] md:text-[28px]">&ldquo;Best Ganesha painting I bought! The detail and strokes really are finest&rdquo;</blockquote>
                  <figcaption className="mt-3 text-[16px] text-white/85">Neelam Desai, who bought this one</figcaption>
                </figure>
              </div>
              <div className="max-md:order-first md:pt-4">
                <h3 className="text-balance font-display text-[32px] leading-[1.12] md:text-[48px]">He paints, and he takes a camera to the ghats</h3>
                <div className="mt-8 md:mt-12"><WorkCard work={SAHIL_WORKS[1]} sizes="(max-width: 767px) 92vw, 700px" /></div>
                <Link href="/artists/sahil-mahalley" className={`mt-6 ${textLink}`}>
                  See Sahil&apos;s work
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="shivani" className="bg-[#a9c8f7] text-[#10234d]">
          <Chapter id="shivani" line="It goes on last and it's clear, so you look straight through it. It protects everything underneath.">
            <p>Shivani leads technology. She builds the systems behind browsing, search and checkout, and keeps them quick and dependable.</p>
          </Chapter>
          <div className={`${pad} border-t border-[#10234d]/20`}>
            <div className="mx-auto grid max-w-[1280px] items-center gap-12 md:grid-cols-2 md:gap-20">
              <div className="max-w-[560px]"><VarnishPainting /></div>
              <PageSpeed />
            </div>
          </div>
        </section>

        <section className={pad}>
          <div className="mx-auto max-w-[1280px]">
            <h2 className={`${h2} max-w-[820px]`}>Who&apos;s looking after you, and when</h2>
            <div className="mt-8 md:mt-20"><OrderJourney /></div>
          </div>
        </section>

        <section className={`bg-[#2b2c38] text-white ${pad}`}>
          <div className="mx-auto max-w-[1280px]">
            <h2 className={`${h2} max-w-[860px]`}>And 100+ artists, who are the reason for all of it</h2>
            {artists.length > 0 && (
              <ul className="mt-10 border-t border-white/25 md:mt-16">
                {artists.map(({ slug, name, tagline }) => (
                  <li key={slug} className="border-b border-white/25">
                    <Link href={`/artists/${slug}`} className="group grid gap-1 py-6 md:grid-cols-[1fr_1.1fr_24px] md:items-center md:gap-10">
                      <span className="font-display text-[30px] leading-tight transition-transform duration-500 group-hover:translate-x-3 motion-reduce:transition-none md:text-[44px]">{name}</span>
                      <span className="line-clamp-2 text-[17px] leading-[1.55] text-white/80">{tagline}</span>
                      <ArrowRight className="hidden h-6 w-6 md:block" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/artists" className={`mt-6 ${textLink}`}>Meet our artists</Link>
          </div>
        </section>

        <section className={pad}>
          <div className="mx-auto grid max-w-[1280px] gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-20">
            <Link href="/sell-paintings" className="group relative flex aspect-[5/4] items-center justify-center border-[10px] border-[#e4e6eb] bg-[#fbfaf8] bg-[repeating-linear-gradient(0deg,rgba(43,44,56,0.045)_0_1px,transparent_1px_4px),repeating-linear-gradient(90deg,rgba(43,44,56,0.045)_0_1px,transparent_1px_4px)] shadow-[0_30px_50px_-28px_rgba(43,44,56,0.55)]">
              <span className="text-center">
                <span className="block font-display text-[34px] leading-tight md:text-[46px]">Do you paint?</span>
                <span className="mt-3 inline-flex min-h-[44px] items-center gap-2 text-[17px] font-semibold underline underline-offset-4">
                  This one&apos;s for you
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </span>
            </Link>
            <div>
              <h2 className={h2}>Come and meet us in Pune</h2>
              <p className="mt-5 max-w-[500px] text-[18px] leading-[1.65] text-[#50525f]">See the paintings up close. Call first, so we can keep time for you.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/contact-us#visit" className="app-press inline-flex min-h-[56px] items-center justify-center rounded-[12px] bg-[#2b2c38] px-7 text-[16px] font-semibold text-white transition-colors hover:bg-[#41434f]">Plan a visit</Link>
                <Link href="/shop" className="app-press inline-flex min-h-[56px] items-center justify-center rounded-[12px] border border-[#2b2c38]/50 px-7 text-[16px] font-semibold transition-colors hover:border-[#2b2c38]">See the paintings</Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
