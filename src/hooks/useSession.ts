"use client";

import { useCallback } from "react";
import type { Permission } from "@/constants/roles";
import { selectCurrentUser, selectHydrated, selectPermissions } from "@/store/selectors";
import { useAppSelector } from "@/store/hooks";

/** Signed-in user, permission checks and hydration status. */
export function useSession() {
  const user = useAppSelector(selectCurrentUser);
  const permissions = useAppSelector(selectPermissions);
  const hydrated = useAppSelector(selectHydrated);
  const can = useCallback((permission: Permission) => permissions.has(permission), [permissions]);
  return { user, can, permissions, hydrated, hasRole: (role: string) => !!user?.roles.includes(role as never) };
}
