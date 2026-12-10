"use client";

import { Stagger, StaggerItem } from "@/components/motion";
import { Alert, Card, EmptyState, PageHeader } from "@/components/ui";
import { buttonVariants } from "@/components/ui/Button";
import { env } from "@/config/env";
import { useI18n } from "@/hooks/useI18n";
import { useSession } from "@/hooks/useSession";
import { useAppSelector } from "@/store/hooks";
import { selectMails } from "@/store/selectors";

/**
 * Copy of the emails sent by the platform (admins see all, others their own).
 * In demo mode the action links (email verification, password reset) can be opened from here.
 */
export function EmailOutbox() {
  const { t, locale, date } = useI18n();
  const fr = locale === "fr";
  const { user } = useSession();
  const mails = useAppSelector(selectMails);
  if (!user) return null;

  return (
    <div className="max-w-3xl">
      <PageHeader title={fr ? "E-mails envoyés" : "Sent emails"} />
      {env.demoMode && (
        <Alert variant="warn">
          {fr
            ? "Démonstration : chaque e-mail envoyé par la plateforme est aussi affiché ici, avec ses liens."
            : "Demo: every email sent by the platform is also shown here, with its links."}
        </Alert>
      )}
      <div className="mt-5">
        {mails.length === 0 ? (
          <EmptyState>{t.common.empty}</EmptyState>
        ) : (
          <Stagger className="space-y-3" step={0.05}>
            {mails.map((mail, i) => (
              <StaggerItem key={`${mail.at}-${i}`}>
                <Card>
                  <p className="text-xs text-charcoal-500">
                    {date(mail.at, true)} → {mail.to}
                  </p>
                  <p className="font-semibold">{mail.subject}</p>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-charcoal-700">{mail.body}</p>
                  {mail.actionUrl && (
                    <div className="mt-3">
                      {/* Plain link: it targets the API (signed URL) or a full page, not a client-side route. */}
                      <a href={mail.actionUrl} className={buttonVariants({})}>
                        {mail.verifyFor ? t.auth.verifyTitle : t.common.open}
                      </a>
                    </div>
                  )}
                </Card>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </div>
  );
}
