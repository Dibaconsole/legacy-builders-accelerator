import type { ReactNode } from "react";
import { Reveal } from "@/components/motion";
import { Container, EmptyState, PageHeader } from "@/components/ui";
import { cn } from "@/lib/utils";

export interface SimplePageProps {
  title: string;
  lead?: string;
  eyebrow?: string;
  empty?: string;
  children?: ReactNode;
  narrow?: boolean;
}

/** Title + lead + optional empty state / content (events, stories, mentors, legal…). */
export function SimplePage({ title, lead, eyebrow, empty, children, narrow }: SimplePageProps) {
  return (
    <Container className={cn("py-14", narrow && "max-w-3xl")}>
      <Reveal>
        <PageHeader title={title} lead={lead} eyebrow={eyebrow} />
      </Reveal>
      <Reveal delay={0.1}>
        {empty && <EmptyState>{empty}</EmptyState>}
        {children}
      </Reveal>
    </Container>
  );
}
