"use client";

import { useState, type FormEvent } from "react";
import { Badge, Button, Card, DateTimePicker, Field, Input, Textarea, Timeline, toISODate, useToast } from "@/components/ui";
import { intlLocale } from "@/i18n/config";
import { useI18n } from "@/hooks/useI18n";
import type { Application } from "@/model/application";
import { requestClarification, scheduleInterview } from "@/store/actions/application.actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectUsers } from "@/store/selectors";

const useNameOf = () => {
  const users = useAppSelector(selectUsers);
  return (id: string | null | undefined) => {
    const u = users.find((x) => x.id === id);
    return u ? `${u.first} ${u.last}` : "-";
  };
};

/** Clarification requests sent to the applicant, with their answers. */
export function ClarificationPanel({ app }: { app: Application }) {
  const { t, date } = useI18n();
  const dispatch = useAppDispatch();
  const [message, setMessage] = useState("");

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    if (await dispatch(requestClarification(app.id, message))) setMessage("");
  };

  return (
    <Card>
      <h2 className="font-semibold text-forest-900">{t.admin.clarify}</h2>
      {app.clar.length > 0 && (
        <ul className="mt-3 space-y-2 text-sm">
          {app.clar.map((c) => (
            <li key={c.id} className="rounded border border-sand-200 p-2">
              <p className="text-xs text-charcoal-500">{date(c.at, true)}</p>
              <p className="whitespace-pre-wrap">{c.msg}</p>
              {c.resp ? (
                <p className="mt-1 whitespace-pre-wrap rounded bg-forest-50 p-2">{c.resp}</p>
              ) : (
                <p className="mt-1 text-xs italic text-gold-700">…</p>
              )}
            </li>
          ))}
        </ul>
      )}
      {app.status !== "DRAFT" && (
        <form onSubmit={onSubmit} className="mt-3 space-y-2">
          <Textarea
            rows={3}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={t.admin.clarifyPlaceholder}
            aria-label={t.admin.clarify}
          />
          <Button type="submit" variant="secondary">
            {t.admin.sendRequest}
          </Button>
        </form>
      )}
    </Card>
  );
}

/** Scheduled interviews + scheduling form (date, time, duration, meeting link). */
export function InterviewPanel({ app }: { app: Application }) {
  const { t, locale, date } = useI18n();
  const dispatch = useAppDispatch();
  const toast = useToast();
  const nameOf = useNameOf();
  const [when, setWhen] = useState("");
  const [duration, setDuration] = useState("45");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const canSchedule = ["UNDER_REVIEW", "DECISION_PENDING", "INTERVIEW"].includes(app.status);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!when) return setError(t.apply.fieldErrors.required);
    const ok = await dispatch(scheduleInterview(app.id, { when: new Date(when), duration: Number(duration) || 45, url }));
    if (!ok) return setError(t.common.error);
    setError("");
    setWhen("");
    setUrl("");
    toast(t.common.saved, { kind: "success" });
  };

  return (
    <Card>
      <h2 className="font-semibold text-forest-900">{t.apply.interviewTitle}</h2>
      {app.interviews.length > 0 && (
        <ul className="mt-3 space-y-2 text-sm">
          {app.interviews.map((i) => (
            <li key={i.id} className="flex flex-wrap items-center gap-2 rounded border border-sand-200 p-3">
              <strong>{date(i.at, true)}</strong> · {nameOf(i.by)} <Badge tone="gold">{i.status}</Badge>
            </li>
          ))}
        </ul>
      )}
      {canSchedule && (
        <form onSubmit={onSubmit} className="mt-4 space-y-3 border-t border-sand-200 pt-4">
          <p className="text-sm font-semibold">{t.admin.scheduleInterview}</p>
          <Field label={t.admin.when} required error={error}>
            <DateTimePicker
              value={when}
              onChange={setWhen}
              locale={intlLocale[locale]}
              min={toISODate(new Date())}
              dateLabel={t.common.date}
              timeLabel={t.admin.when}
            />
          </Field>
          <div className="grid grid-cols-2 gap-2">
            <Field label={t.admin.duration}>
              <Input type="number" min={15} max={180} value={duration} onChange={(e) => setDuration(e.target.value)} />
            </Field>
            <Field label={t.admin.meetingUrl}>
              <Input type="url" placeholder="https://" value={url} onChange={(e) => setUrl(e.target.value)} />
            </Field>
          </div>
          <Button type="submit" variant="secondary">
            {t.admin.scheduleInterview}
          </Button>
        </form>
      )}
    </Card>
  );
}

/** Full status history with actors and notes. */
export function HistoryPanel({ app }: { app: Application }) {
  const { t, date } = useI18n();
  const nameOf = useNameOf();
  return (
    <Card>
      <h2 className="font-semibold text-forest-900">{t.admin.history}</h2>
      <Timeline
        compact
        className="mt-3"
        entries={[
          {
            id: "created",
            meta: <span className="text-xs">{date(app.createdAt, true)}</span>,
            content: <span className="block">{t.status.DRAFT}</span>,
          },
          ...app.events.map((ev, i) => ({
            id: `${i}`,
            meta: (
              <span className="text-xs">
                {date(ev.at, true)} · {nameOf(ev.actor)}
              </span>
            ),
            content: (
              <span className="block">
                {ev.from ? `${t.status[ev.from]} → ` : ""}
                <strong>{t.status[ev.to]}</strong>
                {ev.note && <span className="block text-xs italic text-charcoal-700">“{ev.note}”</span>}
              </span>
            ),
          })),
        ]}
      />
    </Card>
  );
}
