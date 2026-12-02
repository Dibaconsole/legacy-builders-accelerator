"use client";

import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { Badge, Card, Disclosure } from "@/components/ui";
import { milestones, phases } from "@/data/curriculum";
import { useI18n } from "@/hooks/useI18n";
import { useAppSelector } from "@/store/hooks";
import { selectSprints } from "@/store/selectors";

/** Phase-by-phase list of weeks with collapsible deliverables (public curriculum page). */
export function CurriculumOverview() {
  const { t, pick, locale } = useI18n();
  const c = t.curriculum;
  const sprints = useAppSelector(selectSprints);
  return (
    <>
      {phases.map((phase, index) => (
        <section key={index} className="mt-10">
          <Reveal inView>
            <h2 className="border-b border-sand-200 pb-2 text-2xl font-semibold text-forest-900">
              <span className="text-gold-600">
                {c.phase} {index + 1} ·
              </span>{" "}
              {pick(phase)}
            </h2>
          </Reveal>
          <Stagger inView className="mt-5 grid gap-4 md:grid-cols-2">
            {sprints
              .filter((s) => s.phase === index)
              .map((sprint) => (
                <StaggerItem key={sprint.week}>
                  <Card className="h-full">
                    <p className="eyebrow">
                      {c.week} {sprint.week}
                    </p>
                    <h3 className="mt-1 text-xl font-semibold text-forest-900">{pick(sprint.title)}</h3>
                    <p className="mt-1 text-sm text-charcoal-700">
                      <span className="font-semibold">{c.outcome}:</span> {pick(sprint.outcome)}
                    </p>
                    <Disclosure
                      className="mt-3"
                      summary={
                        <span className="text-sm font-semibold text-forest-700">
                          {c.deliverables} ({sprint.dels.length})
                        </span>
                      }
                      summaryClassName="justify-start"
                    >
                      <ul className="mt-2 space-y-2 text-sm">
                        {sprint.dels.map((d) => (
                          <li key={d.code}>
                            <span className="font-semibold text-forest-900">{pick(d.title)}:</span>{" "}
                            <span className="text-charcoal-700">{pick(d.instruction)}</span>
                          </li>
                        ))}
                      </ul>
                    </Disclosure>
                  </Card>
                </StaggerItem>
              ))}
            <StaggerItem className="flex items-center gap-3 rounded-xl border border-gold-200 bg-gold-100/60 px-5 py-4 md:col-span-2">
              <Badge tone="gold">{`${c.milestone} ${index + 1}`}</Badge>
              <span className="font-semibold text-forest-900">{milestones[index][locale]}</span>
            </StaggerItem>
          </Stagger>
        </section>
      ))}
    </>
  );
}
