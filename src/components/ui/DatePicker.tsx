"use client";

import { CalendarDays, X } from "lucide-react";
import { forwardRef, useId, useImperativeHandle, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Calendar, parseISODate, type CalendarProps } from "./Calendar";
import { controlClass } from "./Field";
import { FloatingPanel } from "./Popover";

export interface DatePickerProps extends Pick<CalendarProps, "min" | "max" | "weekStartsOn" | "labels"> {
  /** YYYY-MM-DD */
  value: string | undefined;
  onChange: (value: string) => void;
  /** BCP-47 tag used for display and the calendar. */
  locale?: string;
  placeholder?: string;
  clearable?: boolean;
  clearLabel?: string;
  disabled?: boolean;
  name?: string;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  "aria-required"?: boolean;
}

/** Input-like trigger opening the shared Calendar in a popover. */
export const DatePicker = forwardRef<HTMLButtonElement, DatePickerProps>(function DatePicker(
  { value, onChange, locale = "en-GB", placeholder = "-", clearable = true, clearLabel = "Clear", disabled, name, id: idProp, className, min, max, weekStartsOn, labels, ...aria },
  ref,
) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  useImperativeHandle(ref, () => triggerRef.current as HTMLButtonElement);
  const date = parseISODate(value);
  const display = date ? new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(date) : null;

  return (
    <div className={cn("relative", className)}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        className={cn(controlClass, "flex items-center gap-2 pr-9 text-left", open && "border-forest-600 ring-2 ring-forest-100")}
        {...aria}
      >
        <CalendarDays aria-hidden className="h-4 w-4 flex-none text-charcoal-500" />
        <span className={cn("truncate", !display && "text-charcoal-500")}>{display ?? placeholder}</span>
      </button>
      {clearable && value && !disabled && (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label={clearLabel}
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-charcoal-500 hover:bg-sand-100"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
      {name && <input type="hidden" name={name} value={value ?? ""} />}
      <FloatingPanel open={open} onClose={() => setOpen(false)} anchorRef={triggerRef} panelRef={panelRef} role="dialog" aria-labelledby={id}>
        <Calendar
          value={value}
          locale={locale}
          min={min}
          max={max}
          weekStartsOn={weekStartsOn}
          labels={labels}
          autoFocus
          onSelect={(v) => {
            onChange(v);
            setOpen(false);
            triggerRef.current?.focus();
          }}
        />
      </FloatingPanel>
    </div>
  );
});
