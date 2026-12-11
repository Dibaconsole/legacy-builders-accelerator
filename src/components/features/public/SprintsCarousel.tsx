"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { Reveal } from "@/components/motion";
import { Container, DragScroller, RoundArrow, type DragScrollerHandle } from "@/components/ui";
import { routes } from "@/config/routes";
import { phases } from "@/data/curriculum";
import { useI18n } from "@/hooks/useI18n";
import { useAppSelector } from "@/store/hooks";
import { selectSprints } from "@/store/selectors";

/**
 * "Sixteen sprints" section: heading, drag hint, previous / next buttons and the draggable
 * row of sprint cards (reads the admin-editable curriculum).
 */
export function SprintsCarousel() {
  const { t, href, pick } = useI18n();
  const h = t.home;
  const sprints = useAppSelector(selectSprints);
  const rail = useRef<DragScrollerHandle>(null);
  const railId = "sprint-rail";

  return (
    <section className="mt-24 overflow-hidden">
      <Container>
        <Reveal inView className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow mb-2">{h.eyebrows.sprints}</p>
            <h2 className="max-w-2xl text-3xl text-forest-900 sm:text-4xl">{h.sprintsTitle}</h2>
            <p className="mt-2 text-charcoal-700">{h.sprintsLead}</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="drag-hint" aria-hidden>
              {h.drag} <span className="dot">→</span>
            </span>
            <button type="button" className="round-btn" aria-controls={railId} aria-label={h.prev} onClick={() => rail.current?.page(-1)}>
              <ChevronLeft className="h-4 w-4" aria-hidden />
            </button>
            <button type="button" className="round-btn" aria-controls={railId} aria-label={h.next} onClick={() => rail.current?.page(1)}>
              <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </Reveal>
      </Container>
      <Reveal inView from="fade">
        <DragScroller
          ref={rail}
          id={railId}
          label={h.dragHint}
          // Padding aligns the first card with the page container; scroll-padding keeps snapping aligned too.
          className="mt-8 gap-4 px-5 pb-6 pt-2 scroll-px-5 sm:px-[max(2rem,calc((100vw-72rem)/2+2rem))] sm:scroll-px-[max(2rem,calc((100vw-72rem)/2+2rem))]"
        >
          {sprints.map((sprint) => (
            <Link
              key={sprint.week}
              href={href(routes.curriculum)}
              draggable={false}
              className="lift group flex w-72 flex-none flex-col justify-between rounded-[22px] border border-sand-200 bg-white p-6 shadow-card sm:w-80"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-display text-5xl text-forest-100 transition-colors group-hover:text-forest-800">
                    {String(sprint.week).padStart(2, "0")}
                  </span>
                  <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-xs font-semibold text-forest-600">
                    {pick(phases[sprint.phase])}
                  </span>
                </div>
                <h3 className="mt-4 text-xl text-forest-900">{pick(sprint.title)}</h3>
                <p className="mt-2 text-sm text-charcoal-700">{pick(sprint.outcome)}</p>
              </div>
              <span className="mt-6 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-forest-800">
                {sprint.dels.length} {t.curriculum.deliverables}
                <RoundArrow size={13} className="!h-8 !w-8 bg-forest-50 group-hover:rotate-45" />
              </span>
            </Link>
          ))}
        </DragScroller>
      </Reveal>
    </section>
  );
}
