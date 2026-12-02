import type { ReactNode } from "react";
import { DemoToolbar } from "@/components/layout/DemoToolbar";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { isLocale } from "@/i18n/config";

/** Marketing shell: demo bar, sticky header, content, footer. */
export default async function PublicLayout({ children, params }: Readonly<{ children: ReactNode; params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  return (
    <>
      <DemoToolbar />
      <PublicHeader />
      <main id="main">{children}</main>
      <PublicFooter locale={isLocale(locale) ? locale : "en"} />
    </>
  );
}
