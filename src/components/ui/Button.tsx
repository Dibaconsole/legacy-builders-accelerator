"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { motion } from "motion/react";
import Link from "next/link";
import { forwardRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Spinner } from "./Spinner";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-forest-800 text-white hover:bg-forest-700",
        gold: "bg-gold-500 text-forest-950 hover:bg-gold-600 hover:text-white",
        secondary: "border border-sand-200 bg-white text-forest-800 hover:bg-forest-50",
        ghost: "text-forest-800 hover:bg-forest-50",
        danger: "border border-red-200 bg-white text-red-700 hover:bg-red-50",
        /** Ghost variant for dark backgrounds (hero, CTA band). */
        inverse: "text-white hover:bg-white/10",
        link: "px-0 py-0 font-semibold text-forest-700 hover:underline",
      },
      size: {
        sm: "px-3 py-1.5 text-xs",
        md: "px-4 py-2.5 text-sm",
        lg: "px-6 py-3 text-base",
      },
      block: { true: "w-full" },
    },
    compoundVariants: [{ variant: "link", className: "px-0 py-0" }],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Variants = VariantProps<typeof buttonVariants>;

const tap = { scale: 0.98 };

export interface ButtonProps extends Omit<ComponentProps<"button">, "ref" | "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd">, Variants {
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

/** Primary action control. Use `<ButtonLink>` for navigation. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size, block, loading, leftIcon, rightIcon, children, disabled, type = "button", ...props },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      type={type}
      whileTap={disabled || loading ? undefined : tap}
      className={cn(buttonVariants({ variant, size, block }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Spinner size="sm" /> : leftIcon}
      {children}
      {rightIcon}
    </motion.button>
  );
});

const MotionLink = motion.create(Link);

export interface ButtonLinkProps extends Omit<ComponentProps<typeof Link>, "ref" | "onAnimationStart" | "onDrag" | "onDragStart" | "onDragEnd">, Variants {
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  external?: boolean;
}

/** Link styled as a button (same variants as `<Button>`). */
export function ButtonLink({ className, variant, size, block, leftIcon, rightIcon, children, external, ...props }: ButtonLinkProps) {
  return (
    <MotionLink
      whileTap={tap}
      className={cn(buttonVariants({ variant, size, block }), className)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...props}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </MotionLink>
  );
}
