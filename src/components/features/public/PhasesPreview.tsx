"use client";

import { Stagger, StaggerItem } from "@/components/motion";
import { Card } from "@/components/ui";
import { phases } from "@/data/curriculum";
import { useI18n } from "@/hooks/useI18n";
import { useAppSelector } from "@/store/hooks";
import { selectSprints } from "@/store/selectors";

/** Four phase cards listing the (admin-editable) sprint titles. */
export function PhasesPreview() {
  const { t, pick } = useI18n();
  const sprints = useAppSelector(selectSprints);
  return (
    <Stagger inView className="mt-8 grid gap-5 md:grid-cols-4">
      {phases.map((phase, index) => {
        const weeks = sprints.filter((s) => s.phase === index);
        return (
          <StaggerItem key={index}>
            <Card className="h-full">
              <p className="eyebrow">
                {t.curriculum.phase} {index + 1} · {t.curriculum.week} {weeks[0]?.week}–{weeks[weeks.length - 1]?.week}
              </p>
              <h3 className="mt-2 text-2xl font-semibold text-forest-900">{pick(phase)}</h3>
              <ul className="mt-3 space-y-1.5 text-sm text-charcoal-700">
                {weeks.map((w) => (
                  <li key={w.week}>{pick(w.title)}</li>
                ))}
              </ul>
            </Card>
          </StaggerItem>
        );
      })}
    </Stagger>
  );
}
