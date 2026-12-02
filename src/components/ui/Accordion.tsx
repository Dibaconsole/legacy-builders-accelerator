"use client";

import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface DisclosureProps {
  summary: ReactNode;
  children: ReactNode;
  defaultOpen?: boolean;
  /** Controlled mode. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  summaryClassName?: string;
  contentClassName?: string;
  /** Hide the chevron (e.g. when the summary carries its own status badge). */
  hideIcon?: boolean;
  id?: string;
}

/**
 * Animated replacement for <details>: button + region with height transition.
 * Used for FAQ items, curriculum deliverables, sprint deliverables, guidance…
 */
export function Disclosure({
  summary,
  children,
  defaultOpen = false,
  open: openProp,
  onOpenChange,
  className,
  summaryClassName,
  contentClassName,
  hideIcon,
  id,
}: DisclosureProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = openProp ?? inner;
  const regionId = useId();
  const toggle = () => {
    setInner(!open);
    onOpenChange?.(!open);
  };
  return (
    <div id={id} className={className}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={regionId}
        onClick={toggle}
        className={cn("flex w-full cursor-pointer items-center justify-between gap-3 text-left", summaryClassName)}
      >
        <span className="min-w-0 flex-1">{summary}</span>
        {!hideIcon && (
          <ChevronDown aria-hidden className={cn("h-4 w-4 flex-none text-charcoal-500 transition-transform duration-200", open && "rotate-180")} />
        )}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={regionId}
            role="region"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className={contentClassName}>{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export interface AccordionItem {
  id: string;
  title: ReactNode;
  content: ReactNode;
}

/** Bordered list of disclosures (FAQ style). */
export function Accordion({ items, className }: { items: AccordionItem[]; className?: string }) {
  return (
    <div className={cn("divide-y divide-sand-200 rounded-xl border border-sand-200 bg-white", className)}>
      {items.map((item) => (
        <Disclosure
          key={item.id}
          summary={<span className="font-semibold text-forest-900">{item.title}</span>}
          summaryClassName="px-6 py-4"
          contentClassName="px-6 pb-4 leading-relaxed text-charcoal-700"
        >
          {item.content}
        </Disclosure>
      ))}
    </div>
  );
}
