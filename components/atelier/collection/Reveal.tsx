"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  /** Delay in ms, for staggering siblings. */
  delay?: number;
  /** "rise" fades up; "fade" only fades; "line" draws a rule from the left. */
  variant?: "rise" | "fade" | "line";
  className?: string;
  as?: "div" | "section" | "li" | "span";
};

/**
 * Slow, one-time scroll reveal for the Atelier page. Animates opacity and
 * transform only. Content is visible without JavaScript (the hidden state is
 * applied only after hydration) and for prefers-reduced-motion users (see
 * .atelier-reveal in globals.css).
 */
export default function Reveal({ children, delay = 0, variant = "rise", className = "", as = "div" }: Props) {
  const ref = useRef<HTMLElement | null>(null);
  const [state, setState] = useState<"static" | "waiting" | "shown">("static");

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    // Already on screen at load (e.g. the hero): reveal on the next frame so
    // the transition still plays.
    setState("waiting");
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setState("shown");
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const Tag = as;
  return (
    <Tag
      ref={ref as never}
      data-reveal={state}
      data-variant={variant}
      className={`atelier-reveal ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </Tag>
  );
}
