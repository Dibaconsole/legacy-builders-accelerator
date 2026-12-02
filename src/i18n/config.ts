export const locales = ["en", "fr"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const isLocale = (value: unknown): value is Locale =>
  typeof value === "string" && (locales as readonly string[]).includes(value);

export const localeLabels: Record<Locale, string> = { en: "English", fr: "Français" };

/** Intl tag used for date / number formatting. */
export const intlLocale: Record<Locale, string> = { en: "en-GB", fr: "fr-FR" };
