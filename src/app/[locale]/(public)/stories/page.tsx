import { SimplePage } from "@/components/features/public/SimplePage";
import { getPageI18n, titled, type PageProps } from "@/i18n/server";

export const generateMetadata = titled((t) => t.stories.title);

export default async function StoriesPage({ params }: PageProps) {
  const { t } = await getPageI18n(params);
  return <SimplePage title={t.stories.title} lead={t.stories.lead} empty={t.stories.empty} />;
}
