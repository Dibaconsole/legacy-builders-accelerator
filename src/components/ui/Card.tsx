import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type CardProps = ComponentProps<"div"> & {
  /** Tighter padding (stat tiles). */
  compact?: boolean;
};

/** White rounded surface: the base container of every screen. */
export function Card({ className, compact, ...props }: CardProps) {
  return (
    <div
      className={cn("rounded-[18px] border border-sand-200 bg-white shadow-card", compact ? "p-5" : "p-6", className)}
      {...props}
    />
  );
}

export function CardTitle({ className, as: Tag = "h2", ...props }: ComponentProps<"h2"> & { as?: "h2" | "h3" }) {
  return <Tag className={cn("text-xl font-semibold text-forest-900", className)} {...props} />;
}

export interface StatCardProps {
  label: string;
  value: ReactNode;
  hint?: string;
  className?: string;
}

/** KPI tile: small uppercase label, large serif value, optional hint. */
export function StatCard({ label, value, hint, className }: StatCardProps) {
  return (
    <Card compact className={className}>
      <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">{label}</p>
      <div className="mt-2 font-display text-3xl font-semibold text-forest-800">{value}</div>
      {hint && <p className="mt-1 text-xs text-charcoal-500">{hint}</p>}
    </Card>
  );
}
