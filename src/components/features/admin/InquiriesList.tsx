"use client";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { Stagger, StaggerItem } from "@/components/motion";
import { Badge, Button, Card, EmptyState, PageHeader } from "@/components/ui";
import { useI18n } from "@/hooks/useI18n";
import type { Tone } from "@/model/common";
import type { InquiryType } from "@/model/platform";
import { markInquiryHandled } from "@/store/actions/program.actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectInquiries } from "@/store/selectors";

const typeTone: Record<InquiryType, Tone> = { INVESTOR: "gold", PARTNERSHIP: "blue", CONTACT: "neutral" };

/** Contact, partnership and investor inquiries received from public forms. */
export function InquiriesList() {
  const { t, date } = useI18n();
  const dispatch = useAppDispatch();
  const inquiries = useAppSelector(selectInquiries);

  return (
    <RequirePermission anyOf={["inquiries:view"]}>
      <PageHeader title={t.admin.inquiries} />
      {inquiries.length === 0 ? (
        <EmptyState>{t.common.empty}</EmptyState>
      ) : (
        <Stagger className="space-y-3">
          {inquiries.map((q) => (
            <StaggerItem key={q.id}>
              <Card>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <Badge tone={typeTone[q.type]}>{t.contact.types[q.type]}</Badge> <strong className="ml-2">{q.name}</strong>{" "}
                    <span className="text-sm text-charcoal-500">
                      {q.email}
                      {q.org ? ` · ${q.org}` : ""}
                    </span>
                  </div>
                  <span className="text-xs text-charcoal-500">{date(q.at, true)}</span>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-sm">{q.message}</p>
                {q.data && (
                  <dl className="mt-3 grid gap-2 text-xs sm:grid-cols-3">
                    {Object.entries(q.data)
                      .filter(([, v]) => v)
                      .map(([k, v]) => (
                        <div key={k}>
                          <dt className="text-charcoal-500">{(t.contact as unknown as Record<string, string | undefined>)[k] ?? k}</dt>
                          <dd>{v}</dd>
                        </div>
                      ))}
                  </dl>
                )}
                <div className="mt-3">
                  {q.handled ? (
                    <Badge tone="green">{t.admin.handled}</Badge>
                  ) : (
                    <Button variant="secondary" onClick={() => dispatch(markInquiryHandled(q.id))}>
                      {t.admin.markHandled}
                    </Button>
                  )}
                </div>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      )}
    </RequirePermission>
  );
}
