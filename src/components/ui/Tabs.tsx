"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SegmentItem {
  value: string;
  label: ReactNode;
  /** Render as a link (URL-driven filters). */
  href?: string;
  title?: string;
  lang?: string;
}

export interface SegmentedControlProps {
  items: SegmentItem[];
  value: string;
  onChange?: (value: string) => void;
  "aria-label": string;
  size?: "sm" | "md";
  className?: string;
  /** "group" (toggle buttons, aria-pressed) or "tabs" (tablist semantics). */
  semantics?: "group" | "tabs";
}

/**
 * Pill switcher with a sliding active indicator.
 * Used for the language switcher, the mentor queue filter and tabbed panels.
 */
export function SegmentedControl({
  items,
  value,
  onChange,
  size = "md",
  className,
  semantics = "group",
  ...aria
}: SegmentedControlProps) {
  const layoutId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const onKeyDown = (e: KeyboardEvent) => {
    if (semantics !== "tabs" || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const index = items.findIndex((i) => i.value === value);
    const next = items[(index + (e.key === "ArrowRight" ? 1 : -1) + items.length) % items.length];
    onChange?.(next.value);
    listRef.current?.querySelector<HTMLElement>(`[data-value="${next.value}"]`)?.focus();
  };
  return (
    <div
      ref={listRef}
      role={semantics === "tabs" ? "tablist" : "group"}
      onKeyDown={onKeyDown}
      className={cn("inline-flex rounded-md border border-sand-200 bg-white p-0.5", className)}
      {...aria}
    >
      {items.map((item) => {
        const active = item.value === value;
        const cls = cn(
          "relative rounded font-bold tracking-wide transition-colors",
          size === "sm" ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm",
          active ? "text-white" : "text-charcoal-700 hover:bg-forest-50",
        );
        const content = (
          <>
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded bg-forest-800"
                transition={{ type: "spring", stiffness: 500, damping: 40 }}
              />
            )}
            <span className="relative">{item.label}</span>
          </>
        );
        const a11y =
          semantics === "tabs"
            ? { role: "tab", "aria-selected": active, tabIndex: active ? 0 : -1 }
            : { "aria-pressed": item.href ? undefined : active, "aria-current": item.href && active ? ("page" as const) : undefined };
        return item.href ? (
          <Link
            key={item.value}
            href={item.href}
            data-value={item.value}
            onClick={() => onChange?.(item.value)}
            className={cls}
            title={item.title}
            lang={item.lang}
            {...a11y}
          >
            {content}
          </Link>
        ) : (
          <button
            key={item.value}
            type="button"
            data-value={item.value}
            onClick={() => onChange?.(item.value)}
            className={cls}
            title={item.title}
            lang={item.lang}
            {...a11y}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
}
