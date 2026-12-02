import "server-only";
import { notFound } from "next/navigation";
import { isLocale } from "./config";
import { getDictionary } from "./dictionaries";

/** Resolve locale + dictionary in Server Components (`params` from the [locale] segment). */
export async function getPageI18n(params: Promise<{ locale: string }>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return { locale, t: getDictionary(locale), href: (path: string) => `/${locale}${path}` };
}

export type PageProps = { params: Promise<{ locale: string }> };

/** Build a `generateMetadata` that titles the page from the dictionary. */
export const titled =
  (pick: (t: ReturnType<typeof getDictionary>) => string) =>
  async ({ params }: PageProps) => {
    const { locale } = await params;
    return { title: pick(getDictionary(isLocale(locale) ? locale : "en")) };
  };
