import { cn } from "@/lib/utils";

const sizes = { sm: "h-3.5 w-3.5 border-2", md: "h-5 w-5 border-2", lg: "h-8 w-8 border-[3px]" } as const;

export interface SpinnerProps {
  size?: keyof typeof sizes;
  className?: string;
  label?: string;
}

/** Indeterminate loading indicator. */
export function Spinner({ size = "md", className, label }: SpinnerProps) {
  return (
    <span
      role={label ? "status" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("inline-block animate-spin rounded-full border-current border-r-transparent", sizes[size], className)}
    />
  );
}
