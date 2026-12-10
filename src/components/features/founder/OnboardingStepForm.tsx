"use client";

import { useState, type FormEvent } from "react";
import { Reveal } from "@/components/motion";
import { Alert, Button, ButtonLink, Card, Checkbox, EmptyState, Field, Input, PageHeader, RadioGroup, Select, Textarea } from "@/components/ui";
import { routes } from "@/config/routes";
import { siteConfig } from "@/config/site";
import { industryOptions, stageOptions } from "@/data/application-form";
import { isSelfServiceStep, type SelfServiceStep } from "@/data/onboarding";
import { useI18n } from "@/hooks/useI18n";
import { useNavigate } from "@/hooks/useNavigate";
import { useSession } from "@/hooks/useSession";
import { isLocale, localeLabels, locales } from "@/i18n/config";
import { completeOnboardingStep } from "@/store/actions/program.actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectCurrentEnrollment } from "@/store/selectors";

export interface OnboardingStepFormProps {
  step: string;
}

/** Self-service onboarding step (profile, company, preferences, goals, baseline, co-founders, orientation). */
export function OnboardingStepForm({ step }: OnboardingStepFormProps) {
  const { t } = useI18n();
  const { user } = useSession();
  const enrollment = useAppSelector(selectCurrentEnrollment);
  if (!user || !enrollment || !isSelfServiceStep(step)) return <EmptyState>404</EmptyState>;
  return (
    <StepForm
      key={step}
      step={step}
      initial={{
        firstName: user.first,
        lastName: user.last,
        name: enrollment.venture.name,
        industry: enrollment.venture.industry ?? "",
        stage: enrollment.venture.stage ?? "",
        lang: user.locale,
        tz: user.tz,
      }}
      titles={{
        profile: t.founder.profileTitle,
        company: t.founder.companyTitle,
        preferences: t.founder.settingsTitle,
        goals: t.founder.goalsTitle,
        baseline: t.founder.baselineTitle,
        cofounders: t.founder.cofoundersTitle,
        orientation: t.founder.orientationTitle,
      }}
    />
  );
}

interface StepFormProps {
  step: SelfServiceStep;
  initial: Record<string, string>;
  titles: Record<SelfServiceStep, string>;
}

/** Fields required per step (validated before completion). */
const required: Record<SelfServiceStep, string[]> = {
  profile: ["firstName", "lastName", "bio"],
  company: ["name"],
  preferences: [],
  goals: ["goal1", "goal2", "goal3"],
  baseline: Array.from({ length: 8 }, (_, i) => `a${i}`),
  cofounders: [],
  orientation: ["ack"],
};

/** Form values recorded with each completed step. */
const stepKeys: Record<SelfServiceStep, string[]> = {
  ...required,
  company: ["name", "industry", "stage"],
  preferences: ["lang", "tz"],
  cofounders: ["emails"],
};

function StepForm({ step, initial, titles }: StepFormProps) {
  const { t, locale, fmt } = useI18n();
  const f = t.founder;
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [data, setData] = useState<Record<string, string>>(initial);
  const [missing, setMissing] = useState<string[]>([]);
  const set = (key: string) => (value: string) => {
    setData((d) => ({ ...d, [key]: value }));
    setMissing((m) => m.filter((k) => k !== key));
  };
  const err = (key: string) => (missing.includes(key) ? t.apply.fieldErrors.required : undefined);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const empty = required[step].filter((key) => !data[key]?.trim());
    if (empty.length) return setMissing(empty);
    const payload = Object.fromEntries(stepKeys[step].map((key) => [key, (data[key] ?? "").trim()]));
    if (!(await dispatch(completeOnboardingStep(step, payload)))) return;
    navigate(routes.dashboard, step === "preferences" && isLocale(data.lang) ? { locale: data.lang } : undefined);
  };

  const emptyOption = { value: "", label: "-" };

  return (
    <div className="max-w-3xl">
      <PageHeader title={titles[step]} eyebrow={f.onboardingTitle} />
      <Reveal>
        <Card>
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            {step === "profile" && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={t.auth.firstName} required error={err("firstName")}>
                    <Input value={data.firstName} onChange={(e) => set("firstName")(e.target.value)} maxLength={80} />
                  </Field>
                  <Field label={t.auth.lastName} required error={err("lastName")}>
                    <Input value={data.lastName} onChange={(e) => set("lastName")(e.target.value)} maxLength={80} />
                  </Field>
                </div>
                <Field label="Bio" required error={err("bio")}>
                  <Textarea value={data.bio ?? ""} onChange={(e) => set("bio")(e.target.value)} />
                </Field>
              </>
            )}

            {step === "company" && (
              <>
                <Field label={t.admin.venture} required error={err("name")}>
                  <Input value={data.name} onChange={(e) => set("name")(e.target.value)} />
                </Field>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label={t.admin.industry}>
                    <Select
                      value={data.industry}
                      onChange={set("industry")}
                      options={[emptyOption, ...industryOptions.map((o) => ({ value: o.value, label: o.label[locale] }))]}
                    />
                  </Field>
                  <Field label={t.admin.stage}>
                    <Select
                      value={data.stage}
                      onChange={set("stage")}
                      options={[emptyOption, ...stageOptions.map((o) => ({ value: o.value, label: o.label[locale] }))]}
                    />
                  </Field>
                </div>
              </>
            )}

            {step === "preferences" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label={f.preferredLanguage}>
                  <Select value={data.lang} onChange={set("lang")} options={locales.map((l) => ({ value: l, label: localeLabels[l] }))} />
                </Field>
                <Field label={f.timezone}>
                  <Select value={data.tz} onChange={set("tz")} options={siteConfig.timezones.map((tz) => ({ value: tz, label: tz }))} />
                </Field>
              </div>
            )}

            {step === "goals" &&
              [1, 2, 3].map((n) => (
                <Field key={n} label={fmt(f.goalN, { n })} required error={err(`goal${n}`)}>
                  <Textarea rows={2} value={data[`goal${n}`] ?? ""} onChange={(e) => set(`goal${n}`)(e.target.value)} />
                </Field>
              ))}

            {step === "baseline" && (
              <>
                <Alert>{f.baselineNote}</Alert>
                <p className="text-xs text-charcoal-500">{f.baselineScale}</p>
                {f.baselineAreas.map((area, i) => (
                  <div key={area} className="flex flex-wrap items-center justify-between gap-2 border-b border-sand-200 pb-3">
                    <span className="text-sm font-medium">
                      {area}
                      {missing.includes(`a${i}`) && <span className="ml-2 text-xs text-red-700">{t.apply.fieldErrors.required}</span>}
                    </span>
                    <RadioGroup
                      legend={area}
                      srOnlyLegend
                      variant="inline"
                      required
                      value={data[`a${i}`]}
                      onChange={set(`a${i}`)}
                      error={missing.includes(`a${i}`)}
                      options={[1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: n }))}
                    />
                  </div>
                ))}
              </>
            )}

            {step === "cofounders" && (
              <>
                <Alert>{f.cofoundersNote}</Alert>
                <Field label={t.common.email}>
                  <Textarea rows={3} placeholder="name@company.com, …" value={data.emails ?? ""} onChange={(e) => set("emails")(e.target.value)} />
                </Field>
              </>
            )}

            {step === "orientation" && (
              <>
                <ul className="space-y-2">
                  {f.orientation.map((item) => (
                    <li key={item} className="flex gap-3 rounded-lg bg-sand-50 px-4 py-3 text-sm">
                      <span className="text-gold-600">●</span>
                      {item}
                    </li>
                  ))}
                </ul>
                <Checkbox
                  required
                  checked={data.ack === "on"}
                  onCheckedChange={(c) => set("ack")(c ? "on" : "")}
                  label={f.markDone}
                />
                {err("ack") && <p className="text-xs font-medium text-red-700">{err("ack")}</p>}
              </>
            )}

            <div className="flex gap-3 pt-2">
              <Button type="submit">{f.markDone}</Button>
              <ButtonLink href={`/${locale}${routes.dashboard}`} variant="ghost">
                {t.common.cancel}
              </ButtonLink>
            </div>
          </form>
        </Card>
      </Reveal>
    </div>
  );
}
