"use client";

import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Reveal } from "@/components/motion";
import { Alert, ButtonLink, EmptyState, ProgressBar, TextLink } from "@/components/ui";
import { routes } from "@/config/routes";
import { applicationSections, getSection } from "@/data/application-form";
import { useI18n } from "@/hooks/useI18n";
import { useNavigate } from "@/hooks/useNavigate";
import { useSession } from "@/hooks/useSession";
import { cn } from "@/lib/utils";
import type { Application, FieldError, FormSection, SectionResponses } from "@/model/application";
import { computeProgress, isFieldVisible } from "@/services/application.service";
import { saveSection } from "@/store/actions/application.actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectActiveApplication, selectCohorts } from "@/store/selectors";
import { ApplicationField } from "./ApplicationField";
import { DocumentsSection } from "./DocumentsSection";

export interface ApplicationFormScreenProps {
  section: string;
}

/** One step of the multi-section application, with autosave and progress sidebar. */
export function ApplicationFormScreen({ section }: ApplicationFormScreenProps) {
  const { t, locale, href, fmt } = useI18n();
  const navigate = useNavigate();
  const app = useAppSelector(selectActiveApplication);
  const cohorts = useAppSelector(selectCohorts);
  const { user } = useSession();
  const def = getSection(section);

  useEffect(() => {
    if (!app) navigate(routes.apply, { replace: true });
  }, [app, navigate]);

  if (!app) return null;
  if (!def) return <EmptyState>404</EmptyState>;

  const index = applicationSections.findIndex((s) => s.key === section);
  const readOnly = app.status !== "DRAFT";
  const progress = computeProgress(app.responses);
  const cohort = cohorts.find((c) => c.id === app.cohortId);
  const stepHref = (i: number) => (i >= 0 && i < applicationSections.length ? href(routes.applyForm(applicationSections[i].key)) : null);
  const prev = stepHref(index - 1);
  const next = index === applicationSections.length - 1 ? href(routes.applyReview) : stepHref(index + 1);

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      <aside>
        <div className="rounded-xl border border-sand-200 bg-white p-4 lg:sticky lg:top-20">
          <p className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">{t.apply.progress}</p>
          <ProgressBar value={progress.overall} label={t.apply.progress} className="mt-2" />
          <p className="mt-1 text-sm font-semibold text-forest-900">{progress.overall}%</p>
          {cohort && (
            <p className="mt-2 text-xs text-charcoal-500">
              {t.apply.cohort}: <span className="font-medium text-charcoal-700">{cohort.name}</span>
            </p>
          )}
          <ol className="mt-4 space-y-0.5">
            {applicationSections.map((s, i) => {
              const current = s.key === section;
              return (
                <li key={s.key}>
                  <Link
                    href={href(routes.applyForm(s.key))}
                    aria-current={current ? "step" : undefined}
                    className={cn(
                      "flex items-center justify-between rounded-md px-2.5 py-2 text-sm transition-colors",
                      current ? "bg-forest-50 font-semibold text-forest-800" : "text-charcoal-700 hover:bg-sand-100",
                    )}
                  >
                    <span>
                      {i + 1}. {s.title[locale]}
                    </span>
                    {progress.per[s.key] === 100 ? (
                      <Check aria-label={t.apply.sectionDone} className="h-4 w-4 text-forest-600" />
                    ) : (
                      <span className="text-[11px] text-charcoal-500">{progress.per[s.key]}%</span>
                    )}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link href={href(routes.applyReview)} className="block rounded-md px-2.5 py-2 text-sm font-semibold text-gold-700 hover:bg-sand-100">
                → {t.apply.review}
              </Link>
            </li>
          </ol>
        </div>
      </aside>

      <section className="min-w-0">
        <p className="eyebrow mb-2">{fmt(t.apply.sectionOf, { n: index + 1, total: applicationSections.length })}</p>
        <div className="mb-5 space-y-3">
          {readOnly && (
            <Alert>
              {t.apply.readOnly}{" "}
              <TextLink href={href(routes.applyStatus)} className="underline">
                {t.apply.viewStatus}
              </TextLink>
            </Alert>
          )}
          {user && !user.verified && !readOnly && (
            <Alert variant="warn">
              {t.auth.verifySent}{" "}
              <TextLink href={href(routes.outbox)} className="text-gold-700 underline">
                {locale === "fr" ? "Ouvrir la boîte d'envoi (démo)" : "Open demo outbox"}
              </TextLink>
            </Alert>
          )}
        </div>
        <Reveal key={section} className="rounded-xl border border-sand-200 bg-white p-6 sm:p-8">
          {section === "documents" ? (
            <>
              <h1 className="mb-3 text-2xl font-semibold text-forest-900 sm:text-3xl">{def.title[locale]}</h1>
              {def.intro && <p className="mb-6 rounded-lg bg-forest-50 px-4 py-3 text-sm text-forest-800">{def.intro[locale]}</p>}
              <DocumentsSection app={app} readOnly={readOnly} />
              <div className="mt-8 flex justify-between border-t border-sand-200 pt-5">
                {prev ? (
                  <ButtonLink href={prev} variant="secondary" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                    {t.common.back}
                  </ButtonLink>
                ) : (
                  <span />
                )}
                <ButtonLink href={href(routes.applyReview)} rightIcon={<ArrowRight className="h-4 w-4" />}>
                  {t.apply.review}
                </ButtonLink>
              </div>
            </>
          ) : (
            <SectionForm key={`${app.id}-${section}`} app={app} def={def} readOnly={readOnly} prev={prev} next={next} />
          )}
        </Reveal>
      </section>
    </div>
  );
}

interface SectionFormProps {
  app: Application;
  def: FormSection;
  readOnly: boolean;
  prev: string | null;
  next: string | null;
}

type SaveState = { kind: "idle" } | { kind: "saving" } | { kind: "saved"; at: string };

/** Local editing state of a section; the store is updated by the autosave. */
function SectionForm({ app, def, readOnly, prev, next }: SectionFormProps) {
  const { t, locale } = useI18n();
  const dispatch = useAppDispatch();
  const [values, setValues] = useState<SectionResponses>(() => app.responses[def.key] ?? {});
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [save, setSave] = useState<SaveState>({ kind: "idle" });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latest = useRef(values);
  const dirty = useRef(false);

  /** Fields whose value controls the visibility of others (saved immediately). */
  const drivers = useMemo(() => new Set(def.fields.map((f) => f.showIf?.field).filter(Boolean)), [def]);

  const persist = (data: SectionResponses) => {
    // Hidden fields are not part of the submitted form (same as the standalone).
    const visible: SectionResponses = {};
    for (const field of def.fields) {
      if (!isFieldVisible(field, data)) continue;
      if (data[field.name] !== undefined) visible[field.name] = data[field.name];
      if (field.allowUnknown) visible[`${field.name}__na`] = data[`${field.name}__na`];
    }
    setErrors(dispatch(saveSection(def.key, visible)));
    dirty.current = false;
    setSave({ kind: "saved", at: new Date().toLocaleTimeString(locale) });
  };

  // Flush a pending save when leaving the section.
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      if (dirty.current) persist(latest.current);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const update = (name: string, value: unknown, immediate = false) => {
    if (readOnly) return;
    const nextValues = { ...latest.current, [name]: value } as SectionResponses;
    latest.current = nextValues;
    dirty.current = true;
    setValues(nextValues);
    setSave({ kind: "saving" });
    clearTimeout(timer.current);
    const field = def.fields.find((f) => f.name === name.replace(/__na$/, ""));
    const instant = immediate || drivers.has(name) || name.endsWith("__na") || field?.type === "yesno" || field?.type === "checkbox";
    if (instant) persist(nextValues);
    else timer.current = setTimeout(() => persist(latest.current), 500);
  };

  const errorMap = Object.fromEntries(errors.map((e) => [e.field, t.apply.fieldErrors[e.code]]));

  return (
    <>
      <div className="mb-6 flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-forest-900 sm:text-3xl">{def.title[locale]}</h1>
        {!readOnly && (
          <span aria-live="polite" className="text-xs font-medium text-charcoal-500">
            {save.kind === "saving" ? t.apply.autosaving : save.kind === "saved" ? `${t.apply.autosaved} · ${save.at}` : ""}
          </span>
        )}
      </div>
      {def.intro && <p className="mb-6 rounded-lg bg-forest-50 px-4 py-3 text-sm text-forest-800">{def.intro[locale]}</p>}
      <form className="grid gap-5 sm:grid-cols-2" noValidate onSubmit={(e) => e.preventDefault()}>
        {def.fields
          .filter((field) => isFieldVisible(field, values))
          .map((field) => (
            <div key={field.name} className={cn(!field.half && "sm:col-span-2")}>
              <ApplicationField
                field={field}
                values={values}
                readOnly={readOnly}
                errors={errorMap}
                onChange={(name, value) => update(name, value)}
                onAddRow={(name) => {
                  const rows = Array.isArray(latest.current[name]) ? (latest.current[name] as Record<string, unknown>[]) : [];
                  update(name, [...rows, {}], true);
                }}
                onRemoveRow={(name, i) => {
                  const rows = (latest.current[name] as Record<string, unknown>[]) ?? [];
                  update(
                    name,
                    rows.filter((_, j) => j !== i),
                    true,
                  );
                }}
              />
            </div>
          ))}
        <div className="mt-4 flex flex-wrap justify-between gap-3 border-t border-sand-200 pt-5 sm:col-span-2">
          {prev ? (
            <ButtonLink href={prev} variant="secondary" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              {t.common.back}
            </ButtonLink>
          ) : (
            <span />
          )}
          {next && (
            <ButtonLink href={next} rightIcon={<ArrowRight className="h-4 w-4" />}>
              {readOnly ? t.common.next : t.apply.saveAndContinue}
            </ButtonLink>
          )}
        </div>
      </form>
    </>
  );
}
