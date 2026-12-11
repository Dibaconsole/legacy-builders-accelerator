import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { Tone } from "@/model/common";

const tones: Record<Tone, string> = {
  neutral: "bg-sand-100 text-charcoal-700",
  green: "bg-ok-bg text-ok",
  gold: "bg-forest-50 text-forest-600",
  red: "bg-err-bg text-err",
  blue: "bg-forest-100 text-forest-600",
  warn: "bg-warn-bg text-warn",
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
