"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { Alert, Button, Card, Checkbox, Field, Input, TextLink } from "@/components/ui";
import { routes } from "@/config/routes";
import { useI18n } from "@/hooks/useI18n";
import { useNavigate } from "@/hooks/useNavigate";
import { PASSWORD_RULE, signUp } from "@/store/actions/auth.actions";
import { useAppDispatch } from "@/store/hooks";

const schema = z
  .object({
    firstName: z.string().trim().min(1).max(80),
    lastName: z.string().trim().min(1).max(80),
    email: z.string().trim().email(),
    password: z.string().refine(PASSWORD_RULE, "passwordRules"),
    confirm: z.string(),
    terms: z.literal(true),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "mismatch" });

type SignUpValues = z.input<typeof schema>;

/** Account creation (applicant role); sends a verification email to the demo outbox. */
export function SignUpForm() {
  const { t, href, locale } = useI18n();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpValues>({ resolver: zodResolver(schema), defaultValues: { terms: false as unknown as true } });
  const required = t.apply.fieldErrors.required;

  const onSubmit = handleSubmit(async (values) => {
    const result = await dispatch(signUp({ ...values, locale }));
    if (!result.ok) return setError(result.error === "invalid" ? t.common.error : t.auth[result.error]);
    navigate(routes.apply);
  });

  return (
    <Card className="w-full max-w-md p-8">
      <h1 className="text-2xl font-semibold text-forest-900">{t.auth.signUpTitle}</h1>
      <p className="mt-2 text-sm text-charcoal-700">{t.apply.landingLead}</p>
      <div className="mt-6">
        {error && <Alert variant="error">{error}</Alert>}
        <form onSubmit={onSubmit} noValidate className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Field label={t.auth.firstName} error={errors.firstName && required}>
              <Input autoComplete="given-name" maxLength={80} {...register("firstName")} />
            </Field>
            <Field label={t.auth.lastName} error={errors.lastName && required}>
              <Input autoComplete="family-name" maxLength={80} {...register("lastName")} />
            </Field>
          </div>
          <Field label={t.common.email} error={errors.email && t.apply.fieldErrors.email}>
            <Input type="email" autoComplete="email" {...register("email")} />
          </Field>
          <Field label={t.auth.password} hint={t.auth.passwordRules} error={errors.password && t.auth.passwordRules}>
            <Input type="password" autoComplete="new-password" {...register("password")} />
          </Field>
          <Field label={t.auth.confirmPassword} error={errors.confirm && t.auth.mismatch}>
            <Input type="password" autoComplete="new-password" {...register("confirm")} />
          </Field>
          <div>
            <Controller
              control={control}
              name="terms"
              render={({ field }) => <Checkbox checked={!!field.value} onCheckedChange={field.onChange} label={t.auth.termsAgree} />}
            />
            {errors.terms && <p className="mt-1 text-xs font-medium text-red-700">{required}</p>}
          </div>
          <Button type="submit" block loading={isSubmitting}>
            {t.auth.createAccount}
          </Button>
        </form>
        <p className="mt-4 text-center text-sm">
          {t.auth.haveAccount} <TextLink href={href(routes.signIn)}>{t.auth.signInTitle}</TextLink>
        </p>
      </div>
    </Card>
  );
}
