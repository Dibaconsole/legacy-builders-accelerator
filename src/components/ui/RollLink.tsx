import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Diagonal arrow ↗ used in round badges. */
export function ArrowIcon({ size = 15, className }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={className}
    >
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

const tones = {
  blue: { base: "bg-forest-800 text-white hover:bg-forest-700", badge: "bg-white text-forest-800" },
  white: { base: "bg-white text-forest-600 hover:bg-forest-50", badge: "bg-forest-800 text-white" },
  glass: {
    base: "border border-white/20 bg-white/[.08] text-white backdrop-blur-[10px] hover:bg-white/15",
    badge: "bg-white/15 text-white",
  },
  ghost: { base: "border border-forest-100 bg-transparent text-forest-800 hover:bg-forest-50", badge: "bg-forest-50 text-forest-800" },
} as const;

export type RollTone = keyof typeof tones;

export interface RollLinkProps extends Omit<ComponentProps<typeof Link>, "children"> {
  label: string;
  tone?: RollTone;
  size?: "md" | "sm";
}

/**
 * Signature call-to-action: pill whose label rolls up on hover and whose round ↗ badge
 * turns 45°. The duplicated label is hidden from assistive technologies.
 */
export function RollLink({ label, tone = "blue", size = "md", className, ...props }: RollLinkProps) {
  const t = tones[tone];
  return (
    <Link
      className={cn(
        "group/roll inline-flex items-center gap-3 rounded-full font-semibold leading-[1.2] transition-[background,transform,box-shadow] duration-300 active:scale-[.97]",
        size === "md" ? "py-2 pl-[1.35rem] pr-[.55rem] text-[.98rem]" : "py-1 pl-4 pr-1.5 text-sm",
        t.base,
        className,
      )}
      {...props}
    >
      <span className="inline-grid h-[1.2em] overflow-hidden">
        <span className="[grid-area:1/1] transition-transform duration-[450ms] ease-[var(--ease-rise)] group-hover/roll:-translate-y-[110%] group-focus-visible/roll:-translate-y-[110%] motion-reduce:transition-none">
          {label}
        </span>
        <span
          aria-hidden
          className="translate-y-[110%] [grid-area:1/1] transition-transform duration-[450ms] ease-[var(--ease-rise)] group-hover/roll:translate-y-0 group-focus-visible/roll:translate-y-0 motion-reduce:transition-none"
        >
          {label}
        </span>
      </span>
      <RoundArrow className={cn(size === "sm" && "!h-7 !w-7", t.badge, "group-hover/roll:rotate-45 group-focus-visible/roll:rotate-45")} />
    </Link>
  );
}

/** Round badge with the ↗ arrow; rotates when its `group` parent is hovered (add the hover class). */
export function RoundArrow({ className, size = 15 }: { className?: string; size?: number }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-grid h-[2.15rem] w-[2.15rem] flex-none place-items-center rounded-full transition-transform duration-[450ms] ease-[var(--ease-rise)]",
        className,
      )}
    >
      <ArrowIcon size={size} />
    </span>
  );
}
