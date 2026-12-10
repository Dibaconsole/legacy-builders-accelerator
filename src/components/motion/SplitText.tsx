"use client";

import { motion } from "motion/react";
import type { ElementType } from "react";
import { cn } from "@/lib/utils";
import { easeOut } from "./variants";

export interface SplitTextProps {
  text: string;
  /** Heading level or element to render. */
  as?: ElementType;
  className?: string;
  /** Seconds before the first word starts. */
  delay?: number;
  /** Animate when scrolled into view instead of on mount. */
  inView?: boolean;
}

/**
 * Words slide up from behind a mask one after another (hero titles, final call to action).
 * Screen readers get the full sentence via `aria-label`; the word spans are hidden from them.
 */
export function SplitText({ text, as: Tag = "h1", className, delay = 0.12, inView = false }: SplitTextProps) {
  const words = text.trim().split(/\s+/);
  const trigger = inView ? { whileInView: "visible", viewport: { once: true, margin: "-40px" } } : { animate: "visible" };
  return (
    <Tag className={className} aria-label={text}>
      <motion.span
        aria-hidden
        className="block"
        initial="hidden"
        {...trigger}
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.07, delayChildren: delay } } }}
      >
        {words.map((word, i) => (
          <span key={i} className={cn("inline-block overflow-hidden pb-[0.08em] align-bottom", i < words.length - 1 && "mr-[0.25em]")}>
            <motion.span
              className="inline-block"
              variants={{ hidden: { y: "110%" }, visible: { y: 0, transition: { duration: 0.9, ease: easeOut } } }}
            >
              {word}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}
