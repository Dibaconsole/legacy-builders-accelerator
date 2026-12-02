import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TimelineEntry {
  id: string;
  meta: ReactNode;
  content: ReactNode;
}

/** Vertical history list with a left rule (status history, versions). */
export function Timeline({ entries, className, compact }: { entries: TimelineEntry[]; className?: string; compact?: boolean }) {
  return (
    <ol className={cn("space-y-2 border-l-2 border-sand-200 text-sm", compact ? "pl-3" : "pl-4", className)}>
      {entries.map((entry) => (
        <li key={entry.id} className="relative">
          <span aria-hidden className={cn("absolute top-1.5 h-2 w-2 rounded-full bg-gold-500 ring-2 ring-white", compact ? "-left-[17px]" : "-left-[21px]")} />
          <span className="text-charcoal-500">{entry.meta}</span>
          {entry.content}
        </li>
      ))}
    </ol>
  );
}
