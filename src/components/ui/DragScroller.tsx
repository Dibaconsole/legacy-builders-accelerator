"use client";

import { useReducedMotion } from "motion/react";
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface DragScrollerProps {
  children: ReactNode;
  /** Accessible name of the scrolling region (e.g. "Drag or swipe to explore the sprints"). */
  label: string;
  className?: string;
  id?: string;
}

/** Imperative API for external previous / next buttons. */
export interface DragScrollerHandle {
  page: (direction: 1 | -1) => void;
}

/**
 * Horizontal, snap-aligned scroller: native swipe on touch, click-and-drag with a mouse,
 * ← / → when focused. A drag never triggers the link it started on.
 */
export const DragScroller = forwardRef<DragScrollerHandle, DragScrollerProps>(function DragScroller({ children, label, className, id }, handle) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  /** Scroll by ~80% of the visible width (at least 280px). */
  const page = useCallback(
    (direction: 1 | -1) => {
      const el = ref.current;
      if (!el) return;
      el.scrollBy({ left: direction * Math.max(280, Math.round(el.clientWidth * 0.8)), behavior: reduce ? "auto" : "smooth" });
    },
    [reduce],
  );
  useImperativeHandle(handle, () => ({ page }), [page]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let down = false;
    let moved = false;
    let startX = 0;
    let startLeft = 0;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      down = true;
      moved = false;
      startX = e.clientX;
      startLeft = el.scrollLeft;
      el.dataset.dragging = "true";
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      el.scrollLeft = startLeft - dx;
    };
    const onUp = () => {
      down = false;
      delete el.dataset.dragging;
    };
    const onClick = (e: MouseEvent) => {
      if (!moved) return;
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    };
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    el.addEventListener("click", onClick, true);
    return () => {
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      el.removeEventListener("click", onClick, true);
    };
  }, []);

  const onKeyDown = (e: KeyboardEvent) => {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    page(dir);
  };

  return (
    <div
      ref={ref}
      id={id}
      role="region"
      aria-label={label}
      tabIndex={0}
      onKeyDown={onKeyDown}
      className={cn(
        "flex cursor-grab snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [&>*]:snap-start",
        "data-[dragging=true]:cursor-grabbing data-[dragging=true]:snap-none data-[dragging=true]:select-none",
        className,
      )}
    >
      {children}
    </div>
  );
});
