import { createSelector } from "@reduxjs/toolkit";
import { latestApplication, permissionsFor } from "@/services/permission.service";
import type { RootState } from "./store";

export const selectUsers = (s: RootState) => s.users.list;
export const selectCurrentUserId = (s: RootState) => s.users.current;
export const selectApplications = (s: RootState) => s.applications;
export const selectCohorts = (s: RootState) => s.program.cohorts;
export const selectSprints = (s: RootState) => s.program.sprints;
export const selectEnrollments = (s: RootState) => s.program.enrollments;
export const selectMinReviews = (s: RootState) => s.program.minReviews;
export const selectNotes = (s: RootState) => s.communications.notes;
export const selectMails = (s: RootState) => s.communications.mails;
export const selectInquiries = (s: RootState) => s.communications.inquiries;
export const selectAudit = (s: RootState) => s.communications.audit;
export const selectHydrated = (s: RootState) => s.meta.hydrated;
export const selectDemoAccounts = (s: RootState) => s.meta.demoAccounts;

export const selectCurrentUser = createSelector([selectUsers, selectCurrentUserId], (users, id) =>
  id ? (users.find((u) => u.id === id) ?? null) : null,
);

export const selectPermissions = createSelector([selectCurrentUser], (user) => permissionsFor(user?.roles ?? []));

/** Latest non-withdrawn application of the signed-in user. */
export const selectActiveApplication = createSelector([selectApplications, selectCurrentUserId], (apps, id) =>
  latestApplication({ apps }, id, true),
);

/** Latest application of the signed-in user, whatever its status. */
export const selectLatestApplication = createSelector([selectApplications, selectCurrentUserId], (apps, id) =>
  latestApplication({ apps }, id),
);

export const selectCurrentEnrollment = createSelector([selectEnrollments, selectCurrentUserId], (list, id) =>
  list.find((e) => e.userId === id) ?? null,
);

export const selectOpenCohort = createSelector([selectCohorts], (cohorts) =>
  cohorts.find((c) => c.status === "ADMISSIONS_OPEN") ?? null,
);

export const selectUnreadCount = createSelector([selectNotes, selectCurrentUserId], (notes, id) =>
  notes.filter((n) => n.userId === id && !n.read).length,
);

export const selectUserName = (id: string | null | undefined) =>
  createSelector([selectUsers], (users) => {
    const user = users.find((u) => u.id === id);
    return user ? `${user.first} ${user.last}` : "-";
  });
