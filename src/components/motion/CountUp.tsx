"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";

export interface CountUpProps {
  /** Final value (numeric string or number). */
  value: number | string;
  /** Duration in seconds. */
  duration?: number;
  className?: string;
}

/**
 * Counts from 0 to `value` with an ease-out curve the first time it scrolls into view.
 * Renders the final value on the server and when reduced motion is requested.
 */
export function CountUp({ value, duration = 1.4, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -40px 0px" });
  const reduce = useReducedMotion();
  const target = Number(value);

  useEffect(() => {
    const node = ref.current;
    if (!inView || !node || reduce || !Number.isFinite(target)) return;
    const controls = animate(0, target, {
      duration,
      ease: [0.33, 1, 0.68, 1], // easeOutCubic, as in the standalone
      onUpdate: (v) => {
        node.textContent = String(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [inView, reduce, target, duration]);

  return (
    <span ref={ref} className={className}>
      {String(value)}
    </span>
  );
}
