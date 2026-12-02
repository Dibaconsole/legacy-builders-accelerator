import { UpcomingCohorts } from "@/components/features/public/UpcomingCohorts";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { BulletList, Card, Container, NumberedList, PageHeader, SectionTitle } from "@/components/ui";
import { milestones } from "@/data/curriculum";
import { getPageI18n, titled, type PageProps } from "@/i18n/server";

export const generateMetadata = titled((t) => t.program.title);

export default async function ProgramPage({ params }: PageProps) {
  const { t, locale } = await getPageI18n(params);
  const p = t.program;
  return (
    <Container className="py-14">
      <Reveal>
        <PageHeader title={p.title} lead={p.lead} eyebrow={t.nav.program} />
      </Reveal>
      <Reveal delay={0.1}>
        <Card>
          <h2 className="text-xl font-semibold text-forest-900">{p.factsTitle}</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {p.facts.map(([term, value]) => (
              <div key={term}>
                <dt className="text-xs font-semibold uppercase tracking-wider text-charcoal-500">{term}</dt>
                <dd className="mt-1 font-medium text-forest-900">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      </Reveal>

      <Reveal inView className="mt-10 grid gap-10 md:grid-cols-2">
        <section>
          <SectionTitle>{p.eligibilityTitle}</SectionTitle>
          <BulletList items={p.eligibility} className="mt-4" />
        </section>
        <section>
          <SectionTitle>{p.weeklyTitle}</SectionTitle>
          <NumberedList items={p.weekly} className="mt-4" />
        </section>
      </Reveal>

      <section className="mt-12">
        <SectionTitle>{p.milestonesTitle}</SectionTitle>
        <Stagger inView className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {milestones.map((m) => (
            <StaggerItem key={m.afterWeek}>
              <Card className="h-full">
                <p className="eyebrow">
                  {t.curriculum.week} {m.afterWeek}
                </p>
                <h3 className="mt-1 font-semibold text-forest-900">{m[locale]}</h3>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      <Reveal inView className="mt-12 grid gap-10 md:grid-cols-2">
        <section>
          <SectionTitle>{p.graduationTitle}</SectionTitle>
          <p className="mt-3 leading-relaxed text-charcoal-700">{p.graduation}</p>
        </section>
        <section>
          <SectionTitle>{p.afterTitle}</SectionTitle>
          <p className="mt-3 leading-relaxed text-charcoal-700">{p.after}</p>
        </section>
      </Reveal>

      <section className="mt-12">
        <SectionTitle>{p.cohortsTitle}</SectionTitle>
        <div className="mt-4">
          <UpcomingCohorts />
        </div>
      </section>
    </Container>
  );
}
