"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Alert, Button, Card, Field, Input, TextLink } from "@/components/ui";
import { routes } from "@/config/routes";
import { useI18n } from "@/hooks/useI18n";
import { PASSWORD_RULE, resetPassword } from "@/store/actions/auth.actions";
import { useAppDispatch } from "@/store/hooks";

const schema = z
  .object({ password: z.string().refine(PASSWORD_RULE, "passwordRules"), confirm: z.string() })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "mismatch" });

export interface ResetPasswordFormProps {
  token?: string;
  email?: string;
}

/** Choose a new password from the emailed link (`?token=…&email=…`). */
export function ResetPasswordForm({ token, email }: ResetPasswordFormProps) {
  const { t, href } = useI18n();
  const dispatch = useAppDispatch();
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) });

  const onSubmit = handleSubmit(async ({ password }) => {
    if (!token || !email) return setError(t.auth.verifyBad);
    const result = await dispatch(resetPassword({ token, email, password }));
    if (!result.ok) return setError(result.error === "passwordRules" ? t.auth.passwordRules : t.auth.verifyBad);
    setDone(true);
  });

  return (
    <Card className="w-full max-w-md p-8">
      <h1 className="text-2xl font-semibold text-forest-900">{t.auth.resetTitle}</h1>
      <div className="mt-6 space-y-4">
        {error && <Alert variant="error">{error}</Alert>}
        {done ? (
          <Alert variant="success">{t.auth.resetOk}</Alert>
        ) : (
          <form onSubmit={onSubmit} noValidate className="space-y-4">
            <Field label={t.common.email}>
              <Input type="email" value={email ?? ""} readOnly disabled />
            </Field>
            <Field label={t.auth.newPassword} hint={t.auth.passwordRules} error={errors.password && t.auth.passwordRules}>
              <Input type="password" autoComplete="new-password" {...register("password")} />
            </Field>
            <Field label={t.auth.confirmPassword} error={errors.confirm && t.auth.mismatch}>
              <Input type="password" autoComplete="new-password" {...register("confirm")} />
            </Field>
            <Button type="submit" block loading={isSubmitting}>
              {t.auth.setPassword}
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
