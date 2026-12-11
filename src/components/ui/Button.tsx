import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";
import { forwardRef, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Spinner } from "./Spinner";

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-[background,color,transform,box-shadow] duration-200 active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100 aria-disabled:pointer-events-none aria-disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-forest-800 text-white hover:bg-forest-700",
        /** Light button for dark surfaces (historical name). */
        gold: "bg-white text-forest-600 hover:bg-forest-50",
        secondary: "border border-sand-200 bg-white text-forest-800 hover:bg-forest-50",
        ghost: "text-forest-800 hover:bg-forest-50",
        danger: "border border-[#F1C9CD] bg-white text-err hover:bg-err-bg",
        /** Ghost variant for dark backgrounds (hero, headers). */
        inverse: "text-white hover:bg-white/10",
        link: "rounded-none px-0 py-0 font-semibold text-forest-800 hover:underline active:scale-100",
      },
      size: {
        sm: "px-3 py-1.5 text-xs",
        md: "px-5 py-2.5 text-sm",
        lg: "px-6 py-3 text-base",
      },
      block: { true: "w-full" },
    },
    compoundVariants: [{ variant: "link", className: "px-0 py-0" }],
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Variants = VariantProps<typeof buttonVariants>;

export interface ButtonProps extends ComponentProps<"button">, Variants {
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

/** Pill-shaped action control (press feedback in CSS). Use `<ButtonLink>` for navigation. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size, block, loading, leftIcon, rightIcon, children, disabled, type = "button", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size, block }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Spinner size="sm" /> : leftIcon}
      {children}
      {rightIcon}
    </button>
  );
});

export interface ButtonLinkProps extends ComponentProps<typeof Link>, Variants {
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  external?: boolean;
}

/** Link styled as a button (same variants as `<Button>`). */
export function ButtonLink({ className, variant, size, block, leftIcon, rightIcon, children, external, ...props }: ButtonLinkProps) {
  return (
    <Link
      className={cn(buttonVariants({ variant, size, block }), className)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...props}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </Link>
  );
}
