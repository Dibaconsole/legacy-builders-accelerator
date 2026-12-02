"use client";

import { useState, type FormEvent } from "react";
import { RequirePermission } from "@/components/layout/RequirePermission";
import { Reveal } from "@/components/motion";
import { ApplicationStatusBadge } from "@/components/shared/StatusBadges";
import { Button, Card, DataTable, EmptyState, Input, PageHeader, Select, TextLink, type Column } from "@/components/ui";
import { routes } from "@/config/routes";
import { industryOptions, stageOptions } from "@/data/application-form";
import { useI18n } from "@/hooks/useI18n";
import { useNavigate } from "@/hooks/useNavigate";
import type { Application, ApplicationStatus } from "@/model/application";
import { allStatuses } from "@/services/application.service";
import { useAppSelector } from "@/store/hooks";
import { selectApplications, selectUsers } from "@/store/selectors";

export interface ApplicationsListProps {
  q: string;
  status: string;
}

/** Searchable, filterable table of all applications. */
export function ApplicationsList({ q, status }: ApplicationsListProps) {
  const { t, locale, href, date, fmt } = useI18n();
  const navigate = useNavigate();
  const apps = useAppSelector(selectApplications);
  const users = useAppSelector(selectUsers);
  const [query, setQuery] = useState(q);
  const [statusFilter, setStatusFilter] = useState(status);

  const userOf = (id: string) => users.find((u) => u.id === id);
  const nameOf = (id: string) => {
    const u = userOf(id);
    return u ? `${u.first} ${u.last}` : "-";
  };
  const needle = q.toLowerCase();
  const rows = apps.filter(
    (a) =>
      (!status || a.status === status) &&
      (!needle || `${nameOf(a.applicantId)} ${a.responses.company?.companyName ?? ""}`.toLowerCase().includes(needle)),
  );

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (statusFilter) params.set("status", statusFilter);
    navigate(`${routes.adminApplications}${params.toString() ? `?${params}` : ""}`);
  };

  const columns: Column<Application>[] = [
    {
      key: "applicant",
      header: t.admin.applicant,
      cell: (a) => (
        <>
          <TextLink href={href(routes.adminApplication(a.id))}>{nameOf(a.applicantId)}</TextLink>
          <div className="text-xs text-charcoal-500">{userOf(a.applicantId)?.email}</div>
        </>
      ),
    },
    {
      key: "venture",
      header: t.admin.venture,
      cell: (a) => (
        <>
          {String(a.responses.company?.companyName ?? "-")}
          <div className="text-xs text-charcoal-500">
            {industryOptions.find((o) => o.value === a.responses.company?.industry)?.label[locale] ?? ""}
          </div>
        </>
      ),
    },
    {
      key: "stage",
      header: t.admin.stage,
      cell: (a) => stageOptions.find((o) => o.value === a.responses.company?.stage)?.label[locale] ?? "-",
    },
    { key: "status", header: t.common.status, cell: (a) => <ApplicationStatusBadge status={a.status} /> },
    { key: "submitted", header: t.admin.submittedAt, cell: (a) => date(a.submittedAt) },
  ];

  const statusOptions = [
    { value: "", label: `${t.common.status}: ${t.common.all}` },
    ...allStatuses.map((s: ApplicationStatus) => ({ value: s, label: t.status[s] })),
  ];

  return (
    <RequirePermission anyOf={["admissions:view_all"]}>
      <PageHeader title={t.admin.applications} />
      <Card compact className="mb-5 !p-4">
        <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-3">
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t.common.search} aria-label={t.common.search} />
          <Select value={statusFilter} onChange={setStatusFilter} options={statusOptions} aria-label={t.common.status} searchable={false} />
          <Button type="submit">{t.common.filter}</Button>
        </form>
      </Card>
      <Reveal delay={0.05}>
        <DataTable
          columns={columns}
          rows={rows}
          rowKey={(a) => a.id}
          pageSize={10}
          empty={<EmptyState>{t.common.empty}</EmptyState>}
          caption={t.admin.applications}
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
