"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Badge, Button, Disclosure, Field, Textarea, Timeline } from "@/components/ui";
import { useI18n } from "@/hooks/useI18n";
import { cn } from "@/lib/utils";
import type { Deliverable } from "@/model/curriculum";
import type { Submission, SubmissionStatus } from "@/model/platform";
import { isEditable } from "@/services/sprint.service";
import { saveSubmission } from "@/store/actions/program.actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectUsers } from "@/store/selectors";
import { DeliverableGuidance } from "./DeliverableGuidance";
import type { SprintFeedback } from "./SprintDetail";

export interface DeliverableCardProps {
  deliverable: Deliverable;
  submission: Submission | undefined;
  status: SubmissionStatus;
  defaultOpen: boolean;
  onResult: (result: SprintFeedback) => void;
  statusBadge: ReactNode;
}

/** Collapsible deliverable: instruction, guidance, latest feedback, work form or read-only work, history. */
export function DeliverableCard({ deliverable, submission, status, defaultOpen, onResult, statusBadge }: DeliverableCardProps) {
  const { t, pick, date, fmt } = useI18n();
  const s = t.sprint;
  const dispatch = useAppDispatch();
  const users = useAppSelector(selectUsers);
  const [content, setContent] = useState(submission?.content ?? "");
  const [links, setLinks] = useState((submission?.links ?? []).join("\n"));
  const editable = isEditable(status);
  const nameOf = (id: string | null) => {
    const u = users.find((x) => x.id === id);
    return u ? `${u.first} ${u.last}` : "-";
  };
  const lastFeedback = [...(submission?.reviews ?? [])].reverse().find((r) => r.feedback && r.decision !== "UNDER_REVIEW");

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const submitter = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const intent = submitter?.value === "submit" ? "submit" : "draft";
    const result = await dispatch(saveSubmission(deliverable.code, { content, links, intent }));
    if (result) {
      onResult({ ...result, code: deliverable.code });
      requestAnimationFrame(() => document.getElementById(deliverable.code)?.scrollIntoView({ block: "start", behavior: "smooth" }));
    }
  };

  return (
    <Disclosure
      id={deliverable.code}
      defaultOpen={defaultOpen}
      className="scroll-mt-24 rounded-xl border border-sand-200 bg-white"
      summaryClassName="flex-wrap px-6 py-4"
      summary={
        <span className="flex flex-wrap items-center justify-between gap-3">
          <span>
            <span className="eyebrow mr-2">{deliverable.code}</span>
            <span className="font-semibold text-forest-900">{pick(deliverable.title)}</span>
          </span>
          {statusBadge}
        </span>
      }
      contentClassName="space-y-6 border-t border-sand-200 px-6 py-5"
    >
      <p>{pick(deliverable.instruction)}</p>
      <Disclosure summary={<span className="text-sm font-semibold text-forest-700">{s.guidance}</span>} summaryClassName="justify-start" contentClassName="mt-3">
        <DeliverableGuidance code={deliverable.code} />
      </Disclosure>

      {lastFeedback && (
        <div
          className={cn(
            "rounded-lg border p-4 text-sm",
            lastFeedback.decision === "APPROVED" ? "border-forest-100 bg-forest-50" : "border-[#F1C9CD] bg-err-bg",
          )}
        >
          <p className="font-semibold">
            {s.feedback} · {fmt(s.reviewedBy, { name: nameOf(lastFeedback.by) })} · {date(lastFeedback.at)}
          </p>
          <p className="mt-1 whitespace-pre-wrap">{lastFeedback.feedback}</p>
        </div>
      )}

      {editable ? (
        <form onSubmit={onSubmit} className="space-y-4">
          <Field label={s.yourWork} hint={s.workHint}>
            <Textarea rows={8} maxLength={20000} value={content} onChange={(e) => setContent(e.target.value)} />
          </Field>
          <Field label={s.links} hint={s.linksHint}>
            <Textarea rows={3} placeholder="https://" value={links} onChange={(e) => setLinks(e.target.value)} />
          </Field>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" name="intent" value="draft" variant="secondary">
              {s.saveDraft}
            </Button>
            <Button type="submit" name="intent" value="submit">
              {status === "REVISION_REQUIRED" ? s.resubmit : s.submit}
            </Button>
          </div>
        </form>
      ) : (
        <div className="rounded-lg bg-sand-50 p-4 text-sm">
          <p className="whitespace-pre-wrap">{submission?.content}</p>
          {(submission?.links.length ?? 0) > 0 && (
            <ul className="mt-2 space-y-0.5">
              {submission?.links.map((link) => (
                <li key={link}>
                  <a href={link} target="_blank" rel="noopener noreferrer nofollow" className="break-all text-forest-700 underline">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          )}
          {status !== "APPROVED" && <p className="mt-3 text-xs text-charcoal-500">{s.readOnlyNote}</p>}
        </div>
      )}

      {submission && submission.versions.length > 0 && (
        <Disclosure
          summary={
            <span className="text-sm font-semibold text-forest-700">
              {s.history} ({submission.versions.length})
            </span>
          }
          summaryClassName="justify-start"
          contentClassName="mt-3"
        >
          <Timeline
            entries={[...submission.versions].reverse().map((version) => ({
              id: `v${version.v}`,
              meta: null,
              content: (
                <>
                  <p className="font-semibold">
                    {fmt(s.version, { n: version.v })} · <span className="font-normal text-charcoal-500">{date(version.at, true)}</span>
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-charcoal-700">{version.content}</p>
                  {submission.reviews
                    .filter((r) => r.v === version.v && r.decision !== "UNDER_REVIEW")
                    .map((r, i) => (
                      <p key={i} className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                        <Badge tone={r.decision === "APPROVED" ? "green" : "red"}>{s.status[r.decision]}</Badge>
                        {r.feedback}
                      </p>
                    ))}
                </>
              ),
            }))}
          />
        </Disclosure>
      )}
    </Disclosure>
  );
}

