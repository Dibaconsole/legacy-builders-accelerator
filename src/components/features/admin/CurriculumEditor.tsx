"use client";

import { useState, type FormEvent } from "react";
import { RequirePermission } from "@/components/layout/RequirePermission";
import { Stagger, StaggerItem } from "@/components/motion";
import { Alert, Badge, Button, Disclosure, Input, PageHeader, Select, Textarea, useToast } from "@/components/ui";
import { deliverableCount } from "@/data/curriculum";
import { locales } from "@/i18n/config";
import { useI18n } from "@/hooks/useI18n";
import type { Localized } from "@/model/common";
import type { Deliverable, Sprint, TranslationStatus } from "@/model/curriculum";
import { updateDeliverableTranslation, updateSprintTranslation } from "@/store/actions/program.actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectCohorts, selectSprints } from "@/store/selectors";

const TR_STATUSES: TranslationStatus[] = ["SOURCE", "DRAFT", "NEEDS_REVIEW", "APPROVED"];

function useTrOptions() {
  const { t } = useI18n();
  return TR_STATUSES.map((s) => ({ value: s, label: t.admin.trStatus[s] }));
}

interface SprintFormProps {
  sprint: Sprint;
  index: number;
}

/** EN / FR title + outcome of a sprint, with its translation status. */
function SprintForm({ sprint, index }: SprintFormProps) {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const toast = useToast();
  const options = useTrOptions();
  const [title, setTitle] = useState<Localized>(sprint.title);
  const [outcome, setOutcome] = useState<Localized>(sprint.outcome);
  const [status, setStatus] = useState<TranslationStatus>(sprint.trStatus);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (await dispatch(updateSprintTranslation(index, { title, outcome, trStatus: status }))) toast(t.common.saved, { kind: "success" });
  };

  return (
    <form onSubmit={onSubmit} className="grid gap-4 lg:grid-cols-2">
      {locales.map((l) => (
        <div key={l} className="space-y-2 rounded-lg bg-sand-50 p-4">
          <span className="text-xs font-bold uppercase">{l}</span>
          <Input aria-label={`title ${l}`} value={title[l]} onChange={(e) => setTitle({ ...title, [l]: e.target.value })} />
          <Input aria-label={`outcome ${l}`} value={outcome[l]} onChange={(e) => setOutcome({ ...outcome, [l]: e.target.value })} />
        </div>
      ))}
      <div className="flex gap-2 lg:col-span-2">
        <Select
          className="w-56"
          aria-label={t.admin.translation}
          value={status}
          options={options}
          searchable={false}
          onChange={(v) => setStatus(v as TranslationStatus)}
        />
        <Button type="submit" variant="secondary">
          {t.common.save}
        </Button>
      </div>
    </form>
  );
}

interface DeliverableFormProps {
  deliverable: Deliverable;
  index: number;
  dIndex: number;
}

function DeliverableForm({ deliverable, index, dIndex }: DeliverableFormProps) {
  const { t } = useI18n();
  const dispatch = useAppDispatch();
  const toast = useToast();
  const options = useTrOptions();
  const [title, setTitle] = useState<Localized>(deliverable.title);
  const [instruction, setInstruction] = useState<Localized>(deliverable.instruction);
  const [status, setStatus] = useState<TranslationStatus>(deliverable.trStatus);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (await dispatch(updateDeliverableTranslation(index, dIndex, { title, instruction, trStatus: status })))
      toast(t.common.saved, { kind: "success" });
  };

  return (
    <form onSubmit={onSubmit}>
      <p className="mb-2 flex flex-wrap items-center gap-2 text-sm font-semibold text-forest-900">
        {deliverable.code} · {deliverable.title.en}
        {deliverable.code === "D07" && <Badge tone="green">20-part guidance</Badge>}
        <Badge tone={deliverable.trStatus === "APPROVED" ? "green" : "gold"}>{t.admin.trStatus[deliverable.trStatus]}</Badge>
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        {locales.map((l) => (
          <div key={l} className="space-y-2 rounded-lg border border-sand-200 p-3">
            <span className="text-xs font-bold uppercase">{l}</span>
            <Input aria-label={`${deliverable.code} title ${l}`} value={title[l]} onChange={(e) => setTitle({ ...title, [l]: e.target.value })} />
            <Textarea
              rows={2}
              aria-label={`${deliverable.code} instruction ${l}`}
              value={instruction[l]}
              onChange={(e) => setInstruction({ ...instruction, [l]: e.target.value })}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2">
        <Select
          className="w-56"
          aria-label={t.admin.translation}
          value={status}
          options={options}
          searchable={false}
          onChange={(v) => setStatus(v as TranslationStatus)}
        />
        <Button type="submit" variant="secondary">
          {t.common.save}
        </Button>
      </div>
    </form>
  );
}

/** Curriculum translation management (V9 prototype baseline). */
export function CurriculumEditor() {
  const { t, locale, pick } = useI18n();
  const fr = locale === "fr";
  const sprints = useAppSelector(selectSprints);
  const locked = useAppSelector(selectCohorts).some((c) => c.status !== "PLANNING");

  return (
    <RequirePermission anyOf={["curriculum:manage"]}>
      <PageHeader
        eyebrow={t.admin.curriculum}
        title={`v1 · ${fr ? "Référence prototype V9" : "V9 prototype baseline"}`}
        lead={`${sprints.length} sprints · ${deliverableCount} ${t.curriculum.deliverables.toLowerCase()}`}
      />
      {locked && (
        <Alert variant="warn" className="mb-6">
          {fr
            ? "Démo : dans la plateforme, une version utilisée par une cohorte active est verrouillée et les modifications passent par une nouvelle version brouillon. Ici, l'édition reste ouverte pour la démonstration de la traduction."
            : "Demo: in the platform, a version used by an active cohort is locked and edits go into a new draft version. Editing is left open here to demonstrate translation management."}
        </Alert>
      )}
      <Stagger step={0.03} className="space-y-4">
        {sprints.map((sprint, i) => (
          <StaggerItem key={sprint.week}>
            <Disclosure
              className="rounded-xl border border-sand-200 bg-white"
              summaryClassName="px-5 py-4"
              contentClassName="space-y-6 border-t border-sand-200 p-5"
              summary={
                <>
                  <span className="eyebrow mr-2">
                    {t.curriculum.week} {sprint.week}
                  </span>
                  <span className="font-semibold text-forest-900">{pick(sprint.title)}</span>{" "}
                  <span className="text-xs text-charcoal-500">({sprint.dels.length})</span>
                </>
              }
            >
              <SprintForm sprint={sprint} index={i} />
              {sprint.dels.map((d, j) => (
                <DeliverableForm key={d.code} deliverable={d} index={i} dIndex={j} />
              ))}
            </Disclosure>
          </StaggerItem>
        ))}
      </Stagger>
    </RequirePermission>
  );
}
