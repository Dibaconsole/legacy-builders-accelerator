"use client";

import { ArrowRight } from "lucide-react";
import { StaggerList, StaggerListItem } from "@/components/motion";
import { Button, EmptyState, PageHeader, TextLink } from "@/components/ui";
import { useI18n } from "@/hooks/useI18n";
import { cn } from "@/lib/utils";
import { markAllNotificationsRead } from "@/store/actions/program.actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectCurrentUserId, selectNotes } from "@/store/selectors";

/** In-app notifications of the signed-in user (unread highlighted). */
export function NotificationsList() {
  const { t, href, date } = useI18n();
  const dispatch = useAppDispatch();
  const userId = useAppSelector(selectCurrentUserId);
  const notes = useAppSelector(selectNotes).filter((n) => n.userId === userId);

  return (
    <div className="max-w-3xl">
      <PageHeader title={t.founder.notificationsTitle} />
      {notes.some((n) => !n.read) && (
        <div className="mb-4">
          <Button variant="secondary" onClick={() => dispatch(markAllNotificationsRead())}>
            {t.founder.markRead}
          </Button>
        </div>
      )}
      {notes.length === 0 ? (
        <EmptyState>{t.founder.noNotifications}</EmptyState>
      ) : (
        <StaggerList className="divide-y divide-sand-200 overflow-hidden rounded-xl border border-sand-200 bg-white">
          {notes.map((note) => (
            <StaggerListItem key={note.id} className={cn("px-5 py-4 transition-colors", !note.read && "bg-forest-50/60")}>
              <div className="flex justify-between gap-3">
                <p className="font-semibold text-forest-900">{note.title}</p>
                <span className="flex-none text-xs text-charcoal-500">{date(note.at, true)}</span>
              </div>
              <p className="mt-1 text-sm text-charcoal-700">{note.body}</p>
              {note.link && (
                <TextLink href={href(note.link)} className="mt-1 inline-flex items-center gap-1 text-sm">
                  {t.common.open} <ArrowRight className="h-3.5 w-3.5" />
                </TextLink>
              )}
            </StaggerListItem>
          ))}
        </StaggerList>
      )}
    </div>
  );
}
