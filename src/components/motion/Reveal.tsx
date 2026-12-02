"use client";

import { motion, type HTMLMotionProps } from "motion/react";
import { baseTransition, fadeUp, stagger } from "./variants";

type DivProps = Omit<HTMLMotionProps<"div">, "variants" | "initial" | "animate" | "whileInView">;

interface RevealProps extends DivProps {
  /** Seconds before the animation starts. */
  delay?: number;
  /** Animate when scrolled into view instead of on mount. */
  inView?: boolean;
}

/** Fades content in with a small upward movement. */
export function Reveal({ delay = 0, inView = false, ...props }: RevealProps) {
  const trigger = inView ? { whileInView: "visible", viewport: { once: true, margin: "-60px" } } : { animate: "visible" };
  const variants = {
    hidden: { opacity: 0, y: 12 },
    visible: { opacity: 1, y: 0, transition: { ...baseTransition, delay } },
  };
  return <motion.div variants={variants} initial="hidden" {...trigger} {...props} />;
}

interface StaggerProps extends DivProps {
  step?: number;
  delay?: number;
  inView?: boolean;
}

/** Parent container: its `<StaggerItem>` children appear one after another. */
export function Stagger({ step = 0.06, delay = 0, inView = false, ...props }: StaggerProps) {
  const trigger = inView ? { whileInView: "visible", viewport: { once: true, margin: "-60px" } } : { animate: "visible" };
  return <motion.div variants={stagger(step, delay)} initial="hidden" {...trigger} {...props} />;
}

export function StaggerItem(props: DivProps) {
  return <motion.div variants={fadeUp} {...props} />;
}

/** List-item flavour for `<ul>/<ol>` staggering. */
export function StaggerList({ step = 0.05, delay = 0, ...props }: Omit<HTMLMotionProps<"ul">, "variants"> & { step?: number; delay?: number }) {
  return <motion.ul variants={stagger(step, delay)} initial="hidden" animate="visible" {...props} />;
}

export function StaggerListItem(props: Omit<HTMLMotionProps<"li">, "variants">) {
  return <motion.li variants={fadeUp} {...props} />;
}
