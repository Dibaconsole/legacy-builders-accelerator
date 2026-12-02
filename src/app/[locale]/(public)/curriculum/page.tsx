import { CurriculumOverview } from "@/components/features/public/CurriculumOverview";
import { Reveal } from "@/components/motion";
import { Container, PageHeader } from "@/components/ui";
import { getPageI18n, titled, type PageProps } from "@/i18n/server";

export const generateMetadata = titled((t) => t.curriculum.title);

export default async function CurriculumPage({ params }: PageProps) {
  const { t } = await getPageI18n(params);
  return (
    <Container className="py-14">
      <Reveal>
        <PageHeader title={t.curriculum.title} lead={t.curriculum.lead} eyebrow={t.nav.curriculum} />
      </Reveal>
      <CurriculumOverview />
    </Container>
  );
}
