"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface RadioOption {
  value: string;
  label: ReactNode;
  disabled?: boolean;
}

export interface RadioGroupProps {
  name?: string;
  value: string | undefined;
  onChange: (value: string) => void;
  options: RadioOption[];
  legend?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  /** "pill" = bordered choice buttons (yes / no) · "inline" = compact radios (1–5 scales). */
  variant?: "pill" | "inline";
  className?: string;
  /** Hide the legend visually (kept for screen readers). */
  srOnlyLegend?: boolean;
  error?: boolean;
}

/** Native radio inputs in a fieldset: arrow-key navigation comes for free. */
export function RadioGroup({
  name,
  value,
  onChange,
  options,
  legend,
  required,
  disabled,
  variant = "pill",
  className,
  srOnlyLegend,
  error,
}: RadioGroupProps) {
  const autoName = useId();
  const groupName = name ?? autoName;
  return (
    <fieldset className={className} aria-invalid={error || undefined}>
      {legend && (
        <legend className={cn("mb-1.5 text-sm font-semibold", srOnlyLegend && "sr-only")}>
          {legend}
          {required && <span className="text-gold-700"> *</span>}
        </legend>
      )}
      <div className={cn("flex flex-wrap", variant === "pill" ? "gap-3" : "gap-2")}>
        {options.map((option) => {
          const checked = value === option.value;
          const isDisabled = disabled || option.disabled;
          return (
            <label
              key={option.value}
              className={cn(
                "flex items-center gap-2 text-sm transition-colors",
                isDisabled ? "cursor-not-allowed opacity-70" : "cursor-pointer",
                variant === "pill" &&
                  cn(
                    "rounded-md border px-4 py-2",
                    checked ? "border-forest-600 bg-forest-50 font-semibold text-forest-800" : "border-sand-200 bg-white hover:bg-sand-50",
                  ),
                variant === "inline" && "gap-1",
              )}
            >
              <input
                type="radio"
                name={groupName}
                value={option.value}
                checked={checked}
                disabled={isDisabled}
                required={required}
                onChange={() => onChange(option.value)}
                className="h-4 w-4 accent-forest-700"
              />
              {option.label}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
