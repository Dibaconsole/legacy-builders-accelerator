"use client";

import { useState } from "react";
import { RequirePermission } from "@/components/layout/RequirePermission";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { SubmissionStatusBadge, submissionStatusTone } from "@/components/shared/StatusBadges";
import { Alert, Badge, Button, Card, Disclosure, EmptyState, Field, PageHeader, Textarea, TextLink, Timeline } from "@/components/ui";
import { routes } from "@/config/routes";
import { useI18n } from "@/hooks/useI18n";
import { useNavigate } from "@/hooks/useNavigate";
import type { ReviewDecision } from "@/model/platform";
import { AWAITING_REVIEW, findDeliverable } from "@/services/sprint.service";
import { reviewSubmission } from "@/store/actions/program.actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectCohorts, selectCurrentUserId, selectEnrollments, selectSprints, selectUsers } from "@/store/selectors";
import { DeliverableGuidance } from "@/components/features/sprints/DeliverableGuidance";

export interface SubmissionReviewProps {
  userId: string;
  code: string;
}

/** Mentor view of one founder deliverable: content, guidance, history and decision form. */
export function SubmissionReview({ userId, code }: SubmissionReviewProps) {
  const { t, href, pick, date, fmt } = useI18n();
  const s = t.sprint;
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const me = useAppSelector(selectCurrentUserId);
  const users = useAppSelector(selectUsers);
  const cohorts = useAppSelector(selectCohorts);
  const sprints = useAppSelector(selectSprints);
  const enrollment = useAppSelector(selectEnrollments).find((e) => e.userId === userId);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const sub = enrollment?.subs[code];
  const found = findDeliverable(sprints, code);
  const nameOf = (id: string | null) => {
    const u = users.find((x) => x.id === id);
    return u ? `${u.first} ${u.last}` : "-";
  };

  const body = () => {
    if (!enrollment || !sub || !found) return <EmptyState>404</EmptyState>;
    const own = userId === me;
    const canReview = AWAITING_REVIEW.includes(sub.status) && !own;

    const decide = async (decision: ReviewDecision) => {
      const result = await dispatch(reviewSubmission(userId, code, decision, feedback));
      if (!result.ok) {
        setError(result.reason === "self_approval" ? s.selfApproval : result.reason === "feedback_required" ? s.feedbackRequired : s.notReviewable);
        return;
      }
      setError("");
      setFeedback("");
      if (decision !== "UNDER_REVIEW") navigate(routes.mentorSubmissions);
    };

    return (
      <>
        <TextLink href={href(routes.mentorSubmissions)} className="text-sm">
          ← {s.reviewQueue}
        </TextLink>
        <PageHeader
          className="mt-2"
          eyebrow={`${code} · ${s.week} ${found.sprint.week} · ${cohorts.find((c) => c.id === enrollment.cohortId)?.name ?? ""}`}
          title={pick(found.deliverable.title)}
          lead={pick(found.deliverable.instruction)}
        />
        {error && (
          <Alert variant="error" className="mb-4">
            {error}
          </Alert>
        )}
        {own && (
          <Alert variant="warn" className="mb-4">
            {s.selfApproval}
          </Alert>
        )}
        <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
          <Stagger className="min-w-0 space-y-5">
            <StaggerItem>
              <Card>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm">
                    <span className="text-charcoal-500">{s.founder}:</span> <strong>{nameOf(userId)}</strong> · {enrollment.venture.name}
                  </p>
                  <SubmissionStatusBadge status={sub.status} />
                </div>
                <h2 className="mt-4 text-sm font-bold uppercase tracking-wider text-gold-700">{fmt(s.version, { n: sub.versions.length })}</h2>
                <p className="mt-2 whitespace-pre-wrap">{sub.content}</p>
                {sub.links.length > 0 && (
                  <ul className="mt-3 space-y-0.5 text-sm">
                    {sub.links.map((l) => (
                      <li key={l}>
                        <a href={l} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-forest-700 underline">
                          {l}
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            </StaggerItem>
            <StaggerItem>
              <Disclosure
                className="rounded-xl border border-sand-200 bg-white p-5"
                summary={<span className="font-semibold text-forest-900">{s.guidance}</span>}
                contentClassName="mt-3"
              >
                <DeliverableGuidance code={code} />
              </Disclosure>
            </StaggerItem>
            {sub.versions.length > 1 && (
              <StaggerItem>
                <Card>
                  <h2 className="font-semibold text-forest-900">{s.history}</h2>
                  <Timeline
                    className="mt-3"
                    entries={[...sub.versions]
                      .reverse()
                      .slice(1)
                      .map((v) => ({
                        id: `v${v.v}`,
                        meta: (
                          <p className="font-semibold text-charcoal-900">
                            {fmt(s.version, { n: v.v })} · <span className="font-normal text-charcoal-500">{date(v.at, true)}</span>
                          </p>
                        ),
                        content: <p className="mt-1 whitespace-pre-wrap text-charcoal-700">{v.content}</p>,
                      }))}
                  />
                </Card>
              </StaggerItem>
            )}
          </Stagger>
          <Reveal delay={0.1} className="space-y-5">
            {canReview && (
              <Card className="border-gold-500">
                <div className="space-y-3">
                  <Field label={s.feedbackLabel}>
                    <Textarea rows={6} value={feedback} onChange={(e) => setFeedback(e.target.value)} />
                  </Field>
                  <div className="flex flex-wrap gap-2">
                    <Button onClick={() => decide("APPROVED")}>{s.approve}</Button>
                    <Button variant="danger" onClick={() => decide("REVISION_REQUIRED")}>
                      {s.requestRevision}
                    </Button>
                    {sub.status !== "UNDER_REVIEW" && (
                      <Button variant="ghost" onClick={() => decide("UNDER_REVIEW")}>
                        {s.startReview}
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            )}
            <Card>
              <h2 className="font-semibold text-forest-900">{s.feedback}</h2>
              {sub.reviews.length === 0 ? (
                <p className="mt-2 text-sm text-charcoal-500">{s.noFeedback}</p>
              ) : (
                <ol className="mt-3 space-y-3 text-sm">
                  {sub.reviews.map((r, i) => (
                    <li key={i} className="rounded border border-sand-200 p-3">
                      <p className="text-xs text-charcoal-500">
                        {date(r.at, true)} · {nameOf(r.by)} · v{r.v}
                      </p>
                      <Badge tone={submissionStatusTone[r.decision]}>{s.status[r.decision]}</Badge>
                      {r.feedback && <p className="mt-1 whitespace-pre-wrap">{r.feedback}</p>}
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          </Reveal>
        </div>
      </>
    );
  };

  return <RequirePermission anyOf={["submissions:review"]}>{body()}</RequirePermission>;
}
