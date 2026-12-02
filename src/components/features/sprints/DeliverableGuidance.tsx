"use client";

import type { ReactNode } from "react";
import { guidance } from "@/data/curriculum";
import { useI18n } from "@/hooks/useI18n";
import { cn } from "@/lib/utils";

export interface DeliverableGuidanceProps {
  code: string;
}

/** Full 20-part brief of a deliverable (only D07 is authored; others show a pending note). */
export function DeliverableGuidance({ code }: DeliverableGuidanceProps) {
  const { t, locale, fmt } = useI18n();
  const s = t.sprint;
  const brief = guidance[code]?.[locale];
  if (!brief) return <p className="rounded-lg bg-sand-50 px-4 py-3 text-sm text-charcoal-700">{s.guidancePending}</p>;

  const list = (items: string[]) => (
    <ul className="mt-1 list-disc space-y-0.5 pl-5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
  const block = (title: string, content: ReactNode, className = "") => (
    <div className={className}>
      <h4 className="text-xs font-bold uppercase tracking-wider text-gold-700">{title}</h4>
      <div className="mt-1 text-sm leading-relaxed text-charcoal-700">{content}</div>
    </div>
  );

  return (
    <div className="grid gap-5 rounded-lg border border-sand-200 bg-sand-50 p-5 md:grid-cols-2">
      {block(s.objectiveLabel, brief.objective)}
      {block(s.whyItMatters, brief.whyItMatters)}
      {block(s.learning, brief.learningOutcome)}
      {block(
        s.effort,
        <>
          {fmt(s.hours, { n: brief.estimatedHours })}
          <p className="mt-1 text-xs">
            {s.minimum}: {brief.configurableMinimum.note}
          </p>
        </>,
      )}
      {block(
        s.steps,
        <div className="grid gap-4 sm:grid-cols-3">
          {(["before", "during", "after"] as const).map((phase) => (
            <div key={phase}>
              <p className="font-semibold text-forest-900">{s[phase]}</p>
              {list(brief.steps[phase])}
            </div>
          ))}
        </div>,
        "md:col-span-2",
      )}
      {block(s.requiredSubmission, list(brief.requiredSubmission))}
      {block(s.africa, brief.africanMarketConsiderations)}
      {block(
        s.rubric,
        <table className="mt-1 w-full text-sm">
          <tbody>
            {brief.rubric.map((r) => (
              <tr key={r.criterion} className="border-b border-sand-200">
                <td className="py-1">{r.criterion}</td>
                <td className={cn("py-1 text-right font-semibold")}>{r.weight}%</td>
              </tr>
            ))}
          </tbody>
        </table>,
      )}
      {block(s.acceptance, brief.acceptanceCriteria)}
      {block(s.mistakes, list(brief.commonMistakes))}
    </div>
  );
}
