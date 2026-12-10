"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface DrawPath {
  d: string;
  width: number;
  /** Seconds before this line starts drawing. */
  delay?: number;
}

export interface DrawPathsProps {
  paths: DrawPath[];
  color?: string;
  className?: string;
  viewBox?: string;
}

/** Decorative SVG lines drawn progressively (hero background). */
export function DrawPaths({ paths, color = "#b8955a", className, viewBox = "0 0 800 400" }: DrawPathsProps) {
  return (
    <svg aria-hidden className={cn("absolute inset-0 h-full w-full", className)} preserveAspectRatio="none" viewBox={viewBox}>
      {paths.map((p) => (
        <motion.path
          key={p.d}
          d={p.d}
          stroke={color}
          strokeWidth={p.width}
          fill="none"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.4, delay: 0.3 + (p.delay ?? 0), ease: [0.16, 1, 0.3, 1] }}
        />
      ))}
    </svg>
  );
}
