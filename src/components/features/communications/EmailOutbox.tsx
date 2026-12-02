"use client";

import { Stagger, StaggerItem } from "@/components/motion";
import { Alert, Button, Card, EmptyState, PageHeader, useToast } from "@/components/ui";
import { useI18n } from "@/hooks/useI18n";
import { useSession } from "@/hooks/useSession";
import { verifyEmail } from "@/store/actions/auth.actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectMails } from "@/store/selectors";

/** Demo outbox: emails are displayed instead of being delivered (admins see all). */
export function EmailOutbox() {
  const { t, locale, date } = useI18n();
  const fr = locale === "fr";
  const { user, can } = useSession();
  const dispatch = useAppDispatch();
  const toast = useToast();
  const all = useAppSelector(selectMails);
  if (!user) return null;
  const mails = can("users:manage") ? all : all.filter((m) => m.to === user.email);

  return (
    <div className="max-w-3xl">
      <PageHeader title={fr ? "Boîte d'envoi e-mail (démo)" : "Email outbox (demo)"} />
      <Alert variant="warn">
        {fr ? "Démonstration : les e-mails sont affichés ici au lieu d'être envoyés." : "Demo: emails are shown here instead of being delivered."}
      </Alert>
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
                  {mail.verifyFor && (
                    <div className="mt-3">
                      <Button
                        onClick={() => {
                          dispatch(verifyEmail(mail.verifyFor!));
                          toast(t.auth.verifyOk, { kind: "success" });
                        }}
                      >
                        {t.auth.verifyTitle}
                      </Button>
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
