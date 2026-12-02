"use client";

import { Check } from "lucide-react";
import { motion } from "motion/react";
import { forwardRef, useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface CheckboxProps extends Omit<ComponentProps<"input">, "type" | "onChange"> {
  label?: ReactNode;
  description?: ReactNode;
  onCheckedChange?: (checked: boolean) => void;
  onChange?: ComponentProps<"input">["onChange"];
  /** "card" = bordered tile (application commitments). */
  variant?: "plain" | "card";
  required?: boolean;
}

/** Custom-styled checkbox built on a native input (keyboard & forms work natively). */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { label, description, onCheckedChange, onChange, variant = "plain", className, id: idProp, required, checked, defaultChecked, disabled, ...props },
  ref,
) {
  const autoId = useId();
  const id = idProp ?? autoId;
  return (
    <label
      htmlFor={id}
      className={cn(
        "group flex items-start gap-3 text-sm text-charcoal-700",
        variant === "card" && "rounded-lg border border-sand-200 bg-white p-4 transition-colors has-[:checked]:border-forest-600/40 has-[:checked]:bg-forest-50/50",
        disabled ? "cursor-not-allowed opacity-70" : "cursor-pointer",
        className,
      )}
    >
      <span className="relative mt-0.5 flex h-4 w-4 flex-none items-center justify-center">
        <input
          ref={ref}
          id={id}
          type="checkbox"
          className="peer absolute inset-0 m-0 h-full w-full cursor-[inherit] appearance-none rounded border border-charcoal-500/50 bg-white transition-colors checked:border-forest-700 checked:bg-forest-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
          checked={checked}
          defaultChecked={defaultChecked}
          disabled={disabled}
          required={required}
          onChange={(e) => {
            onChange?.(e);
            onCheckedChange?.(e.target.checked);
          }}
          {...props}
        />
        <motion.span
          aria-hidden
          initial={false}
          className="pointer-events-none relative text-white opacity-0 peer-checked:opacity-100"
        >
          <Check className="h-3 w-3" strokeWidth={3.5} />
        </motion.span>
      </span>
      {(label || description) && (
        <span className="min-w-0">
          {label}
          {required && <span className="text-gold-700"> *</span>}
          {description && <span className="mt-0.5 block text-xs text-charcoal-500">{description}</span>}
        </span>
      )}
    </label>
  );
});
