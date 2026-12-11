"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export interface ProgressBarProps {
  value: number;
  label?: string;
  size?: "sm" | "md";
  className?: string;
}

/** Rounded progress track; the fill eases to its value on mount and on change. */
export function ProgressBar({ value, label, size = "md", className }: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn("overflow-hidden rounded-full bg-sand-100", size === "sm" ? "h-1.5" : "h-2", className)}
    >
      <motion.div
        className="h-full rounded-full bg-forest-800"
        initial={{ width: 0 }}
        animate={{ width: `${pct}%` }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}

/** Horizontal bar used in admin breakdowns (label · count). */
export function BarRow({ label, count, max }: { label: string; count: number; max: number }) {
  return (
    <li className="text-sm">
      <div className="flex justify-between">
        <span>{label}</span>
        <span className="font-semibold">{count}</span>
      </div>
      <ProgressBar value={(100 * count) / Math.max(1, max)} size="sm" className="mt-1" />
    </li>
  );
}
