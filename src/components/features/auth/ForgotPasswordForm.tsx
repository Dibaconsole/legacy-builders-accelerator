"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Alert, Button, Card, Field, Input, TextLink } from "@/components/ui";
import { routes } from "@/config/routes";
import { useI18n } from "@/hooks/useI18n";
import { requestPasswordReset } from "@/store/actions/auth.actions";
import { useAppDispatch } from "@/store/hooks";

const schema = z.object({ email: z.string().trim().email() });

/** Request a reset link (same answer whether the account exists or not). */
export function ForgotPasswordForm() {
  const { t, href } = useI18n();
  const dispatch = useAppDispatch();
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit(async ({ email }) => {
    if (await dispatch(requestPasswordReset(email))) setSent(true);
  });

  return (
    <Card className="w-full max-w-md p-8">
      <h1 className="text-2xl font-semibold text-forest-900">{t.auth.resetTitle}</h1>
      <p className="mt-2 text-sm text-charcoal-700">{t.auth.resetLead}</p>
      <div className="mt-6 space-y-4">
        {sent ? (
          <Alert variant="success">{t.auth.resetSent}</Alert>
        ) : (
          <form onSubmit={onSubmit} noValidate className="space-y-4">
            <Field label={t.common.email} error={errors.email && t.apply.fieldErrors.email}>
              <Input type="email" autoComplete="email" {...register("email")} />
            </Field>
            <Button type="submit" block loading={isSubmitting}>
              {t.auth.sendLink}
            </Button>
          </form>
        )}
        <p className="text-center text-sm">
          <TextLink href={href(routes.signIn)}>{t.auth.signInTitle}</TextLink>
        </p>
      </div>
    </Card>
  );
}
