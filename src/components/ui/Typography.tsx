import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Centered max-width wrapper with responsive side padding. */
export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("mx-auto w-full max-w-6xl px-5 sm:px-8", className)} {...props} />;
}

export interface PageHeaderProps {
  title: ReactNode;
  lead?: ReactNode;
  eyebrow?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/** Eyebrow + serif H1 + lead paragraph used at the top of every page. */
export function PageHeader({ title, lead, eyebrow, actions, className }: PageHeaderProps) {
  return (
    <div className={cn("mb-8", actions && "flex flex-wrap items-start justify-between gap-4", className)}>
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="text-3xl font-semibold text-forest-900 sm:text-4xl">{title}</h1>
        {lead && <p className="mt-3 max-w-3xl text-lg leading-relaxed text-charcoal-700">{lead}</p>}
      </div>
      {actions}
    </div>
  );
}

export function SectionTitle({ className, ...props }: ComponentProps<"h2">) {
  return <h2 className={cn("text-2xl font-semibold text-forest-900", className)} {...props} />;
}

/** Inline text link in the brand style. */
export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return <Link className={cn("font-semibold text-forest-700 hover:underline", className)} {...props} />;
}

/** List with small gold bullets. */
export function BulletList({ items, className }: { items: ReactNode[]; className?: string }) {
  return (
    <ul className={cn("space-y-2", className)}>
      {items.map((item, i) => (
        <li key={i} className="flex gap-3 text-charcoal-700">
          <span aria-hidden className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-gold-500" />
          {item}
        </li>
      ))}
    </ul>
  );
}

/** Ordered list with serif gold numbers. */
export function NumberedList({ items, className }: { items: ReactNode[]; className?: string }) {
  return (
    <ol className={cn("space-y-2", className)}>
      {items.map((item, i) => (
        <li key={i} className="flex gap-3 text-charcoal-700">
          <span className="font-display font-semibold text-gold-600">{i + 1}.</span>
          {item}
        </li>
      ))}
    </ol>
  );
}

/** Definition list item (label above value). */
export function DescriptionItem({ term, children, className }: { term: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <dt className="text-charcoal-500">{term}</dt>
      <dd className="font-medium">{children}</dd>
    </div>
  );
}
