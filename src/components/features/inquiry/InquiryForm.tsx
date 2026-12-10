"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Button, Checkbox, Field, Input, Select, Textarea, useToast } from "@/components/ui";
import { useI18n } from "@/hooks/useI18n";
import type { InquiryType } from "@/model/platform";
import { submitInquiry } from "@/store/actions/program.actions";
import { useAppDispatch } from "@/store/hooks";

const investorFields = ["investorType", "thesis", "geos", "industries", "stages", "ticket", "financing"] as const;

const schema = z.object({
  type: z.enum(["CONTACT", "PARTNERSHIP", "INVESTOR"]),
  name: z.string().trim().min(1).max(160),
  email: z.string().trim().email(),
  org: z.string().trim().max(200).optional(),
  message: z.string().trim().min(1).max(5000),
  consent: z.literal(true),
  investorType: z.string().optional(),
  thesis: z.string().optional(),
  geos: z.string().optional(),
  industries: z.string().optional(),
  stages: z.string().optional(),
  ticket: z.string().optional(),
  financing: z.string().optional(),
});

type InquiryValues = z.input<typeof schema>;

export interface InquiryFormProps {
  /** Fixed inquiry type (partnership / investor pages); omit to let the visitor choose. */
  type?: InquiryType;
}

/** Contact, partnership and investor-interest form (stored as an inquiry for the admin team). */
export function InquiryForm({ type }: InquiryFormProps) {
  const { t } = useI18n();
  const c = t.contact;
  const dispatch = useAppDispatch();
  const toast = useToast();
  const defaults: InquiryValues = { type: type ?? "CONTACT", name: "", email: "", org: "", message: "", consent: false as unknown as true };
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InquiryValues>({ resolver: zodResolver(schema), defaultValues: defaults });
  const current = useWatch({ control, name: "type" });
  const required = t.apply.fieldErrors.required;

  const onSubmit = handleSubmit(async (values) => {
    const ok = await dispatch(
      submitInquiry({
        type: values.type,
        name: values.name,
        email: values.email,
        org: values.org,
        message: values.message,
        data: Object.fromEntries(investorFields.map((f) => [f, (values[f] ?? "").trim()])),
      }),
    );
    if (!ok) return toast(t.common.error, { kind: "error" });
    toast(c.sent, { kind: "success" });
    reset(defaults);
  });

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
      {!type && (
        <Field label={c.type} required className="sm:col-span-2">
          <Controller
            control={control}
            name="type"
            render={({ field }) => (
              <Select
                value={field.value}
                onChange={field.onChange}
                options={(["CONTACT", "PARTNERSHIP", "INVESTOR"] as const).map((v) => ({ value: v, label: c.types[v] }))}
              />
            )}
          />
        </Field>
      )}
      <Field label={t.common.name} required error={errors.name && required}>
        <Input autoComplete="name" maxLength={160} {...register("name")} />
      </Field>
      <Field label={t.common.email} required error={errors.email && t.apply.fieldErrors.email}>
        <Input type="email" autoComplete="email" {...register("email")} />
      </Field>
      <Field label={c.org} className="sm:col-span-2">
        <Input autoComplete="organization" {...register("org")} />
      </Field>
      {current === "INVESTOR" &&
        investorFields.map((name) => (
          <Field key={name} label={c[name]} className={name === "thesis" ? "sm:col-span-2" : undefined}>
            {name === "thesis" ? <Textarea rows={3} {...register(name)} /> : <Input {...register(name)} />}
          </Field>
        ))}
      <Field label={c.message} required error={errors.message && required} className="sm:col-span-2">
        <Textarea rows={5} {...register("message")} />
      </Field>
      <div className="sm:col-span-2">
        <Controller
          control={control}
          name="consent"
          render={({ field }) => (
            <Checkbox checked={!!field.value} onCheckedChange={(v) => field.onChange(v)} label={c.consent} aria-invalid={!!errors.consent} />
          )}
        />
        {errors.consent && <p className="mt-1 text-xs font-medium text-red-700">{required}</p>}
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" loading={isSubmitting}>
          {c.send}
        </Button>
      </div>
    </form>
  );
}
