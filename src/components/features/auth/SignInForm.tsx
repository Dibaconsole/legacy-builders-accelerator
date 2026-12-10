"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "motion/react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Alert, Button, Card, Field, Input, TextLink } from "@/components/ui";
import { routes } from "@/config/routes";
import { useI18n } from "@/hooks/useI18n";
import { useNavigate } from "@/hooks/useNavigate";
import { homePathFor } from "@/services/permission.service";
import { signIn, viewAs } from "@/store/actions/auth.actions";
import { useAppDispatch, useAppSelector, useAppStore } from "@/store/hooks";
import { selectDemoAccounts } from "@/store/selectors";

const schema = z.object({ email: z.string().trim().email(), password: z.string().min(1) });
type SignInValues = z.infer<typeof schema>;

export interface SignInFormProps {
  /** Path to return to after signing in (from `?next=`). */
  next?: string;
}

/** Sign-in card with demo-account shortcuts. */
export function SignInForm({ next }: SignInFormProps) {
  const { t, href, locale } = useI18n();
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const navigate = useNavigate();
  const demoAccounts = useAppSelector(selectDemoAccounts);
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({ resolver: zodResolver(schema) });

  const goHome = (userId: string, userLocale: "en" | "fr") => {
    const state = store.getState();
    const user = state.users.list.find((u) => u.id === userId) ?? null;
    const target = next && next !== "/" ? next : homePathFor(user, { apps: state.applications });
    navigate(target, { locale: userLocale });
  };

  const onSubmit = handleSubmit(async ({ email, password }) => {
    const result = await dispatch(signIn(email, password));
    if (!result.ok) return setError(result.error === "throttled" ? t.auth.rateLimited : t.auth.invalid);
    goHome(result.user.id, result.user.locale);
  });

  return (
    <Card className="w-full max-w-md p-8">
      <h1 className="text-2xl font-semibold text-forest-900">{t.auth.signInTitle}</h1>
      <div className="mt-6 space-y-4">
        {error && <Alert variant="error">{error}</Alert>}
        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <Field label={t.common.email} error={errors.email && t.apply.fieldErrors.email}>
            <Input type="email" autoComplete="email" {...register("email")} />
          </Field>
          <Field label={t.auth.password} error={errors.password && t.apply.fieldErrors.required}>
            <Input type="password" autoComplete="current-password" {...register("password")} />
          </Field>
          <Button type="submit" block loading={isSubmitting}>
            {t.auth.signInTitle}
          </Button>
        </form>
        <p className="text-center text-sm">
          <TextLink href={href(routes.forgotPassword)}>{t.auth.forgot}</TextLink>
        </p>
        <p className="text-center text-sm">
          {t.auth.noAccount} <TextLink href={href(routes.signUp)}>{t.auth.createAccount}</TextLink>
        </p>
        {demoAccounts.length > 0 && (
        <div className="rounded-lg bg-gold-100/60 p-3 text-xs text-gold-700">
          <p className="font-semibold">
            {t.auth.demoAccounts} : {locale === "fr" ? "cliquez pour vous connecter" : "click to sign in"}
          </p>
          <motion.div
            className="mt-2 grid gap-1"
            initial="hidden"
            animate="visible"
            variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.03, delayChildren: 0.15 } } }}
          >
            {demoAccounts.map((u) => (
                <motion.button
                  key={u.id}
                  type="button"
                  variants={{ hidden: { opacity: 0, x: -4 }, visible: { opacity: 1, x: 0 } }}
                  onClick={async () => {
                    const user = await dispatch(viewAs(u.id));
                    if (user) goHome(user.id, user.locale);
                  }}
                  className="rounded px-2 py-1 text-left transition-colors hover:bg-white"
                >
                  <strong>
                    {u.first} {u.last}
                  </strong>{" "}
                  · {u.roles.map((r) => t.roles[r]).join(", ")}
                </motion.button>
              ))}
          </motion.div>
        </div>
        )}
      </div>
    </Card>
  );
}
