"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { easeOut } from "./variants";

/** Gentle fade-in applied to every page through `template.tsx`. */
export function PageTransition({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: easeOut }}>
      {children}
    </motion.div>
  );
}
