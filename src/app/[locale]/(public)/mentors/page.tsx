import { SimplePage } from "@/components/features/public/SimplePage";
import { ButtonLink, Card } from "@/components/ui";
import { routes } from "@/config/routes";
import { getPageI18n, titled, type PageProps } from "@/i18n/server";

export const generateMetadata = titled((t) => t.mentors.title);

export default async function MentorsPage({ params }: PageProps) {
  const { t, href } = await getPageI18n(params);
  return (
    <SimplePage title={t.mentors.title} lead={t.mentors.lead} eyebrow={t.nav.mentors} empty={t.mentors.empty}>
      <Card className="mt-10 bg-forest-50">
        <h2 className="text-xl font-semibold text-forest-900">{t.mentors.becomeTitle}</h2>
        <p className="mt-2 text-charcoal-700">{t.mentors.becomeBody}</p>
        <ButtonLink href={href(routes.contact)} variant="secondary" className="mt-4">
          {t.nav.contact}
        </ButtonLink>
      </Card>
    </SimplePage>
  );
}
