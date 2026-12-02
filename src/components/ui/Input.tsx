import { forwardRef, type ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { controlClass } from "./Field";

export type InputProps = ComponentProps<"input">;

/** Text-like input (text, email, url, tel, number, password). */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ className, ...props }, ref) {
  return <input ref={ref} className={cn(controlClass, className)} {...props} />;
});

export type TextareaProps = ComponentProps<"textarea"> & {
  /** Show a "123 / 2000" counter when `maxLength` is set. */
  showCount?: boolean;
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, rows = 4, showCount, maxLength, value, ...props },
  ref,
) {
  const area = <textarea ref={ref} rows={rows} maxLength={maxLength} value={value} className={cn(controlClass, className)} {...props} />;
  if (!showCount || !maxLength) return area;
  const length = typeof value === "string" ? value.length : 0;
  return (
    <div className="relative">
      {area}
      <span className="pointer-events-none absolute bottom-1.5 right-2.5 text-[10px] text-charcoal-500">
        {length} / {maxLength}
      </span>
    </div>
  );
});
