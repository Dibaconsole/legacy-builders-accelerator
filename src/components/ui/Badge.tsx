import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Tone } from "@/model/common";

const tones: Record<Tone, string> = {
  neutral: "bg-sand-100 text-charcoal-700",
  green: "bg-forest-100 text-forest-800",
  gold: "bg-gold-100 text-gold-700",
  red: "bg-red-50 text-red-700",
  blue: "bg-sky-50 text-sky-800",
};

export interface BadgeProps {
  tone?: Tone;
  children: ReactNode;
  className?: string;
  /** Small leading dot (status indicator). */
  dot?: boolean;
}

/** Pill-shaped status indicator. */
export function Badge({ tone = "neutral", children, className, dot }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold",
        tones[tone],
        className,
      )}
    >
      {dot && <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />}
      {children}
    </span>
  );
}
