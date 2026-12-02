"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { SegmentedControl } from "@/components/ui";
import { useI18n } from "@/hooks/useI18n";
import { locales, localeLabels } from "@/i18n/config";
import { profileUpdated } from "@/store/features/usersSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { selectCurrentUserId } from "@/store/selectors";

/** EN / FR switch: keeps the current page and stores the preference on the signed-in user. */
export function LanguageSwitcher() {
  return (
    <Suspense fallback={<div className="h-[30px] w-[78px] rounded-md border border-sand-200 bg-white" />}>
      <LanguageSwitcherInner />
    </Suspense>
  );
}

function LanguageSwitcherInner() {
  const { t, locale } = useI18n();
  const pathname = usePathname();
  const search = useSearchParams();
  const dispatch = useAppDispatch();
  const userId = useAppSelector(selectCurrentUserId);
  const rest = pathname.split("/").slice(2).join("/");
  const query = search.toString();

  return (
    <SegmentedControl
      aria-label={t.nav.language}
      size="sm"
      value={locale}
      items={locales.map((l) => ({
        value: l,
        label: l.toUpperCase(),
        title: localeLabels[l],
        lang: l,
        href: `/${l}${rest ? `/${rest}` : ""}${query ? `?${query}` : ""}`,
      }))}
      onChange={(l) => userId && dispatch(profileUpdated({ id: userId, locale: l as (typeof locales)[number] }))}
    />
  );
}
