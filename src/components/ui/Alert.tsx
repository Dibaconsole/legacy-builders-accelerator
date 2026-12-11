import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export type AlertVariant = "info" | "success" | "error" | "warn";

const variants: Record<AlertVariant, string> = {
  info: "border-forest-100 bg-forest-50 text-forest-600",
  success: "border-[#C7E5C8] bg-ok-bg text-ok",
  error: "border-[#F1C9CD] bg-err-bg text-err",
  warn: "border-[#F2E2B3] bg-warn-bg text-warn",
};

export interface AlertProps {
  variant?: AlertVariant;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
}

/** Inline message banner. Errors are announced immediately (role="alert"). */
export function Alert({ variant = "info", title, children, className }: AlertProps) {
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn("rounded-xl border px-4 py-3 text-sm", variants[variant], className)}
    >
      {title && <p className="font-semibold">{title}</p>}
      {children}
    </div>
  );
}
