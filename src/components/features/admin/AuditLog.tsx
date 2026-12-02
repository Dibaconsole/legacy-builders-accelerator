"use client";

import { RequirePermission } from "@/components/layout/RequirePermission";
import { Reveal } from "@/components/motion";
import { DataTable, EmptyState, PageHeader, type Column } from "@/components/ui";
import { useI18n } from "@/hooks/useI18n";
import type { AuditEntry } from "@/model/platform";
import { useAppSelector } from "@/store/hooks";
import { selectAudit, selectUsers } from "@/store/selectors";

/** Chronological log of every recorded action (most recent first). */
export function AuditLog() {
  const { t, locale, date, fmt } = useI18n();
  const audit = useAppSelector(selectAudit);
  const users = useAppSelector(selectUsers);
  const nameOf = (id: string | null) => {
    if (!id) return "system";
    const u = users.find((x) => x.id === id);
    return u ? `${u.first} ${u.last}` : "-";
  };

  const columns: Column<AuditEntry & { key: string }>[] = [
    { key: "at", header: t.common.date, className: "whitespace-nowrap", cell: (e) => date(e.at, true) },
    { key: "actor", header: t.admin.actor, cell: (e) => nameOf(e.actor) },
    { key: "action", header: t.admin.action, className: "font-mono", cell: (e) => e.action },
    { key: "entity", header: t.admin.entity, cell: (e) => e.entity },
  ];

  return (
    <RequirePermission anyOf={["audit:view"]}>
      <PageHeader title={t.admin.audit} />
      <Reveal>
        <DataTable
          dense
          columns={columns}
          rows={audit.map((e, i) => ({ ...e, key: `${audit.length - i}` }))}
          rowKey={(e) => e.key}
          pageSize={25}
          empty={<EmptyState>{t.common.empty}</EmptyState>}
          caption={t.admin.audit}
          labels={{
            previous: t.sprint.prev,
            next: t.sprint.next,
            page: (from, to, total) => fmt(locale === "fr" ? "{from}–{to} sur {total}" : "{from}–{to} of {total}", { from, to, total }),
          }}
        />
      </Reveal>
    </RequirePermission>
  );
}
