import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { env } from "@/config/env";
import { fontSans, fontSerif } from "@/config/fonts";
import { siteConfig } from "@/config/site";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { AppProviders } from "@/providers/AppProviders";
import "../globals.css";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = getDictionary(isLocale(locale) ? locale : "en");
  return {
    metadataBase: new URL(env.siteUrl),
    title: { default: `${t.meta.title} · ${t.meta.tagline}`, template: `%s · ${t.meta.title}` },
    description: t.home.lead,
    icons: { icon: siteConfig.logo },
    alternates: { languages: { en: "/en", fr: "/fr" } },
  };
}

export const viewport: Viewport = { themeColor: "#0F6CBD", width: "device-width", initialScale: 1 };

/** Root layout (one per locale): sets <html lang> and mounts client providers. */
export default async function LocaleLayout({ children, params }: Readonly<{ children: ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale} className={`${fontSans.variable} ${fontSerif.variable}`}>
      <body className="min-h-screen antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[80] focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-forest-800 focus:shadow-pop"
        >
          {locale === "fr" ? "Aller au contenu" : "Skip to content"}
        </a>
        <noscript>This demo requires JavaScript. / Cette démo nécessite JavaScript.</noscript>
        <AppProviders locale={locale}>{children}</AppProviders>
      </body>
    </html>
  );
}
