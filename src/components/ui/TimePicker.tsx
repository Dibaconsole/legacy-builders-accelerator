"use client";

import { Clock } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { DatePicker } from "./DatePicker";
import { controlClass } from "./Field";
import { FloatingPanel } from "./Popover";

export interface TimePickerProps {
  /** "HH:mm" (24 h). */
  value: string | undefined;
  onChange: (value: string) => void;
  /** Minutes between proposed slots. */
  step?: 5 | 10 | 15 | 30 | 60;
  /** First and last proposed hours (inclusive). */
  range?: [number, number];
  placeholder?: string;
  disabled?: boolean;
  id?: string;
  className?: string;
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

/** Slot list picker for times; scrolls to the selected slot when opened. */
export function TimePicker({
  value,
  onChange,
  step = 15,
  range = [7, 21],
  placeholder = "--:--",
  disabled,
  id: idProp,
  className,
  ...aria
}: TimePickerProps) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const slots = useMemo(() => {
    const list: string[] = [];
    for (let h = range[0]; h <= range[1]; h++)
      for (let m = 0; m < 60; m += step) list.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
    return list;
  }, [range, step]);

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      const target =
        panelRef.current?.querySelector<HTMLElement>('[aria-selected="true"]') ?? panelRef.current?.querySelector<HTMLElement>("[role=option]");
      target?.scrollIntoView({ block: "center" });
      target?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [open]);

  const pick = (slot: string) => {
    onChange(slot);
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((o) => !o)}
        className={cn(controlClass, "flex items-center gap-2 text-left", open && "border-forest-600 ring-2 ring-forest-100", className)}
        {...aria}
      >
        <Clock aria-hidden className="h-4 w-4 flex-none text-charcoal-500" />
        <span className={cn(!value && "text-charcoal-500")}>{value || placeholder}</span>
      </button>
      <FloatingPanel open={open} onClose={() => setOpen(false)} anchorRef={triggerRef} panelRef={panelRef} matchWidth>
        <ul
          role="listbox"
          aria-labelledby={id}
          className="grid max-h-60 grid-cols-2 gap-0.5 overflow-y-auto p-1"
          onKeyDown={(e) => {
            const items = Array.from(panelRef.current?.querySelectorAll<HTMLElement>("[role=option]") ?? []);
            const index = items.indexOf(document.activeElement as HTMLElement);
            const delta = { ArrowDown: 2, ArrowUp: -2, ArrowRight: 1, ArrowLeft: -1 }[e.key];
            if (delta) {
              e.preventDefault();
              items[Math.max(0, Math.min(items.length - 1, index + delta))]?.focus();
            }
            if (e.key === "Escape") setOpen(false);
          }}
        >
          {slots.map((slot) => (
            <li
              key={slot}
              role="option"
              tabIndex={-1}
              aria-selected={slot === value}
              onClick={() => pick(slot)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), pick(slot))}
              className={cn(
                "cursor-pointer rounded-md px-3 py-1.5 text-center text-sm tabular-nums outline-none hover:bg-forest-50 focus:bg-forest-50",
                slot === value && "bg-forest-800 font-semibold text-white hover:bg-forest-800 focus:bg-forest-700",
              )}
            >
              {slot}
            </li>
          ))}
        </ul>
      </FloatingPanel>
    </>
  );
}

export interface DateTimePickerProps {
  /** Local date-time "YYYY-MM-DDTHH:mm" (same format as datetime-local). */
  value: string | undefined;
  onChange: (value: string) => void;
  locale?: string;
  min?: string;
  dateLabel?: string;
  timeLabel?: string;
  disabled?: boolean;
  id?: string;
  "aria-invalid"?: boolean;
}

/** Combines DatePicker + TimePicker into one value. */
export function DateTimePicker({ value, onChange, locale, min, dateLabel = "Date", timeLabel = "Time", disabled, id, ...aria }: DateTimePickerProps) {
  const [date, time] = (value ?? "").split("T");
  const update = (d: string | undefined, t: string | undefined) => onChange(d ? `${d}T${t || "09:00"}` : "");
  return (
    <div className="grid grid-cols-[1fr_7.5rem] gap-2">
      <DatePicker id={id} value={date || undefined} onChange={(d) => update(d, time)} locale={locale} min={min} disabled={disabled} aria-label={dateLabel} clearable={false} {...aria} />
      <TimePicker value={time} onChange={(t) => update(date, t)} disabled={disabled || !date} aria-label={timeLabel} {...aria} />
    </div>
  );
}
