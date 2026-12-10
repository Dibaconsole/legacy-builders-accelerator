import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { Photo } from "@/components/shared/Photo";
import { Card, Container, EmptyState, PageHeader, SectionTitle } from "@/components/ui";
import { images } from "@/data/images";
import { getPageI18n, titled, type PageProps } from "@/i18n/server";

export const generateMetadata = titled((t) => t.about.title);

export default async function AboutPage({ params }: PageProps) {
  const { t } = await getPageI18n(params);
  const a = t.about;
  return (
    <Container className="py-14">
      <Reveal>
        <PageHeader title={a.title} lead={a.lead} eyebrow={t.meta.tagline} />
      </Reveal>
      <Reveal delay={0.1}>
        <Photo
          src={images.communityTable}
          alt={t.home.images.community}
          preload
          className="mb-10 aspect-[21/9] w-full rounded-2xl"
          sizes="(min-width: 1152px) 1152px, 100vw"
        />
      </Reveal>
      <Stagger delay={0.1} className="grid gap-5 md:grid-cols-2">
        {[
          [a.missionTitle, a.mission],
          [a.visionTitle, a.vision],
        ].map(([title, body]) => (
          <StaggerItem key={title}>
            <Card className="h-full">
              <h2 className="text-xl font-semibold text-forest-900">{title}</h2>
              <p className="mt-2 leading-relaxed text-charcoal-700">{body}</p>
            </Card>
          </StaggerItem>
        ))}
      </Stagger>

      <SectionTitle className="mt-14">{a.valuesTitle}</SectionTitle>
      <Stagger inView className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {a.values.map(([title, body]) => (
          <StaggerItem key={title} className="border-t-2 border-gold-500 pt-3">
            <h3 className="font-semibold text-forest-900">{title}</h3>
            <p className="mt-1 text-sm text-charcoal-700">{body}</p>
          </StaggerItem>
        ))}
      </Stagger>

      <Reveal inView>
        <section className="mt-14 grid gap-10 md:grid-cols-2">
          <div>
            <SectionTitle>{a.challengeTitle}</SectionTitle>
            <p className="mt-3 leading-relaxed text-charcoal-700">{a.challenge}</p>
          </div>
          <div>
            <SectionTitle>{a.ambitionTitle}</SectionTitle>
            <p className="mt-3 leading-relaxed text-charcoal-700">{a.ambition}</p>
          </div>
        </section>
      </Reveal>

      <SectionTitle className="mt-14">{a.ecosystemTitle}</SectionTitle>
      <Stagger inView className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {a.ecosystem.map(([name, body], i) => (
          <StaggerItem key={name}>
            {/* The third pillar is the Accelerator itself: highlighted. */}
            <Card className={i === 2 ? "h-full border-forest-600 bg-forest-50" : "h-full"}>
              <p className="eyebrow">Legacy Builders</p>
              <h3 className="mt-1 text-lg font-semibold text-forest-900">{name}</h3>
              <p className="mt-2 text-sm text-charcoal-700">{body}</p>
            </Card>
          </StaggerItem>
        ))}
      </Stagger>
      <p className="mt-4 text-sm text-charcoal-500">{a.ecosystemNote}</p>

      <SectionTitle className="mt-14">{a.teamTitle}</SectionTitle>
      <EmptyState className="mt-5">{a.teamEmpty}</EmptyState>
    </Container>
  );
}
