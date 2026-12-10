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
  /** Banner shown between the header and the content (photo). */
  media?: ReactNode;
}

/** Title + lead + optional empty state / content (events, stories, mentors, legal…). */
export function SimplePage({ title, lead, eyebrow, empty, children, narrow, media }: SimplePageProps) {
  return (
    <Container className={cn("py-14", narrow && "max-w-3xl")}>
      <Reveal>
        <PageHeader title={title} lead={lead} eyebrow={eyebrow} />
      </Reveal>
      <Reveal delay={0.1}>
        {media}
        {empty && <EmptyState>{empty}</EmptyState>}
        {children}
      </Reveal>
    </Container>
  );
}
