"use client";

import { useEffect } from "react";
import { Alert, ButtonLink, Card } from "@/components/ui";
import { routes } from "@/config/routes";
import { useI18n } from "@/hooks/useI18n";
import { useSession } from "@/hooks/useSession";
import { homePathFor } from "@/services/permission.service";
import { loadState } from "@/store/actions/shared";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectApplications } from "@/store/selectors";

/** Landing page of the verification link (the API verifies, then redirects here). */
export function VerifyEmailResult({ ok }: { ok: boolean }) {
  const { t, href } = useI18n();
  const dispatch = useAppDispatch();
  const { user } = useSession();
  const apps = useAppSelector(selectApplications);

  // The verified flag changed on the server: refresh the session state.
  useEffect(() => {
    if (ok) void dispatch(loadState());
  }, [ok, dispatch]);

  const next = user ? homePathFor(user, { apps }) : routes.signIn;

  return (
    <Card className="w-full max-w-md p-8">
      <h1 className="text-2xl font-semibold text-forest-900">{t.auth.verifyTitle}</h1>
      <div className="mt-6 space-y-4">
        <Alert variant={ok ? "success" : "error"}>{ok ? t.auth.verifyOk : t.auth.verifyBad}</Alert>
        <ButtonLink href={href(next)} block>
          {user ? t.common.next : t.auth.signInTitle}
        </ButtonLink>
      </div>
    </Card>
  );
}
