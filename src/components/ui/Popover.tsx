"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { useDismiss } from "@/hooks/useDismiss";
import { useIsClient } from "@/hooks/useIsClient";
import { useFloating, type Placement } from "@/hooks/useFloating";
import { cn } from "@/lib/utils";
import { popIn } from "../motion/variants";

export interface FloatingPanelProps {
  open: boolean;
  onClose: () => void;
  anchorRef: RefObject<HTMLElement | null>;
  panelRef: RefObject<HTMLDivElement | null>;
  placement?: Placement;
  matchWidth?: boolean;
  className?: string;
  children: ReactNode;
  role?: string;
  id?: string;
  style?: CSSProperties;
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

/**
 * Portaled, positioned and animated overlay surface.
 * Shared by Select, DatePicker, TimePicker, Popover, Tooltip and DropdownMenu.
 */
export function FloatingPanel({
  open,
  onClose,
  anchorRef,
  panelRef,
  placement,
  matchWidth,
  className,
  children,
  style,
  ...aria
}: FloatingPanelProps) {
  const mounted = useIsClient();
  const { pos } = useFloating(anchorRef, panelRef, { open, placement, matchWidth });
  useDismiss(open, onClose, [anchorRef, panelRef]);
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panelRef}
          variants={popIn}
          initial="hidden"
          animate="visible"
          exit="exit"
          style={{
            position: "fixed",
            top: pos?.top ?? -9999,
            left: pos?.left ?? -9999,
            minWidth: pos?.minWidth,
            transformOrigin: pos?.side === "top" ? "bottom" : "top",
            ...style,
          }}
          className={cn("z-50 rounded-lg border border-sand-200 bg-white shadow-pop", className)}
          {...aria}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export interface PopoverProps {
  /** Render prop receiving toggle props for the trigger element. */
  trigger: (props: { ref: RefObject<HTMLButtonElement | null>; onClick: () => void; "aria-expanded": boolean; "aria-haspopup": "dialog" }) => ReactNode;
  children: ReactNode | ((close: () => void) => ReactNode);
  placement?: Placement;
  className?: string;
  label?: string;
}

/** Click-triggered panel for arbitrary content (filters, help, pickers). */
export function Popover({ trigger, children, placement = "bottom-start", className, label }: PopoverProps) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const close = () => setOpen(false);
  return (
    <>
      {trigger({ ref: anchorRef, onClick: () => setOpen((o) => !o), "aria-expanded": open, "aria-haspopup": "dialog" })}
      <FloatingPanel
        open={open}
        onClose={close}
        anchorRef={anchorRef}
        panelRef={panelRef}
        placement={placement}
        role="dialog"
        aria-label={label}
        className={cn("p-4", className)}
      >
        {typeof children === "function" ? children(close) : children}
      </FloatingPanel>
    </>
  );
}
