"use client";

import { useCallback } from "react";
import { formatDate } from "@/lib/format";
import { interpolate } from "@/lib/utils";
import type { Localized } from "@/model/common";
import { useI18nContext } from "@/providers/I18nProvider";
import { selectCurrentUser } from "@/store/selectors";
import { useAppSelector } from "@/store/hooks";

/**
 * Translations, locale-aware helpers and date formatting in the viewer's time zone.
 *
 * ```tsx
 * const { t, locale, href, pick, date } = useI18n();
 * ```
 */
export function useI18n() {
  const { locale, t } = useI18nContext();
  const tz = useAppSelector(selectCurrentUser)?.tz;

  /** Prefix a locale-less path with the current locale. */
  const href = useCallback((path: string) => `/${locale}${path}`, [locale]);
  /** Pick the current-locale value of a localized record. */
  const pick = useCallback((value: Localized | undefined) => value?.[locale] ?? "", [locale]);
  const date = useCallback(
    (value: string | Date | null | undefined, time = false) => formatDate(value, locale, { time, timeZone: tz }),
    [locale, tz],
  );
  const fmt = useCallback((template: string, values: Record<string, string | number>) => interpolate(template, values), []);

  return { t, locale, href, pick, date, fmt };
}
