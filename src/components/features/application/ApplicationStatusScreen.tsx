"use client";

import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { useState, type FormEvent } from "react";
import { Stagger, StaggerItem } from "@/components/motion";
import { ApplicationStatusBadge } from "@/components/shared/StatusBadges";
import { Alert, Badge, Button, ButtonLink, Card, ConfirmDialog, EmptyState, PageHeader, Textarea, Timeline } from "@/components/ui";
import { routes } from "@/config/routes";
import { useI18n } from "@/hooks/useI18n";
import { useSession } from "@/hooks/useSession";
import { cn } from "@/lib/utils";
import type { Clarification } from "@/model/application";
import { canTransition, computeProgress, statusTrack } from "@/services/application.service";
import { answerClarification, withdrawApplication } from "@/store/actions/application.actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectCohorts, selectLatestApplication } from "@/store/selectors";
import { EnrollmentOffer } from "./EnrollmentOffer";

export interface ApplicationStatusScreenProps {
  /** Show the "application submitted" confirmation. */
  submitted: boolean;
}

/** Applicant view of their application: tracker, requests, interviews, history. */
export function ApplicationStatusScreen({ submitted }: ApplicationStatusScreenProps) {
  const { t, href, date } = useI18n();
  const { user } = useSession();
  const dispatch = useAppDispatch();
  const app = useAppSelector(selectLatestApplication);
  const cohorts = useAppSelector(selectCohorts);
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);

  if (!app || !user)
    return (
      <>
        <PageHeader title={t.apply.statusTitle} />
        <EmptyState>
          <p>{t.common.empty}</p>
          <ButtonLink href={href(routes.apply)} className="mt-4">
            {t.apply.start}
          </ButtonLink>
        </EmptyState>
      </>
    );

  const step = statusTrack.indexOf(app.status);
  const cohort = cohorts.find((c) => c.id === app.cohortId);
  const showTrack = !["DECLINED", "WITHDRAWN", "WAITLISTED"].includes(app.status);
  const companyName = app.responses.company?.companyName;

  return (
    <>
      <PageHeader title={t.apply.statusTitle} lead={companyName ? String(companyName) : undefined} />
      {submitted && (
        <Alert variant="success" className="mb-5">
          <strong>{t.apply.submitted}.</strong> {t.apply.submittedBody}
        </Alert>
      )}
      <Stagger className="space-y-6" step={0.07}>
        <StaggerItem>
          <Card>
            <div className="flex flex-wrap items-center gap-3">
              <ApplicationStatusBadge status={app.status} />
              {cohort && (
                <span className="text-sm text-charcoal-700">
                  {t.apply.cohort}: <strong>{cohort.name}</strong>
                </span>
              )}
              {app.submittedAt && (
                <span className="text-sm text-charcoal-500">
                  {t.admin.submittedAt}: {date(app.submittedAt)}
                </span>
              )}
            </div>
            {showTrack && (
              <ol className="mt-6 grid grid-cols-7 gap-1">
                {statusTrack.map((status, i) => (
                  <li key={status} className="text-center">
                    <div className="h-1.5 overflow-hidden rounded-full bg-sand-200">
                      {i <= step && (
                        <motion.div
                          className="h-full bg-forest-700"
                          initial={{ width: 0 }}
                          animate={{ width: "100%" }}
                          transition={{ duration: 0.35, delay: 0.1 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                        />
                      )}
                    </div>
                    <span
                      className={cn(
                        "mt-1.5 block text-[10px] leading-tight sm:text-xs",
                        i === step ? "font-semibold text-forest-800" : "text-charcoal-500",
                      )}
                    >
                      {t.status[status]}
                    </span>
                  </li>
                ))}
              </ol>
            )}
            {app.status === "DRAFT" && (
              <div className="mt-6 flex flex-wrap items-center gap-4">
                <ButtonLink href={href(routes.applyForm("contact"))}>{t.apply.resume}</ButtonLink>
                <span className="text-sm text-charcoal-700">
                  {t.apply.progress}: <strong>{computeProgress(app.responses).overall}%</strong>
                </span>
              </div>
            )}
          </Card>
        </StaggerItem>

        {app.status === "ACCEPTED" && <EnrollmentOffer />}
        {app.status === "ENROLLED" && (
          <div>
            <ButtonLink href={href(routes.dashboard)} rightIcon={<ArrowRight className="h-4 w-4" />}>
              {t.nav.dashboard}
            </ButtonLink>
          </div>
        )}

        {app.clar.length > 0 && (
          <StaggerItem>
            <Card>
              <h2 className="text-lg font-semibold text-forest-900">{t.apply.clarificationTitle}</h2>
              <ul className="mt-4 space-y-4">
                {app.clar.map((c) => (
                  <ClarificationItem key={c.id} appId={app.id} clarification={c} />
                ))}
              </ul>
            </Card>
          </StaggerItem>
        )}

        {app.interviews.length > 0 && (
          <StaggerItem>
            <Card>
              <h2 className="text-lg font-semibold text-forest-900">{t.apply.interviewTitle}</h2>
              {app.interviews.map((iv) => (
                <div key={iv.id} className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                  <strong>{date(iv.at, true)}</strong>
                  <span className="text-charcoal-500">
                    ({user.tz} · {iv.dur} min)
                  </span>
                  <Badge tone={iv.status === "SCHEDULED" ? "gold" : "neutral"}>{iv.status}</Badge>
                  {iv.url && (
                    <a href={iv.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-forest-700 underline">
                      {t.admin.meetingUrl}
                    </a>
                  )}
                </div>
              ))}
            </Card>
          </StaggerItem>
        )}

        <StaggerItem>
          <Card>
            <h2 className="text-lg font-semibold text-forest-900">{t.apply.timeline}</h2>
            <Timeline
              className="mt-3"
              entries={[
                { id: "created", meta: date(app.createdAt, true), content: <>{" · "}{t.status.DRAFT}</> },
                ...app.events.map((ev, i) => ({ id: `ev-${i}`, meta: date(ev.at, true), content: <>{" · "}{t.status[ev.to]}</> })),
              ]}
            />
          </Card>
        </StaggerItem>

        {canTransition(app.status, "WITHDRAWN") && app.status !== "ACCEPTED" && (
          <div>
            <Button variant="danger" onClick={() => setConfirmWithdraw(true)}>
              {t.apply.withdraw}
            </Button>
          </div>
        )}
      </Stagger>
      <ConfirmDialog
        open={confirmWithdraw}
        onClose={() => setConfirmWithdraw(false)}
        onConfirm={() => dispatch(withdrawApplication(app.id))}
        title={t.apply.withdraw}
        description={t.apply.withdrawConfirm}
        confirmLabel={t.apply.withdraw}
        cancelLabel={t.common.cancel}
      />
    </>
  );
}

function ClarificationItem({ appId, clarification }: { appId: string; clarification: Clarification }) {
  const { t, date } = useI18n();
  const dispatch = useAppDispatch();
  const [response, setResponse] = useState("");
  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (response.trim() && (await dispatch(answerClarification(appId, clarification.id, response)))) setResponse("");
  };
  return (
    <li className="rounded-lg border border-sand-200 p-4">
      <p className="text-xs text-charcoal-500">{date(clarification.at, true)}</p>
      <p className="mt-1 whitespace-pre-wrap">{clarification.msg}</p>
      {clarification.resp ? (
        <p className="mt-3 whitespace-pre-wrap rounded bg-forest-50 p-3 text-sm text-forest-900">{clarification.resp}</p>
      ) : (
        <form onSubmit={onSubmit} className="mt-3 space-y-2">
          <Textarea
            required
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            aria-label={t.apply.yourResponse}
            placeholder={t.apply.yourResponse}
          />
          <Button type="submit" disabled={!response.trim()}>
            {t.apply.respond}
          </Button>
        </form>
      )}
    </li>
  );
}
