"use client";

import { useState, type FormEvent } from "react";
import { Badge, Button, Card, Checkbox, Field, Select, Textarea } from "@/components/ui";
import { admissionsRubric } from "@/data/admissions";
import { useI18n } from "@/hooks/useI18n";
import { useSession } from "@/hooks/useSession";
import type { Application, ApplicationStatus, Recommendation } from "@/model/application";
import { decisionStatuses, statusTransitions } from "@/services/application.service";
import { assignReviewer, submitAdmissionReview, transitionApplication } from "@/store/actions/application.actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectMinReviews, selectUsers } from "@/store/selectors";

const RECS: Recommendation[] = ["STRONG_YES", "YES", "MAYBE", "NO"];

export interface PanelProps {
  app: Application;
  /** Report an error message to the page-level alert ("" clears it). */
  onError: (message: string) => void;
}

/** "Move to" buttons with a note recorded in the status history. */
export function TransitionPanel({ app, onError }: PanelProps) {
  const { t, fmt } = useI18n();
  const { can } = useSession();
  const dispatch = useAppDispatch();
  const minReviews = useAppSelector(selectMinReviews);
  const [note, setNote] = useState("");
  const targets = statusTransitions[app.status].filter(
    (s) => s !== "ENROLLED" && s !== "SUBMITTED" && (!decisionStatuses.includes(s) || can("admissions:decide")),
  );
  if (!targets.length) return null;

  const move = async (to: ApplicationStatus) => {
    const result = await dispatch(transitionApplication(app.id, to, note));
    if (!result.ok) {
      onError(result.error === "needs_reviews" ? fmt(t.admin.decisionRules, { n: minReviews }) : t.common.noPermission);
      return;
    }
    onError("");
    setNote("");
  };

  return (
    <Card>
      <h2 className="font-semibold text-forest-900">{t.admin.moveTo}</h2>
      <p className="mt-1 text-xs text-charcoal-500">{fmt(t.admin.decisionRules, { n: minReviews })}</p>
      <div className="mt-3 space-y-3">
        <Field label={t.admin.note}>
          <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        <div className="flex flex-wrap gap-2">
          {targets.map((s) => (
            <Button
              key={s}
              variant={s === "ACCEPTED" ? "primary" : s === "DECLINED" || s === "WITHDRAWN" ? "danger" : "secondary"}
              onClick={() => move(s)}
            >
              {t.status[s]}
            </Button>
          ))}
        </div>
      </div>
    </Card>
  );
}

/** Reviews summary (all for managers, own for reviewers) + reviewer assignment. */
export function ReviewsPanel({ app }: { app: Application }) {
  const { t } = useI18n();
  const { user, can } = useSession();
  const dispatch = useAppDispatch();
  const users = useAppSelector(selectUsers);
  const [reviewerId, setReviewerId] = useState("");
  const nameOf = (id: string) => {
    const u = users.find((x) => x.id === id);
    return u ? `${u.first} ${u.last}` : "-";
  };
  const reviews = can("admissions:view_all") ? app.reviews : app.reviews.filter((r) => r.reviewerId === user?.id);
  const candidates = users.filter(
    (u) =>
      u.roles.some((r) => ["admissions_reviewer", "program_manager", "super_admin"].includes(r)) &&
      u.id !== app.applicantId &&
      !app.reviews.some((r) => r.reviewerId === u.id),
  );

  const onAssign = async (e: FormEvent) => {
    e.preventDefault();
    if (!reviewerId) return;
    if (await dispatch(assignReviewer(app.id, reviewerId))) setReviewerId("");
  };

  return (
    <Card>
      <h2 className="font-semibold text-forest-900">{t.admin.reviews}</h2>
      <ul className="mt-3 space-y-3">
        {reviews.length === 0 ? (
          <li className="text-sm text-charcoal-500">{t.common.empty}</li>
        ) : (
          reviews.map((r) => (
            <li key={r.reviewerId} className="rounded-lg border border-sand-200 p-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <strong>{nameOf(r.reviewerId)}</strong>
                {r.submittedAt ? (
                  r.coi ? (
                    <Badge tone="red">COI</Badge>
                  ) : (
                    <Badge tone="green">
                      {r.ws}/100 · {r.rec ? t.admin.recs[r.rec] : ""}
                    </Badge>
                  )
                ) : (
                  <Badge>{t.status.UNDER_REVIEW}</Badge>
                )}
              </div>
              {r.comments && <p className="mt-2 whitespace-pre-wrap text-charcoal-700">{r.comments}</p>}
            </li>
          ))
        )}
      </ul>
      {can("admissions:assign") && app.status !== "DRAFT" && (
        <form onSubmit={onAssign} className="mt-4 flex gap-2">
          <Select
            className="min-w-0 flex-1"
            value={reviewerId}
            onChange={setReviewerId}
            placeholder={t.admin.assignReviewer}
            aria-label={t.admin.reviewer}
            searchable={false}
            emptyText={t.common.none}
            options={candidates.map((u) => ({ value: u.id, label: `${u.first} ${u.last}` }))}
          />
          <Button type="submit" variant="secondary" disabled={!reviewerId}>
            {t.admin.assign}
          </Button>
        </form>
      )}
    </Card>
  );
}

/** Structured rubric review for the assigned reviewer. */
export function ReviewForm({ app, onError }: PanelProps) {
  const { t, locale } = useI18n();
  const dispatch = useAppDispatch();
  const [scores, setScores] = useState<Record<string, string>>({});
  const [rec, setRec] = useState("");
  const [comments, setComments] = useState("");
  const [conflict, setConflict] = useState(false);
  const scoreOptions = [1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: String(n) }));

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const result = await dispatch(
      submitAdmissionReview(app.id, {
        scores: Object.fromEntries(Object.entries(scores).map(([k, v]) => [k, Number(v)])),
        recommendation: rec,
        comments,
        conflict,
      }),
    );
    onError(result.ok ? "" : t.apply.uploadErrors.invalid);
  };

  return (
    <Card className="border-gold-500">
      <h2 className="font-semibold text-forest-900">{t.admin.yourReview}</h2>
      <form onSubmit={onSubmit} className="mt-3 space-y-3">
        {admissionsRubric.map((c) => (
          <div key={c.key} className="flex items-center justify-between gap-3">
            <label htmlFor={`score_${c.key}`} className="text-sm">
              {c.label[locale]} <span className="text-xs text-charcoal-500">({c.weight}%)</span>
            </label>
            <Select
              id={`score_${c.key}`}
              className="w-20"
              value={scores[c.key] ?? ""}
              placeholder="–"
              searchable={false}
              disabled={conflict}
              options={scoreOptions}
              onChange={(v) => setScores((s) => ({ ...s, [c.key]: v }))}
            />
          </div>
        ))}
        <Field label={t.admin.recommendation}>
          <Select
            value={rec}
            onChange={setRec}
            placeholder="–"
            searchable={false}
            disabled={conflict}
            options={RECS.map((r) => ({ value: r, label: t.admin.recs[r] }))}
          />
        </Field>
        <Field label={t.admin.comments}>
          <Textarea value={comments} onChange={(e) => setComments(e.target.value)} />
        </Field>
        <Checkbox label={t.admin.conflict} checked={conflict} onCheckedChange={setConflict} />
        <Button type="submit">{t.admin.submitReview}</Button>
      </form>
    </Card>
  );
}
