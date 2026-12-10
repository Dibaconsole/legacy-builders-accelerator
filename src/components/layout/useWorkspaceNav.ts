"use client";

import { env } from "@/config/env";
import { routes } from "@/config/routes";
import { useI18n } from "@/hooks/useI18n";
import { useSession } from "@/hooks/useSession";
import { STAFF_PERMISSIONS } from "@/services/permission.service";
import { useAppSelector } from "@/store/hooks";
import { selectLatestApplication } from "@/store/selectors";

export interface NavGroup {
  title: string;
  items: { href: string; label: string }[];
}

/** Sidebar groups computed from roles and permissions (same rules as the standalone). */
export function useWorkspaceNav(): NavGroup[] {
  const { t, locale } = useI18n();
  const { user, can } = useSession();
  const latest = useAppSelector(selectLatestApplication);
  if (!user) return [];
  const has = (role: string) => user.roles.includes(role as never);
  const groups: NavGroup[] = [];

  if (has("founder") || latest?.status === "ACCEPTED")
    groups.push({
      title: t.nav.dashboard,
      items: [
        { href: routes.dashboard, label: t.nav.dashboard },
        ...(has("founder") ? [{ href: routes.sprints, label: t.sprint.allSprints }] : []),
      ],
    });

  if (has("applicant") || has("founder"))
    groups.push({
      title: t.apply.statusTitle,
      items: [
        { href: routes.applyStatus, label: t.apply.statusTitle },
        ...(has("founder") ? [] : [{ href: routes.applyForm("contact"), label: t.apply.formNav }]),
      ],
    });

  const reviewerOnly = can("admissions:review_assigned") && !can("admissions:view_all");
  if (reviewerOnly) groups.push({ title: t.nav.reviews, items: [{ href: routes.review, label: t.nav.reviews }] });
  if (can("submissions:review"))
    groups.push({ title: t.sprint.mentorPortal, items: [{ href: routes.mentorSubmissions, label: t.sprint.reviewQueue }] });

  const admin: NavGroup["items"] = [];
  const staff = STAFF_PERMISSIONS.some(can);
  if (staff && !(reviewerOnly && !can("cohort:manage") && !can("curriculum:manage"))) admin.push({ href: routes.admin, label: t.admin.overview });
  if (can("admissions:view_all"))
    admin.push({ href: routes.adminApplications, label: t.admin.applications }, { href: routes.review, label: t.nav.reviews });
  if (can("cohort:manage")) admin.push({ href: routes.adminCohorts, label: t.admin.cohorts });
  if (can("curriculum:manage")) admin.push({ href: routes.adminCurriculum, label: t.admin.curriculum });
  if (can("inquiries:view")) admin.push({ href: routes.adminInquiries, label: t.admin.inquiries });
  if (can("users:manage")) admin.push({ href: routes.adminUsers, label: t.admin.users });
  if (can("audit:view")) admin.push({ href: routes.adminAudit, label: t.admin.audit });
  if (admin.length) groups.push({ title: t.nav.admin, items: admin });

  if (env.demoMode || can("users:manage"))
    groups.push({
      title: env.demoMode ? "Demo" : t.nav.admin,
      items: [{ href: routes.outbox, label: locale === "fr" ? "E-mails envoyés" : "Sent emails" }],
    });
  return groups;
}
