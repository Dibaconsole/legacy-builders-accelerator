"use client";

import { useEffect } from "react";
import { Reveal } from "@/components/motion";
import { Alert, Button, Card, PageHeader, TextLink } from "@/components/ui";
import { routes } from "@/config/routes";
import { getSection } from "@/data/application-form";
import { useI18n } from "@/hooks/useI18n";
import { useNavigate } from "@/hooks/useNavigate";
import { useSession } from "@/hooks/useSession";
import { fieldLabelPath, validateApplication } from "@/services/application.service";
import { submitApplication } from "@/store/actions/application.actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectActiveApplication } from "@/store/selectors";
import { ApplicationResponses } from "./ApplicationResponses";

/** Preview of the whole application with blocking issues and the submit action. */
export function ApplicationReviewScreen() {
  const { t, locale, href } = useI18n();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useSession();
  const app = useAppSelector(selectActiveApplication);

  useEffect(() => {
    if (!app) navigate(routes.apply, { replace: true });
    else if (app.status !== "DRAFT") navigate(routes.applyStatus, { replace: true });
  }, [app, navigate]);

  if (!app || app.status !== "DRAFT" || !user) return null;

  const issues = validateApplication(app.responses);
  const verified = user.verified;
  const outboxLabel = locale === "fr" ? "Boîte d'envoi (démo)" : "Demo outbox";

  const onSubmit = () => {
    if (dispatch(submitApplication(app.id))) navigate(`${routes.applyStatus}?submitted=1`);
  };

  return (
    <>
      <PageHeader title={t.apply.preview} />
      <Reveal>
        <Card className="mb-6">
          {issues.length > 0 ? (
            <Alert variant="warn" title={t.apply.missing}>
              <ul className="mt-2 list-disc space-y-0.5 pl-5">
                {issues.map((issue) => (
                  <li key={`${issue.section}-${issue.field}`}>
                    <TextLink href={href(routes.applyForm(issue.section))} className="font-normal text-gold-700 underline">
                      {getSection(issue.section)?.title[locale]}
                    </TextLink>
                    : {fieldLabelPath(issue.section, issue.field, locale)}
                  </li>
                ))}
              </ul>
            </Alert>
          ) : (
            !verified && (
              <Alert variant="warn">
                {t.apply.verifyFirst}{" "}
                <TextLink href={href(routes.outbox)} className="text-gold-700 underline">
                  {outboxLabel}
                </TextLink>
              </Alert>
            )
          )}
          <div className="mt-4 space-y-3">
            <p className="text-sm text-charcoal-700">{t.apply.submitConfirm}</p>
            <Button size="lg" onClick={onSubmit} disabled={issues.length > 0 || !verified}>
              {t.apply.submit}
            </Button>
          </div>
        </Card>
      </Reveal>
      <ApplicationResponses app={app} editable />
    </>
  );
}
