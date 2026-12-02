"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import type { Placement } from "@/hooks/useFloating";
import { cn } from "@/lib/utils";
import { FloatingPanel } from "./Popover";

export type MenuItem =
  | { type?: "item"; label: ReactNode; onSelect?: () => void; href?: string; icon?: ReactNode; danger?: boolean; active?: boolean }
  | { type: "separator" }
  | { type: "label"; label: ReactNode };

export interface DropdownMenuProps {
  trigger: (props: {
    ref: RefObject<HTMLButtonElement | null>;
    onClick: () => void;
    onKeyDown: (e: KeyboardEvent) => void;
    "aria-expanded": boolean;
    "aria-haspopup": "menu";
  }) => ReactNode;
  items: MenuItem[];
  placement?: Placement;
  label: string;
  className?: string;
}

/** Action / navigation menu (WAI-ARIA menu pattern with roving focus). */
export function DropdownMenu({ trigger, items, placement = "bottom-end", label, className }: DropdownMenuProps) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const focusItem = (index: number) => {
    const nodes = Array.from(panelRef.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? []);
    if (!nodes.length) return;
    nodes[(index + nodes.length) % nodes.length].focus();
  };

  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => focusItem(0));
    return () => cancelAnimationFrame(frame);
  }, [open]);

  const close = () => {
    setOpen(false);
    anchorRef.current?.focus();
  };

  const onMenuKey = (e: KeyboardEvent) => {
    const nodes = Array.from(panelRef.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? []);
    const index = nodes.indexOf(document.activeElement as HTMLElement);
    const target = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: nodes.length - 1 }[e.key];
    if (target !== undefined) {
      e.preventDefault();
      focusItem(target);
    }
    if (e.key === "Tab") setOpen(false);
  };

  return (
    <>
      {trigger({
        ref: anchorRef,
        onClick: () => setOpen((o) => !o),
        onKeyDown: (e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
          }
        },
        "aria-expanded": open,
        "aria-haspopup": "menu",
      })}
      <FloatingPanel
        open={open}
        onClose={() => setOpen(false)}
        anchorRef={anchorRef}
        panelRef={panelRef}
        placement={placement}
        className={cn("min-w-52 p-1", className)}
      >
        <div role="menu" aria-label={label} onKeyDown={onMenuKey}>
          {items.map((item, i) => {
            if (item.type === "separator") return <div key={i} role="separator" className="my-1 h-px bg-sand-200" />;
            if (item.type === "label")
              return (
                <p key={i} className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-[0.14em] text-gold-700">
                  {item.label}
                </p>
              );
            const cls = cn(
              "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm outline-none focus:bg-forest-50 hover:bg-forest-50",
              item.danger ? "text-red-700" : "text-charcoal-700",
              item.active && "bg-forest-50 font-semibold text-forest-800",
            );
            return item.href ? (
              <Link key={i} role="menuitem" tabIndex={-1} href={item.href} className={cls} onClick={() => setOpen(false)}>
                {item.icon}
                {item.label}
              </Link>
            ) : (
              <button
                key={i}
                role="menuitem"
                tabIndex={-1}
                type="button"
                className={cls}
                onClick={() => {
                  item.onSelect?.();
                  close();
                }}
              >
                {item.icon}
                {item.label}
              </button>
            );
          })}
        </div>
      </FloatingPanel>
    </>
  );
}
