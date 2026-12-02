"use client";

import { AnimatePresence, motion } from "motion/react";
import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Shared look of every text-like control. */
export const controlClass =
  "block w-full rounded-md border border-sand-200 bg-white px-3 py-2.5 text-sm text-charcoal-900 transition-colors placeholder:text-charcoal-500/70 focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-100 disabled:cursor-not-allowed disabled:bg-sand-50 disabled:text-charcoal-500 aria-[invalid=true]:border-red-300 aria-[invalid=true]:focus:ring-red-50";

export interface LabelProps {
  htmlFor?: string;
  id?: string;
  children: ReactNode;
  required?: boolean;
  hint?: ReactNode;
  className?: string;
}

/** Bold label with optional gold required marker and secondary hint line. */
export function Label({ htmlFor, id, children, required, hint, className }: LabelProps) {
  return (
    <label htmlFor={htmlFor} id={id} className={cn("mb-1.5 block text-sm font-semibold text-charcoal-900", className)}>
      {children}
      {required && <span className="ml-0.5 text-gold-700">*</span>}
      {hint && <span className="mt-0.5 block text-xs font-normal text-charcoal-500">{hint}</span>}
    </label>
  );
}

export function FieldError({ id, children }: { id?: string; children?: ReactNode }) {
  return (
    <AnimatePresence initial={false}>
      {children ? (
        <motion.p
          key="err"
          id={id}
          initial={{ opacity: 0, y: -2 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="mt-1 text-xs font-medium text-red-700"
        >
          {children}
        </motion.p>
      ) : null}
    </AnimatePresence>
  );
}

export interface FieldProps {
  label?: ReactNode;
  required?: boolean;
  /** Shown under the label (rules, formats). */
  hint?: ReactNode;
  /** Shown under the control. */
  help?: ReactNode;
  error?: ReactNode;
  className?: string;
  /** Visually hide the label but keep it for screen readers. */
  srOnlyLabel?: boolean;
  /** A single control element; `id`, `aria-invalid` and `aria-describedby` are injected. */
  children: ReactElement<Record<string, unknown>>;
  id?: string;
}

/** Label + control + help + animated error, wired for accessibility. */
export function Field({ label, required, hint, help, error, className, srOnlyLabel, children, id: idProp }: FieldProps) {
  const autoId = useId();
  const id = idProp ?? (children.props.id as string | undefined) ?? autoId;
  const helpId = help ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const control = isValidElement(children)
    ? cloneElement(children, {
        id,
        "aria-invalid": error ? true : undefined,
        "aria-required": required || undefined,
        "aria-describedby": [helpId, errorId].filter(Boolean).join(" ") || undefined,
      })
    : children;
  return (
    <div className={className}>
      {label && (
        <Label htmlFor={id} required={required} hint={hint} className={srOnlyLabel ? "sr-only" : undefined}>
          {label}
        </Label>
      )}
      {control}
      {help && (
        <p id={helpId} className="mt-1 text-xs text-charcoal-500">
          {help}
        </p>
      )}
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
}
