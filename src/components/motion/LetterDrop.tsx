"use client";

import { motion, type Variants } from "motion/react";
import { Fragment, type ElementType, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A run of text (optionally styled) or an inline element such as a photo pill. */
export type LetterSegment = { text: string; className?: string } | { node: ReactNode; label?: string };

export interface LetterDropProps {
  segments: LetterSegment[];
  as?: ElementType;
  className?: string;
}

const letter: Variants = {
  hidden: { opacity: 0, y: "-0.6em", rotate: -6 },
  visible: {
    opacity: 1,
    y: 0,
    rotate: 0,
    transition: { opacity: { duration: 0.5, ease: [0.16, 1, 0.3, 1] }, default: { duration: 0.6, ease: [0.34, 1.56, 0.64, 1] } },
  },
};

/**
 * Letters fall into place one by one when the line scrolls into view (closing statement).
 * Inline elements (photos) drop in sequence with the letters. Words never break apart.
 */
export function LetterDrop({ segments, as: Tag = "p", className }: LetterDropProps) {
  const label = segments
    .map((s) => ("text" in s ? s.text : (s.label ?? "")))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  return (
    <Tag className={className} aria-label={label}>
      <motion.span
        aria-hidden
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-40px" }}
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.035 } } }}
      >
        {segments.map((segment, si) => {
          if ("node" in segment)
            return (
              <Fragment key={si}>
                {" "}
                <motion.span variants={letter} className="inline-block">
                  {segment.node}
                </motion.span>{" "}
              </Fragment>
            );
          const words = segment.text.trim().split(/\s+/).filter(Boolean);
          return (
            <Fragment key={si}>
              {words.map((word, wi) => (
                <Fragment key={wi}>
                  <span className={cn("inline-block whitespace-nowrap", segment.className)}>
                    {[...word].map((ch, ci) => (
                      <motion.span key={ci} variants={letter} className="inline-block">
                        {ch}
                      </motion.span>
                    ))}
                  </span>
                  {wi < words.length - 1 ? " " : null}
                </Fragment>
              ))}
            </Fragment>
          );
        })}
      </motion.span>
    </Tag>
  );
}
