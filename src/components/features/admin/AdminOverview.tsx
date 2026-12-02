"use client";

import Link from "next/link";
import { RequirePermission } from "@/components/layout/RequirePermission";
import { Stagger, StaggerItem } from "@/components/motion";
import { ApplicationStatusBadge } from "@/components/shared/StatusBadges";
import { BarRow, Card, PageHeader, StatCard } from "@/components/ui";
import { routes } from "@/config/routes";
import { stageOptions } from "@/data/application-form";
import { useI18n } from "@/hooks/useI18n";
import { countryName } from "@/lib/format";
import type { Application, ApplicationStatus } from "@/model/application";
import { allStatuses } from "@/services/application.service";
import { STAFF_PERMISSIONS } from "@/services/permission.service";
import { useAppSelector } from "@/store/hooks";
import { selectApplications, selectEnrollments, selectInquiries } from "@/store/selectors";

function Breakdown({ rows, empty }: { rows: [string, number][]; empty: string }) {
  if (!rows.length) return <p className="text-sm text-charcoal-500">{empty}</p>;
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return (
    <ul className="space-y-2">
      {rows.map(([label, count]) => (
        <BarRow key={label} label={label} count={count} max={max} />
      ))}
    </ul>
  );
}

/** Program administration overview: KPIs and application breakdowns. */
export function AdminOverview() {
  const { t, locale, href } = useI18n();
  const apps = useAppSelector(selectApplications);
  const inquiries = useAppSelector(selectInquiries);
  const enrollments = useAppSelector(selectEnrollments);

  const count = (s: ApplicationStatus) => apps.filter((a) => a.status === s).length;
  const total = apps.length;
  const withdrawn = count("WITHDRAWN");
  const submitted = total - count("DRAFT") - withdrawn;
  const decided = count("ACCEPTED") + count("ENROLLED") + count("DECLINED") + count("WAITLISTED");
  const accepted = count("ACCEPTED") + count("ENROLLED");
  const pct = (n: number, d: number) => (d ? `${Math.round((100 * n) / d)}%` : "-");

  const group = (key: (a: Application) => string): [string, number][] => {
    const map = new Map<string, number>();
    apps.filter((a) => a.status !== "WITHDRAWN").forEach((a) => map.set(key(a), (map.get(key(a)) ?? 0) + 1));
    return [...map.entries()];
  };

  return (
    <RequirePermission anyOf={STAFF_PERMISSIONS}>
      <PageHeader title={t.admin.title} lead={t.common.demoBanner} />
      <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StaggerItem>
          <StatCard label={t.admin.totalApps} value={total} />
        </StaggerItem>
        <StaggerItem>
          <StatCard label={t.admin.completion} value={pct(submitted, total - withdrawn)} hint={`${submitted} / ${total - withdrawn}`} />
        </StaggerItem>
        <StaggerItem>
          <StatCard label={t.admin.acceptance} value={pct(accepted, decided)} hint={`${accepted} / ${decided}`} />
        </StaggerItem>
        <StaggerItem>
          <StatCard
            label={t.admin.inquiries}
            value={inquiries.filter((i) => !i.handled).length}
            hint={`${t.admin.enrolled}: ${enrollments.length}`}
          />
        </StaggerItem>
      </Stagger>
      <Stagger delay={0.15} className="mt-6 grid gap-5 lg:grid-cols-3">
        <StaggerItem>
          <Card className="h-full">
            <h2 className="mb-4 font-semibold text-forest-900">{t.admin.byStatus}</h2>
            <ul className="space-y-2">
              {allStatuses.map((s) => (
                <li key={s} className="flex items-center justify-between text-sm">
                  <Link href={href(`${routes.adminApplications}?status=${s}`)} className="transition-opacity hover:opacity-80">
                    <ApplicationStatusBadge status={s} />
                  </Link>
                  <span className="font-semibold">{count(s)}</span>
                </li>
              ))}
            </ul>
          </Card>
        </StaggerItem>
        <StaggerItem>
          <Card className="h-full">
            <h2 className="mb-4 font-semibold text-forest-900">{t.admin.byCountry}</h2>
            <Breakdown rows={group((a) => countryName(a.responses.company?.countryOfOperation, locale))} empty={t.admin.noData} />
          </Card>
        </StaggerItem>
        <StaggerItem>
          <Card className="h-full">
            <h2 className="mb-4 font-semibold text-forest-900">{t.admin.byStage}</h2>
            <Breakdown
              rows={group((a) => stageOptions.find((o) => o.value === a.responses.company?.stage)?.label[locale] ?? t.common.notSet)}
              empty={t.admin.noData}
            />
          </Card>
        </StaggerItem>
      </Stagger>
    </RequirePermission>
  );
}
