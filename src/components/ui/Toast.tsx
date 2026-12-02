"use client";

import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ToastKind = "default" | "success" | "error" | "info";

interface ToastItem {
  id: number;
  message: ReactNode;
  kind: ToastKind;
}

interface ToastApi {
  /** Show a short message (3.5 s by default). */
  toast: (message: ReactNode, opts?: { kind?: ToastKind; duration?: number }) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const icons: Record<ToastKind, ReactNode> = {
  default: null,
  success: <CheckCircle2 className="h-4 w-4 text-gold-200" />,
  error: <AlertCircle className="h-4 w-4 text-red-200" />,
  info: <Info className="h-4 w-4 text-gold-200" />,
};

/** Bottom-centered notification stack (same placement as the standalone toast). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const counter = useRef(0);

  const dismiss = useCallback((id: number) => setItems((list) => list.filter((t) => t.id !== id)), []);

  const toast = useCallback<ToastApi["toast"]>(
    (message, opts) => {
      const id = ++counter.current;
      setItems((list) => [...list.slice(-2), { id, message, kind: opts?.kind ?? "default" }]);
      setTimeout(() => dismiss(id), opts?.duration ?? 3500);
    },
    [dismiss],
  );

  const api = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        aria-live="polite"
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-5 z-[60] flex flex-col items-center gap-2 px-4"
      >
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6, transition: { duration: 0.15 } }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "pointer-events-auto flex max-w-md items-center gap-2.5 rounded-lg bg-forest-900 px-4 py-2.5 text-sm text-white shadow-lg",
                item.kind === "error" && "bg-red-800",
              )}
            >
              {icons[item.kind]}
              <span>{item.message}</span>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="-mr-1 ml-1 rounded p-0.5 text-white/60 hover:text-white"
                aria-label="Dismiss"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx.toast;
}
