import { InquiryForm } from "@/components/features/inquiry/InquiryForm";
import { SimplePage } from "@/components/features/public/SimplePage";
import { Card } from "@/components/ui";
import { getPageI18n, titled, type PageProps } from "@/i18n/server";

export const generateMetadata = titled((t) => t.contact.title);

export default async function ContactPage({ params }: PageProps) {
  const { t } = await getPageI18n(params);
  return (
    <SimplePage title={t.contact.title} lead={t.contact.lead} narrow>
      <Card>
        <InquiryForm />
      </Card>
    </SimplePage>
  );
}
