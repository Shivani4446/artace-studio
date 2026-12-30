"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { REVIEWS, TOPICS, type Review, type TopicId } from "@/lib/reviews/content";

/** Splits a review around the phrases to highlight. */
const splitQuote = (text: string, phrases: string[]) => {
  const parts: { text: string; marked: boolean }[] = [];
  let rest = text;
  for (const phrase of phrases) {
    const at = rest.indexOf(phrase);
    if (at < 0) continue;
    parts.push({ text: rest.slice(0, at), marked: false }, { text: phrase, marked: true });
    rest = rest.slice(at + phrase.length);
  }
  return [...parts, { text: rest, marked: false }];
};

function Quote({ review, topic, still }: { review: Review; topic: TopicId; still: boolean }) {
  const phrases = review.marks[topic] ?? [];
  const hit = phrases.length > 0;
  return (
    <motion.li
      layout={still ? false : "position"}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      data-match={hit}
      className={hit ? "py-7 first:pt-0 md:py-9" : "py-5 text-[#52665d]"}
    >
      <figure>
        <blockquote className={hit ? "font-display text-[25px] leading-[1.42] md:text-[36px] md:leading-[1.36]" : "text-[17px] leading-[1.6]"}>
          &ldquo;
          {splitQuote(review.text, phrases).map((part, index) =>
            part.marked ? (
              <motion.mark
                key={`${topic}-${index}`}
                initial={still ? false : { backgroundSize: "0% 100%" }}
                animate={{ backgroundSize: "100% 100%" }}
                transition={{ duration: 0.6, delay: 0.25, ease: "easeOut" }}
                className="box-decoration-clone bg-transparent bg-[linear-gradient(#ffb3cf,#ffb3cf)] bg-no-repeat px-[0.1em] text-inherit"
              >
                {part.text}
              </motion.mark>
            ) : (
              <Fragment key={`${topic}-${index}`}>{part.text}</Fragment>
            )
          )}
          &rdquo;
        </blockquote>
        <figcaption className={hit ? "mt-4 text-[16px]" : "mt-1.5 text-[15px]"}>
          <span className="font-semibold">{review.name}</span>
          {review.place && `, ${review.place}`}
          {review.painting && (
            <>
              {" "}on{" "}
              <Link href={`/shop/${review.painting.slug}`} className="underline underline-offset-4">{review.painting.name}</Link>
            </>
          )}
        </figcaption>
      </figure>
    </motion.li>
  );
}

export default function ReviewWall() {
  const [topicId, setTopicId] = useState<TopicId>("quality");
  const still = useReducedMotion() ?? false;
  const topic = TOPICS.find(({ id }) => id === topicId)!;
  const matches = REVIEWS.filter(({ marks }) => marks[topicId]);
  const others = REVIEWS.filter(({ marks }) => !marks[topicId]);

  return (
    <div className="lg:grid lg:grid-cols-[360px_1fr] lg:gap-20 xl:gap-28">
      <div className="lg:sticky lg:top-[calc(var(--app-header-h,139px)+32px)] lg:self-start">
        <div role="group" aria-label="Pick what you're unsure about" className="flex flex-wrap gap-2 lg:flex-col lg:gap-0">
          {TOPICS.map(({ id, question }) => {
            const active = id === topicId;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setTopicId(id)}
                className={`min-h-[46px] rounded-[8px] px-3.5 text-left text-[15px] font-semibold transition-colors lg:min-h-[54px] lg:px-4 lg:text-[18px] ${
                  active ? "bg-[#ffb3cf] text-[#0d3b2e]" : "bg-[#e9f1ed] text-[#0d3b2e] hover:bg-[#d8e6df] lg:bg-transparent"
                }`}
              >
                {question}
              </button>
            );
          })}
        </div>
        <div aria-live="polite" className="mt-6 border-t border-[#0d3b2e]/20 pt-5 lg:px-4">
          <p className="text-[16px] leading-[1.6]">
            <span className="font-semibold">{matches.length} of these {REVIEWS.length} reviews {matches.length === 1 ? "speaks" : "speak"} to this.</span>{" "}
            {topic.answer}
          </p>
          <Link href={topic.link.href} className="mt-1 inline-flex min-h-[44px] items-center gap-2 text-[16px] font-semibold underline underline-offset-4">
            {topic.link.label}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <ul className="mt-10 divide-y divide-[#0d3b2e]/15 lg:mt-0">
        {[...matches, ...others].map((review) => (
          <Quote key={review.id} review={review} topic={topicId} still={still} />
        ))}
      </ul>
    </div>
  );
}
