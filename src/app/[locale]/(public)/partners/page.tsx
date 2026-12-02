import { InquiryForm } from "@/components/features/inquiry/InquiryForm";
import { SimplePage } from "@/components/features/public/SimplePage";
import { Card } from "@/components/ui";
import { getPageI18n, titled, type PageProps } from "@/i18n/server";

export const generateMetadata = titled((t) => t.partners.title);

export default async function PartnersPage({ params }: PageProps) {
  const { t } = await getPageI18n(params);
  return (
    <SimplePage title={t.partners.title} lead={t.partners.lead} empty={t.partners.empty}>
      <Card className="mt-10">
        <h2 className="text-2xl font-semibold text-forest-900">{t.partners.formTitle}</h2>
        <p className="mb-5 mt-2 text-charcoal-700">{t.partners.formLead}</p>
        <InquiryForm type="PARTNERSHIP" />
      </Card>
    </SimplePage>
  );
}
