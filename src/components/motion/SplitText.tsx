"use client";

import { motion } from "motion/react";
import type { ElementType } from "react";
import { cn } from "@/lib/utils";

export interface SplitTextProps {
  text: string;
  /** Trailing part of `text` rendered as a gradient italic emphasis (e.g. "Enduring Businesses."). */
  emphasis?: string;
  /** Classes of the emphasised words (defaults to the light gradient used on navy). */
  emphasisClassName?: string;
  /** Heading level or element to render. */
  as?: ElementType;
  className?: string;
  /** Seconds before the first word starts. */
  delay?: number;
  /** Animate when scrolled into view instead of on mount. */
  inView?: boolean;
}

const rise = [0.2, 0.75, 0.15, 1] as const;

/**
 * Words slide up from behind a mask one after another (hero titles).
 * Screen readers get the full sentence via `aria-label`; the word spans are hidden from them.
 */
export function SplitText({
  text,
  emphasis,
  emphasisClassName = "em-grad",
  as: Tag = "h1",
  className,
  delay = 0.08,
  inView = false,
}: SplitTextProps) {
  const full = text.replace(/\s+/g, " ").trim();
  const head = emphasis && full.endsWith(emphasis) ? full.slice(0, -emphasis.length).trim() : full;
  const words = [
    ...head.split(" ").filter(Boolean).map((w) => ({ w, em: false })),
    ...(emphasis && head !== full ? emphasis.split(" ").filter(Boolean).map((w) => ({ w, em: true })) : []),
  ];
  const trigger = inView ? { whileInView: "visible", viewport: { once: true, margin: "-40px" } } : { animate: "visible" };
  return (
    <Tag className={className} aria-label={full}>
      <motion.span
        aria-hidden
        className="block"
        initial="hidden"
        {...trigger}
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.065, delayChildren: delay } } }}
      >
        {words.map(({ w, em }, i) => {
          // No space after an elided article ("d'", "l'") so it sticks to the next word.
          const glued = /['’]$/.test(w);
          return (
            <span key={i}>
              <span className="-mx-[.04em] -mb-[.24em] inline-block overflow-hidden px-[.04em] pb-[.24em] align-bottom">
                <motion.span
                  // Extra bottom padding keeps descenders inside the gradient clip of the emphasis.
                  className={cn("inline-block", em && cn("-mb-[.2em] pb-[.2em]", emphasisClassName))}
                  variants={{ hidden: { y: "105%" }, visible: { y: 0, transition: { duration: 0.9, ease: rise } } }}
                >
                  {w}
                </motion.span>
              </span>
              {i < words.length - 1 && !glued ? " " : null}
            </span>
          );
        })}
      </motion.span>
    </Tag>
  );
}
