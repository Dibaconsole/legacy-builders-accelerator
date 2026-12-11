import type { Locale } from "@/i18n/config";

/** A string available in every supported locale. */
export type Localized = Record<Locale, string>;

export interface Country {
  code: string;
  name: Localized;
  dial: string;
  currency: string;
  region: string;
}

export interface Currency {
  code: string;
  name: string;
  symbol: string;
}

export interface LegalSection {
  h: string;
  p: string;
}

/** Visual tone shared by badges, alerts and indicators. */
export type Tone = "neutral" | "green" | "gold" | "red" | "blue" | "warn";
