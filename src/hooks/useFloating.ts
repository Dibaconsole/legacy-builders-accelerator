"use client";

import { useCallback, useLayoutEffect, useState, type RefObject } from "react";

export type Placement = "bottom-start" | "bottom-end" | "bottom" | "top";

interface FloatingOptions {
  open: boolean;
  placement?: Placement;
  offset?: number;
  /** Make the floating element at least as wide as the trigger. */
  matchWidth?: boolean;
}

export interface FloatingPosition {
  top: number;
  left: number;
  minWidth?: number;
  side: "top" | "bottom";
}

/**
 * Lightweight positioning for portaled overlays (no external dependency).
 * Places the panel under the trigger, flips above when space is missing and
 * keeps it inside the viewport horizontally. Uses `position: fixed` coordinates.
 */
export function useFloating(
  triggerRef: RefObject<HTMLElement | null>,
  panelRef: RefObject<HTMLElement | null>,
  { open, placement = "bottom-start", offset = 6, matchWidth = false }: FloatingOptions,
) {
  const [pos, setPos] = useState<FloatingPosition | null>(null);

  const update = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const t = trigger.getBoundingClientRect();
    const panel = panelRef.current;
    const pw = panel?.offsetWidth ?? 0;
    const ph = panel?.offsetHeight ?? 0;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const wantTop = placement === "top";
    const spaceBelow = vh - t.bottom;
    const side: "top" | "bottom" =
      wantTop ? (t.top >= ph + offset ? "top" : "bottom") : spaceBelow < ph + offset && t.top > spaceBelow ? "top" : "bottom";
    const top = side === "bottom" ? t.bottom + offset : t.top - ph - offset;
    let left = placement === "bottom-end" ? t.right - pw : placement === "bottom" || placement === "top" ? t.left + t.width / 2 - pw / 2 : t.left;
    left = Math.max(8, Math.min(left, vw - pw - 8));
    setPos({ top: Math.max(8, top), left, minWidth: matchWidth ? t.width : undefined, side });
  }, [triggerRef, panelRef, placement, offset, matchWidth]);

  useLayoutEffect(() => {
    if (!open) return;
    update();
    // Second pass once the panel has its real size.
    const frame = requestAnimationFrame(update);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [open, update]);

  return { pos, update };
}
