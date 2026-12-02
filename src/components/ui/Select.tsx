"use client";

import { Check, ChevronDown, Search } from "lucide-react";
import { forwardRef, useCallback, useEffect, useId, useImperativeHandle, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";
import { controlClass } from "./Field";
import { FloatingPanel } from "./Popover";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  value: string | undefined;
  onChange: (value: string) => void;
  placeholder?: string;
  /** Adds a filter box (defaults to true for more than 12 options). */
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  /** Mirrors the value in a hidden input for native form submissions. */
  name?: string;
  id?: string;
  className?: string;
  size?: "sm" | "md";
  "aria-label"?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  "aria-required"?: boolean;
}

/**
 * Accessible custom dropdown (WAI-ARIA listbox pattern).
 * Keyboard: ↑/↓/Home/End to move, Enter/Space to pick, Esc to close, type to jump.
 */
export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(
  {
    options,
    value,
    onChange,
    placeholder = "Select…",
    searchable,
    searchPlaceholder = "Search",
    emptyText = "-",
    disabled,
    name,
    id: idProp,
    className,
    size = "md",
    ...aria
  },
  ref,
) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const listId = `${id}-listbox`;
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  useImperativeHandle(ref, () => triggerRef.current as HTMLButtonElement);

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(-1);
  const typeahead = useRef({ text: "", timer: 0 as unknown as ReturnType<typeof setTimeout> });

  const withSearch = searchable ?? options.length > 12;
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  }, [options, query]);
  const selected = options.find((o) => o.value === value);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
  }, []);

  const openList = () => {
    if (disabled) return;
    setOpen(true);
    const index = options.findIndex((o) => o.value === value);
    setActive(index >= 0 ? index : 0);
  };

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => (withSearch ? searchRef.current : listRef.current)?.focus());
    return () => cancelAnimationFrame(frame);
  }, [open, withSearch]);

  useEffect(() => {
    if (!open || active < 0) return;
    listRef.current?.querySelector<HTMLElement>(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const pick = (option: SelectOption | undefined) => {
    if (!option || option.disabled) return;
    onChange(option.value);
    close();
    triggerRef.current?.focus();
  };

  const move = (delta: number) => {
    if (!filtered.length) return;
    let next = active;
    for (let i = 0; i < filtered.length; i++) {
      next = (next + delta + filtered.length) % filtered.length;
      if (!filtered[next].disabled) break;
    }
    setActive(next);
  };

  const onListKey = (e: KeyboardEvent) => {
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        move(1);
        break;
      case "ArrowUp":
        e.preventDefault();
        move(-1);
        break;
      case "Home":
        e.preventDefault();
        setActive(0);
        break;
      case "End":
        e.preventDefault();
        setActive(filtered.length - 1);
        break;
      case "Enter":
        e.preventDefault();
        pick(filtered[active]);
        break;
      case " ":
        if (!withSearch) {
          e.preventDefault();
          pick(filtered[active]);
        }
        break;
      case "Escape":
        e.preventDefault();
        close();
        triggerRef.current?.focus();
        break;
      case "Tab":
        close();
        break;
      default:
        if (!withSearch && e.key.length === 1) {
          clearTimeout(typeahead.current.timer);
          typeahead.current.text += e.key.toLowerCase();
          typeahead.current.timer = setTimeout(() => (typeahead.current.text = ""), 500);
          const index = filtered.findIndex((o) => o.label.toLowerCase().startsWith(typeahead.current.text));
          if (index >= 0) setActive(index);
        }
    }
  };

  const onTriggerKey = (e: KeyboardEvent) => {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
      e.preventDefault();
      openList();
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        disabled={disabled}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onTriggerKey}
        className={cn(
          controlClass,
          "flex items-center justify-between gap-2 text-left",
          size === "sm" && "px-2.5 py-1.5 text-xs",
          open && "border-forest-600 ring-2 ring-forest-100",
          className,
        )}
        {...aria}
      >
        <span className={cn("truncate", !selected && "text-charcoal-500")}>{selected?.label ?? placeholder}</span>
        <ChevronDown aria-hidden className={cn("h-4 w-4 flex-none text-charcoal-500 transition-transform duration-200", open && "rotate-180")} />
      </button>
      {name && <input type="hidden" name={name} value={value ?? ""} />}
      <FloatingPanel open={open} onClose={close} anchorRef={triggerRef} panelRef={panelRef} matchWidth className="overflow-hidden">
        {withSearch && (
          <div className="flex items-center gap-2 border-b border-sand-200 px-3 py-2">
            <Search aria-hidden className="h-4 w-4 text-charcoal-500" />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={onListKey}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              aria-controls={listId}
              aria-activedescendant={active >= 0 ? `${id}-opt-${active}` : undefined}
              className="w-full bg-transparent text-sm outline-none placeholder:text-charcoal-500"
            />
          </div>
        )}
        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          tabIndex={-1}
          aria-labelledby={id}
          aria-activedescendant={active >= 0 ? `${id}-opt-${active}` : undefined}
          onKeyDown={onListKey}
          className="max-h-64 overflow-y-auto p-1 outline-none"
        >
          {filtered.length === 0 && <li className="px-3 py-2 text-sm text-charcoal-500">{emptyText}</li>}
          {filtered.map((option, index) => {
            const isSelected = option.value === value;
            return (
              <li
                key={option.value}
                id={`${id}-opt-${index}`}
                data-index={index}
                role="option"
                aria-selected={isSelected}
                aria-disabled={option.disabled || undefined}
                onMouseEnter={() => setActive(index)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => pick(option)}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 text-sm",
                  index === active && "bg-forest-50",
                  isSelected ? "font-semibold text-forest-800" : "text-charcoal-700",
                  option.disabled && "cursor-not-allowed opacity-50",
                )}
              >
                <span>{option.label}</span>
                {isSelected && <Check aria-hidden className="h-4 w-4 flex-none text-forest-700" />}
              </li>
            );
          })}
        </ul>
      </FloatingPanel>
    </>
  );
});
