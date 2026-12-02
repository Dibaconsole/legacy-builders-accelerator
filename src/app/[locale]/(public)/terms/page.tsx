import { LegalDocument } from "@/components/features/public/LegalDocument";
import { termsOfService } from "@/data/legal";
import { getPageI18n, titled, type PageProps } from "@/i18n/server";

export const generateMetadata = titled((t) => t.legal.termsTitle);

export default async function TermsPage({ params }: PageProps) {
  const { t, locale } = await getPageI18n(params);
  return <LegalDocument title={t.legal.termsTitle} draftNotice={t.legal.draft} sections={termsOfService[locale]} />;
}
