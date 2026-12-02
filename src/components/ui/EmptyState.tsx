import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Dashed placeholder for empty lists and not-yet-published content. */
export function EmptyState({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-xl border border-dashed border-sand-200 bg-white/60 p-8 text-center text-charcoal-500", className)}>
      {children}
    </div>
  );
}
