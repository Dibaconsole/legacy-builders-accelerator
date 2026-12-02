import { LegalDocument } from "@/components/features/public/LegalDocument";
import { privacyPolicy } from "@/data/legal";
import { getPageI18n, titled, type PageProps } from "@/i18n/server";

export const generateMetadata = titled((t) => t.legal.privacyTitle);

export default async function PrivacyPage({ params }: PageProps) {
  const { t, locale } = await getPageI18n(params);
  return <LegalDocument title={t.legal.privacyTitle} draftNotice={t.legal.draft} sections={privacyPolicy[locale]} />;
}
