import { SimplePage } from "@/components/features/public/SimplePage";
import { getPageI18n, titled, type PageProps } from "@/i18n/server";

export const generateMetadata = titled((t) => t.events.title);

export default async function EventsPage({ params }: PageProps) {
  const { t } = await getPageI18n(params);
  return <SimplePage title={t.events.title} lead={t.events.lead} empty={t.events.empty} />;
}
