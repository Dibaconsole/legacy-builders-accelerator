/**
 * Centralised, typed access to public environment variables.
 * Only NEXT_PUBLIC_* values are read so the module is safe on client and server.
 */
const bool = (value: string | undefined, fallback: boolean) =>
  value === undefined ? fallback : value === "true" || value === "1";

export const env = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  defaultLocale: process.env.NEXT_PUBLIC_DEFAULT_LOCALE === "fr" ? "fr" : "en",
  demoMode: bool(process.env.NEXT_PUBLIC_DEMO_MODE, true),
  /** Gold demonstration bar above the header (view as, export / import, reset). Hidden by default. */
  demoBar: bool(process.env.NEXT_PUBLIC_DEMO_BAR, false),
} as const;
