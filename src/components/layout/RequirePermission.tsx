"use client";

import type { ReactNode } from "react";
import { EmptyState } from "@/components/ui";
import type { Permission } from "@/constants/roles";
import { useI18n } from "@/hooks/useI18n";
import { useSession } from "@/hooks/useSession";

/**
 * Renders children only when the signed-in user has one of the permissions
 * (or passes the custom check); otherwise shows the standard "no permission" message.
 */
export function RequirePermission({ anyOf, check, children }: { anyOf?: Permission[]; check?: boolean; children: ReactNode }) {
  const { t } = useI18n();
  const { can } = useSession();
  const allowed = check ?? (anyOf ? anyOf.some(can) : true);
  if (!allowed) return <EmptyState>{t.common.noPermission}</EmptyState>;
  return <>{children}</>;
}
