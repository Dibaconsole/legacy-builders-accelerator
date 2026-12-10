"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { RequirePermission } from "@/components/layout/RequirePermission";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { Badge, Button, Card, DatePicker, DescriptionItem, Field, Input, PageHeader, Select, useToast } from "@/components/ui";
import { intlLocale, localeLabels, locales, type Locale } from "@/i18n/config";
import { useI18n } from "@/hooks/useI18n";
import { countryName, countryOptions } from "@/lib/format";
import type { CohortStatus } from "@/model/platform";
import { changeCohortStatus, createCohort } from "@/store/actions/program.actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectCohorts, selectEnrollments } from "@/store/selectors";

const COHORT_STATUSES: CohortStatus[] = ["PLANNING", "ADMISSIONS_OPEN", "ADMISSIONS_CLOSED", "IN_PROGRESS", "COMPLETED"];

const schema = z.object({
  name: z.string().trim().min(1),
  status: z.enum(COHORT_STATUSES as [CohortStatus, ...CohortStatus[]]),
  country: z.string().min(2),
  language: z.enum(locales),
  capacity: z.string().regex(/^\d*$/),
  deadline: z.string(),
  start: z.string(),
  end: z.string(),
});

type CohortForm = z.infer<typeof schema>;

/** Cohort cards with live status switch + creation form. */
export function CohortsManager() {
  const { t, locale, date } = useI18n();
  const a = t.admin;
  const dispatch = useAppDispatch();
  const toast = useToast();
  const cohorts = useAppSelector(selectCohorts);
  const enrollments = useAppSelector(selectEnrollments);
  const statusOptions = COHORT_STATUSES.map((s) => ({ value: s, label: a.cohortStatus[s] }));

  const defaults: CohortForm = { name: "", status: "PLANNING", country: "CM", language: locale, capacity: "", deadline: "", start: "", end: "" };
  const { register, control, handleSubmit, reset, formState } = useForm<CohortForm>({ resolver: zodResolver(schema), defaultValues: defaults });

  const onSubmit = async (data: CohortForm) => {
    if (!(await dispatch(createCohort({ ...data, capacity: data.capacity ? Number(data.capacity) : null })))) return;
    toast(t.common.saved, { kind: "success" });
    reset(defaults);
  };

  const dateField = (name: "deadline" | "start" | "end", label: string) => (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <Field label={label}>
          <DatePicker value={field.value} onChange={field.onChange} locale={intlLocale[locale]} clearLabel={t.common.delete} />
        </Field>
      )}
    />
  );

  return (
    <RequirePermission anyOf={["cohort:manage"]}>
      <PageHeader title={a.cohorts} />
      <Stagger className="grid gap-4 md:grid-cols-2">
        {cohorts.map((c) => (
          <StaggerItem key={c.id}>
            <Card className="h-full">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold text-forest-900">{c.name}</h2>
                  <p className="text-xs text-charcoal-500">
                    v1 · {c.language.toUpperCase()} · {countryName(c.country, locale)}
                  </p>
                </div>
                <Badge tone="gold">{a.cohortStatus[c.status]}</Badge>
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <DescriptionItem term={a.deadline}>{date(c.deadline)}</DescriptionItem>
                <DescriptionItem term={a.startDate}>{date(c.start)}</DescriptionItem>
                <DescriptionItem term={a.capacity}>{c.capacity ?? "-"}</DescriptionItem>
                <DescriptionItem term={a.enrolled}>{enrollments.filter((e) => e.cohortId === c.id).length}</DescriptionItem>
              </dl>
              <div className="mt-3">
                <Select
                  aria-label={t.common.status}
                  value={c.status}
                  options={statusOptions}
                  searchable={false}
                  onChange={(v) => dispatch(changeCohortStatus(c.id, v as CohortStatus))}
                  className="sm:w-60"
                />
              </div>
            </Card>
          </StaggerItem>
        ))}
      </Stagger>

      <Reveal delay={0.1}>
        <Card className="mt-8">
          <h2 className="mb-4 text-lg font-semibold text-forest-900">{a.newCohort}</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" noValidate>
            <Field label={a.cohortName} required className="sm:col-span-2" error={formState.errors.name && t.apply.fieldErrors.required}>
              <Input {...register("name")} />
            </Field>
            <Controller
              control={control}
              name="status"
              render={({ field }) => (
                <Field label={t.common.status}>
                  <Select value={field.value} onChange={field.onChange} options={statusOptions} searchable={false} />
                </Field>
              )}
            />
            <Controller
              control={control}
              name="country"
              render={({ field }) => (
                <Field label={t.common.country}>
                  <Select value={field.value} onChange={field.onChange} options={countryOptions(locale)} searchable searchPlaceholder={t.common.search} />
                </Field>
              )}
            />
            <Controller
              control={control}
              name="language"
              render={({ field }) => (
                <Field label={a.language}>
                  <Select
                    value={field.value}
                    onChange={(v) => field.onChange(v as Locale)}
                    options={locales.map((l) => ({ value: l, label: localeLabels[l] }))}
                    searchable={false}
                  />
                </Field>
              )}
            />
            <Field label={a.capacity} error={formState.errors.capacity && t.apply.fieldErrors.number}>
              <Input type="number" min={1} {...register("capacity")} />
            </Field>
            {dateField("deadline", a.deadline)}
            {dateField("start", a.startDate)}
            {dateField("end", a.endDate)}
            <p className="text-xs text-charcoal-500 sm:col-span-2 lg:col-span-3">
              {a.fee}: {t.common.toBeConfirmed}. {a.feeNote}
            </p>
            <div>
              <Button type="submit">{t.common.save}</Button>
            </div>
          </form>
        </Card>
      </Reveal>
    </RequirePermission>
  );
}
