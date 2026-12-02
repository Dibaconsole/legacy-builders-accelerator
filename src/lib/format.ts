import { countries } from "@/constants/countries";
import { intlLocale, type Locale } from "@/i18n/config";

/** Format an ISO date in the viewer's locale and time zone ("-" when empty). */
export function formatDate(value: string | Date | null | undefined, locale: Locale, opts?: { time?: boolean; timeZone?: string }) {
  if (!value) return "-";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(+date)) return "-";
  try {
    return new Intl.DateTimeFormat(intlLocale[locale], {
      dateStyle: "medium",
      ...(opts?.time ? { timeStyle: "short" } : {}),
      timeZone: opts?.timeZone,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat(intlLocale[locale], { dateStyle: "medium" }).format(date);
  }
}

export const countryName = (code: unknown, locale: Locale) =>
  countries.find((c) => c.code === code)?.name[locale] ?? "-";

/** Countries sorted alphabetically in the given locale, as select options. */
export const countryOptions = (locale: Locale) =>
  countries
    .map((c) => ({ value: c.code, label: c.name[locale] }))
    .sort((a, b) => a.label.localeCompare(b.label, locale));

export const fullName = (user?: { first: string; last: string } | null) => (user ? `${user.first} ${user.last}` : "-");
