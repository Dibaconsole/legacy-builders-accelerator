"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useFloating } from "@/hooks/useFloating";
import { useIsClient } from "@/hooks/useIsClient";

export interface TooltipProps {
  content: string;
  /** Focusable trigger (button, link…). */
  children: ReactNode;
  placement?: "top" | "bottom";
  delay?: number;
}

/** Hover / focus hint rendered in a portal next to its trigger. */
export function Tooltip({ content, children, placement = "top", delay = 300 }: TooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const mounted = useIsClient();
  const anchorRef = useRef<HTMLSpanElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const { pos } = useFloating(anchorRef, panelRef, { open, placement: placement === "top" ? "top" : "bottom", offset: 6 });
  useEffect(() => () => clearTimeout(timer.current), []);

  const show = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(true), delay);
  };
  const hide = () => {
    clearTimeout(timer.current);
    setOpen(false);
  };

  return (
    <>
      <span
        ref={anchorRef}
        className="inline-flex"
        aria-describedby={open ? id : undefined}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onKeyDown={(e) => e.key === "Escape" && hide()}
      >
        {children}
      </span>
      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={panelRef}
                id={id}
                role="tooltip"
                initial={{ opacity: 0, y: placement === "top" ? 3 : -3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.12 }}
                style={{ position: "fixed", top: pos?.top ?? -9999, left: pos?.left ?? -9999 }}
                className="pointer-events-none z-[70] max-w-xs rounded-md bg-forest-950 px-2.5 py-1.5 text-xs font-medium text-white shadow-lg"
              >
                {content}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
