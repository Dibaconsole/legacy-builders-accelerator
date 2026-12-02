"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

/** Local-date helpers working on "YYYY-MM-DD" strings (no time-zone drift). */
export const toISODate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const parseISODate = (value: string | undefined | null) => {
  if (!value) return null;
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
};

const sameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export interface CalendarProps {
  /** Selected date as YYYY-MM-DD. */
  value?: string;
  onSelect: (value: string) => void;
  /** BCP-47 tag for month / weekday names. */
  locale?: string;
  min?: string;
  max?: string;
  /** 1 = Monday (default), 0 = Sunday. */
  weekStartsOn?: 0 | 1;
  labels?: { previous: string; next: string; today: string };
  autoFocus?: boolean;
}

/**
 * Month grid with full keyboard support (arrows, PageUp/PageDown, Home/End).
 * Used by DatePicker and DateTimePicker; can also be embedded inline.
 */
export function Calendar({
  value,
  onSelect,
  locale = "en-GB",
  min,
  max,
  weekStartsOn = 1,
  labels = { previous: "Previous month", next: "Next month", today: "Today" },
  autoFocus,
}: CalendarProps) {
  const selected = parseISODate(value);
  const today = new Date();
  const [focus, setFocus] = useState<Date>(selected ?? today);
  const [direction, setDirection] = useState(0);
  const gridRef = useRef<HTMLDivElement>(null);
  const minDate = parseISODate(min);
  const maxDate = parseISODate(max);

  const year = focus.getFullYear();
  const monthIndex = focus.getMonth();
  const month = useMemo(() => new Date(year, monthIndex, 1), [year, monthIndex]);
  const monthLabel = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }).format(month);
  const weekdays = useMemo(() => {
    const base = new Date(2024, 0, 1 + ((weekStartsOn - 1 + 7) % 7)); // 2024-01-01 is a Monday
    return Array.from({ length: 7 }, (_, i) =>
      new Intl.DateTimeFormat(locale, { weekday: "short" }).format(addDays(base, i)),
    );
  }, [locale, weekStartsOn]);

  const days = useMemo(() => {
    const offset = (month.getDay() - weekStartsOn + 7) % 7;
    const start = addDays(month, -offset);
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
  }, [month, weekStartsOn]);

  const isDisabled = (d: Date) => (minDate && d < minDate) || (maxDate && d > maxDate) || false;

  const moveFocus = (next: Date) => {
    if (next.getMonth() !== focus.getMonth()) setDirection(next > focus ? 1 : -1);
    setFocus(next);
  };

  useEffect(() => {
    if (autoFocus) gridRef.current?.querySelector<HTMLElement>('[data-focus="true"]')?.focus();
  }, [focus, autoFocus]);

  const onKeyDown = (e: KeyboardEvent) => {
    const map: Record<string, () => Date> = {
      ArrowLeft: () => addDays(focus, -1),
      ArrowRight: () => addDays(focus, 1),
      ArrowUp: () => addDays(focus, -7),
      ArrowDown: () => addDays(focus, 7),
      PageUp: () => new Date(focus.getFullYear(), focus.getMonth() - 1, focus.getDate()),
      PageDown: () => new Date(focus.getFullYear(), focus.getMonth() + 1, focus.getDate()),
      Home: () => addDays(focus, -((focus.getDay() - weekStartsOn + 7) % 7)),
      End: () => addDays(focus, 6 - ((focus.getDay() - weekStartsOn + 7) % 7)),
    };
    if (map[e.key]) {
      e.preventDefault();
      moveFocus(map[e.key]());
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (!isDisabled(focus)) onSelect(toISODate(focus));
    }
  };

  const shiftMonth = (delta: number) => {
    setDirection(delta);
    setFocus(new Date(focus.getFullYear(), focus.getMonth() + delta, 1));
  };

  return (
    <div className="w-[17.5rem] select-none p-3">
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => shiftMonth(-1)}
          aria-label={labels.previous}
          className="rounded-md p-1.5 text-charcoal-700 hover:bg-forest-50"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <p className="text-sm font-semibold capitalize text-forest-900" aria-live="polite">
          {monthLabel}
        </p>
        <button
          type="button"
          onClick={() => shiftMonth(1)}
          aria-label={labels.next}
          className="rounded-md p-1.5 text-charcoal-700 hover:bg-forest-50"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      <div role="grid" aria-label={monthLabel} ref={gridRef} onKeyDown={onKeyDown} className="overflow-hidden">
        <div role="row" className="grid grid-cols-7 text-center text-[11px] font-semibold uppercase text-charcoal-500">
          {weekdays.map((w) => (
            <span role="columnheader" key={w} className="py-1">
              {w}
            </span>
          ))}
        </div>
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.div
            key={`${month.getFullYear()}-${month.getMonth()}`}
            custom={direction}
            initial={{ opacity: 0, x: direction * 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -16 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-7 gap-0.5"
          >
            {days.map((day) => {
              const inMonth = day.getMonth() === month.getMonth();
              const isSelected = selected && sameDay(day, selected);
              const isToday = sameDay(day, today);
              const isFocus = sameDay(day, focus);
              const disabled = isDisabled(day);
              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  role="gridcell"
                  tabIndex={isFocus ? 0 : -1}
                  data-focus={isFocus}
                  aria-selected={isSelected || undefined}
                  aria-current={isToday ? "date" : undefined}
                  disabled={disabled}
                  onClick={() => onSelect(toISODate(day))}
                  onFocus={() => !isFocus && setFocus(day)}
                  className={cn(
                    "flex h-9 items-center justify-center rounded-md text-sm transition-colors",
                    inMonth ? "text-charcoal-900" : "text-charcoal-500/60",
                    !isSelected && "hover:bg-forest-50",
                    isToday && !isSelected && "font-bold text-gold-700",
                    isSelected && "bg-forest-800 font-semibold text-white",
                    disabled && "cursor-not-allowed opacity-30 hover:bg-transparent",
                  )}
                >
                  {day.getDate()}
                </button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-2 border-t border-sand-200 pt-2 text-right">
        <button
          type="button"
          onClick={() => {
            moveFocus(today);
            if (!isDisabled(today)) onSelect(toISODate(today));
          }}
          className="rounded px-2 py-1 text-xs font-semibold text-forest-700 hover:bg-forest-50"
        >
          {labels.today}
        </button>
      </div>
    </div>
  );
}
