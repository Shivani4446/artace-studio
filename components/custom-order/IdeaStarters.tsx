"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { IDEAS, STYLES } from "@/lib/custom-order/content";
import { useBrief } from "./BriefProvider";

/** What people commission, each one tap from a started brief. */
export default function IdeaStarters() {
  const { applyIdea } = useBrief();
  return (
    <section id="ideas" className="px-4 py-14 sm:px-6 md:px-12 md:py-24">
      <div className="mx-auto max-w-[1200px]">
        <h2 className="max-w-[680px] font-display text-[30px] leading-[1.1] md:text-[46px]">
          Six good reasons to have a painting made
        </h2>
        <ul className="mt-9 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
          {IDEAS.map((idea, index) => {
            const style = STYLES.find((item) => item.id === idea.style) ?? STYLES[0];
            return (
              // Slides only: the text stays visible even if the animation never runs.
              <motion.li
                key={idea.title}
                initial={{ y: 32 }}
                whileInView={{ y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.55, delay: (index % 3) * 0.08, ease: "easeOut" }}
                className="group flex flex-col"
              >
                <span className="relative block aspect-[4/3] overflow-hidden rounded-[16px] bg-[#e4ddd0]">
                  <Image
                    src={style.image}
                    alt={style.alt}
                    fill
                    sizes="(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 385px"
                    className="object-cover object-[50%_30%] transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  />
                </span>
                <h3 className="mt-4 font-display text-[22px] leading-tight">{idea.title}</h3>
                <p className="mt-2 text-[15px] leading-[1.6] text-[#595959]">{idea.text}</p>
                <div className="mt-auto flex flex-wrap items-center gap-x-5 pt-2 text-[15px]">
                  <button
                    type="button"
                    onClick={() => applyIdea(idea)}
                    aria-label={`Start with this idea: ${idea.title}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 font-semibold underline underline-offset-4"
                  >
                    Start with this idea
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <Link href={idea.link.href} className="inline-flex min-h-[44px] items-center text-[#595959] hover:text-[#1f1f1f]">
                    {idea.link.label}
                  </Link>
                </div>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
