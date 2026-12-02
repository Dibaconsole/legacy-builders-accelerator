import { SimplePage } from "@/components/features/public/SimplePage";
import { Accordion } from "@/components/ui";
import { getPageI18n, titled, type PageProps } from "@/i18n/server";

export const generateMetadata = titled((t) => t.faq.title);

export default async function FaqPage({ params }: PageProps) {
  const { t } = await getPageI18n(params);
  return (
    <SimplePage title={t.faq.title} narrow>
      <Accordion items={t.faq.items.map(([q, a], i) => ({ id: `faq-${i}`, title: q, content: <p>{a}</p> }))} />
    </SimplePage>
  );
}
