import { rolePermissions, type Permission, type Role } from "@/constants/roles";
import type { PlatformSnapshot, User } from "@/model/platform";

export function permissionsFor(roles: Role[]) {
  const set = new Set<Permission>();
  for (const role of roles) for (const p of rolePermissions[role] ?? []) set.add(p);
  return set;
}

/** Any of these grants access to the admin overview. */
export const STAFF_PERMISSIONS: Permission[] = [
  "admissions:view_all",
  "admissions:review_assigned",
  "cohort:manage",
  "curriculum:manage",
  "users:manage",
];

/** Latest application of a user (optionally ignoring withdrawn ones). */
export function latestApplication(state: Pick<PlatformSnapshot, "apps">, userId: string | null, activeOnly = false) {
  if (!userId) return null;
  return (
    [...state.apps].reverse().find((a) => a.applicantId === userId && (!activeOnly || a.status !== "WITHDRAWN")) ?? null
  );
}

/** Landing page of a user after sign-in, based on roles and application status. */
export function homePathFor(user: User | null, state: Pick<PlatformSnapshot, "apps">): string {
  if (!user) return "";
  if (user.roles.includes("founder")) return "/dashboard";
  const app = latestApplication(state, user.id);
  if (app && (app.status === "ACCEPTED" || app.status === "ENROLLED")) return "/dashboard";
  const perms = permissionsFor(user.roles);
  if (
    perms.has("admissions:view_all") ||
    perms.has("cohort:manage") ||
    perms.has("curriculum:manage") ||
    perms.has("users:manage")
  )
    return "/admin";
  if (perms.has("admissions:review_assigned")) return "/review";
  if (perms.has("submissions:review")) return "/mentor/submissions";
  return app ? "/apply/status" : "/apply";
}
