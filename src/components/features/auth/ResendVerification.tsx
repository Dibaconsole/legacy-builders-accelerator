"use client";

import { useState } from "react";
import { TextLink, useToast } from "@/components/ui";
import { env } from "@/config/env";
import { routes } from "@/config/routes";
import { useI18n } from "@/hooks/useI18n";
import { resendVerificationEmail } from "@/store/actions/auth.actions";
import { useAppDispatch } from "@/store/hooks";

/** "Resend verification email" action (+ link to the sent-emails page in demo mode). */
export function ResendVerification() {
  const { t, href, locale } = useI18n();
  const dispatch = useAppDispatch();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const onClick = async () => {
    setBusy(true);
    const ok = await dispatch(resendVerificationEmail());
    setBusy(false);
    if (ok) toast(t.auth.resent, { kind: "success" });
  };

  return (
    <>
      <button type="button" onClick={onClick} disabled={busy} className="font-semibold text-gold-700 underline disabled:opacity-60">
        {t.auth.resend}
      </button>
      {env.demoMode && (
        <>
          {" · "}
          <TextLink href={href(routes.outbox)} className="text-gold-700 underline">
            {locale === "fr" ? "Voir les e-mails (démo)" : "Open sent emails (demo)"}
          </TextLink>
        </>
      )}
    </>
  );
}
