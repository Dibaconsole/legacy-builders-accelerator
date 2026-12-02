import type { Transition, Variants } from "motion/react";

/** Natural deceleration used across the app. */
export const easeOut = [0.22, 1, 0.36, 1] as const;

export const baseTransition: Transition = { duration: 0.45, ease: easeOut };

/** Small upward fade: the default entrance. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: baseTransition },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.35, ease: easeOut } },
};

/** Parent that reveals its children one after another. */
export const stagger = (step = 0.06, delay = 0): Variants => ({
  hidden: {},
  visible: { transition: { staggerChildren: step, delayChildren: delay } },
});

/** Overlay panels (dropdowns, popovers, menus). */
export const popIn: Variants = {
  hidden: { opacity: 0, y: -4, scale: 0.98 },
  visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.16, ease: easeOut } },
  exit: { opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.12, ease: "easeIn" } },
};
