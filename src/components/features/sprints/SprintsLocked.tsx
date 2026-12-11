"use client";

import { Alert, PageHeader, TextLink } from "@/components/ui";
import { routes } from "@/config/routes";
import { useI18n } from "@/hooks/useI18n";

/** Shown until the onboarding checklist activates the workspace. */
export function SprintsLocked() {
  const { t, href } = useI18n();
  return (
    <>
      <PageHeader title={t.sprint.allSprints} />
      <Alert>
        {t.sprint.locked}{" "}
        <TextLink href={href(routes.dashboard)} className="text-forest-600 underline">
          {t.sprint.lockedCta}
        </TextLink>
      </Alert>
    </>
  );
}
