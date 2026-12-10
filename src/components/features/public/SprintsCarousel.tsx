"use client";

import Link from "next/link";
import { Reveal } from "@/components/motion";
import { DragScroller } from "@/components/ui";
import { routes } from "@/config/routes";
import { phases } from "@/data/curriculum";
import { useI18n } from "@/hooks/useI18n";
import { useAppSelector } from "@/store/hooks";
import { selectSprints } from "@/store/selectors";

/** Sixteen sprint cards in a draggable row (reads the admin-editable curriculum). */
export function SprintsCarousel() {
  const { t, href, pick } = useI18n();
  const sprints = useAppSelector(selectSprints);
  return (
    <Reveal inView>
      <DragScroller
        label={t.home.dragHint}
        // Padding aligns the first card with the page container; scroll-padding keeps snapping aligned too.
        className="mt-8 gap-4 px-5 pb-4 scroll-px-5 sm:px-[max(2rem,calc((100vw-72rem)/2+2rem))] sm:scroll-px-[max(2rem,calc((100vw-72rem)/2+2rem))]"
      >
        {sprints.map((sprint) => (
          <Link
            key={sprint.week}
            href={href(routes.curriculum)}
            draggable={false}
            className="lift group flex w-72 flex-none flex-col justify-between rounded-2xl border border-sand-200 bg-white p-6 sm:w-80"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="font-display text-5xl font-semibold text-forest-100 transition-colors group-hover:text-gold-200">
                  {String(sprint.week).padStart(2, "0")}
                </span>
                <span className="rounded-full bg-forest-50 px-2.5 py-0.5 text-[11px] font-semibold text-forest-800">
                  {pick(phases[sprint.phase])}
                </span>
              </div>
              <h3 className="mt-4 text-xl font-semibold text-forest-900">{pick(sprint.title)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal-700">{pick(sprint.outcome)}</p>
            </div>
            <p className="arrow-link mt-6 text-xs font-semibold uppercase tracking-wider text-gold-700">
              {sprint.dels.length} {t.curriculum.deliverables} <span className="arrow">↗</span>
            </p>
          </Link>
        ))}
      </DragScroller>
    </Reveal>
  );
}
