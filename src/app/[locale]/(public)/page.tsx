import { ArrowRight } from "lucide-react";
import { PhasesPreview } from "@/components/features/public/PhasesPreview";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { Accordion, BulletList, ButtonLink, Card, Container, TextLink } from "@/components/ui";
import { routes } from "@/config/routes";
import { getPageI18n, type PageProps } from "@/i18n/server";

export default async function HomePage({ params }: PageProps) {
  const { t, href } = await getPageI18n(params);
  const h = t.home;
  const intro = [
    [h.whoTitle, h.whoBody],
    [h.whatTitle, h.whatBody],
    [h.howTitle, h.howBody],
  ];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-forest-900 text-white">
        <svg aria-hidden className="absolute inset-0 h-full w-full opacity-[0.12]" preserveAspectRatio="none" viewBox="0 0 800 400">
          <path d="M0 330 C 200 300, 360 360, 520 300 S 760 250, 800 270" stroke="#b8955a" strokeWidth="1.5" fill="none" />
          <path d="M0 350 C 220 320, 380 380, 540 320 S 770 270, 800 290" stroke="#b8955a" strokeWidth="1" fill="none" />
          <path d="M0 370 C 240 340, 400 400, 560 340 S 780 290, 800 310" stroke="#b8955a" strokeWidth=".6" fill="none" />
        </svg>
        <Container>
          <Stagger step={0.08} className="relative py-20 sm:py-28">
            <StaggerItem>
              <p className="eyebrow !text-gold-200">{h.eyebrow}</p>
            </StaggerItem>
            <StaggerItem>
              <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-[1.08] sm:text-6xl">{h.title}</h1>
            </StaggerItem>
            <StaggerItem>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/80">{h.lead}</p>
            </StaggerItem>
            <StaggerItem className="mt-9 flex flex-wrap gap-3">
              <ButtonLink href={href(routes.apply)} variant="gold" size="lg">
                {h.ctaApply}
              </ButtonLink>
              <ButtonLink href={href(routes.program)} variant="inverse" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                {h.ctaProgram}
              </ButtonLink>
            </StaggerItem>
          </Stagger>
        </Container>
      </section>

      {/* Who / what / how */}
      <Container>
        <Stagger step={0.08} delay={0.25} className="relative -mt-10 grid gap-5 md:grid-cols-3">
          {intro.map(([title, body], i) => (
            <StaggerItem key={title}>
              <Card className="h-full">
                <span className="font-display text-sm font-semibold text-gold-600">0{i + 1}</span>
                <h2 className="mt-1 text-xl font-semibold text-forest-900">{title}</h2>
                <p className="mt-2 leading-relaxed text-charcoal-700">{body}</p>
              </Card>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>

      {/* Opportunity */}
      <Container className="mt-24">
        <Reveal inView className="grid gap-12 md:grid-cols-2">
          <div>
            <p className="eyebrow">{t.meta.tagline}</p>
            <h2 className="mt-2 text-3xl font-semibold text-forest-900">{h.opportunityTitle}</h2>
            <p className="mt-4 text-lg leading-relaxed text-charcoal-700">{h.opportunityBody}</p>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-forest-900">{h.serveTitle}</h3>
            <BulletList items={h.serve} className="mt-4 space-y-3" />
          </div>
        </Reveal>
        <Reveal inView delay={0.1}>
          <p className="mt-14 text-sm font-semibold text-charcoal-500">{h.sectorsTitle}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {h.sectors.map((sector) => (
              <span key={sector} className="rounded-full border border-sand-200 bg-white px-3 py-1 text-sm text-charcoal-700">
                {sector}
              </span>
            ))}
          </div>
        </Reveal>
      </Container>

      {/* Methodology */}
      <section className="mt-24 bg-sand-100 py-20">
        <Container>
          <Reveal inView>
            <h2 className="text-3xl font-semibold text-forest-900">{h.methodTitle}</h2>
          </Reveal>
          <Stagger inView className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {h.pillars.map(([title, body], i) => (
              <StaggerItem key={title} className="border-t-2 border-gold-500 pt-4">
                <span className="font-display text-2xl text-gold-600">0{i + 1}</span>
                <h3 className="mt-2 font-semibold text-forest-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal-700">{body}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </section>

      {/* Phases */}
      <Container className="mt-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-3xl font-semibold text-forest-900">{h.phasesTitle}</h2>
          <TextLink href={href(routes.curriculum)} className="text-sm">
            {h.curriculumPreview} →
          </TextLink>
        </div>
        <PhasesPreview />
      </Container>

      {/* Mentorship & capital */}
      <Container className="mt-24">
        <Stagger inView className="grid gap-5 md:grid-cols-2">
          <StaggerItem>
            <Card className="h-full bg-forest-50">
              <h2 className="text-2xl font-semibold text-forest-900">{h.mentorshipTitle}</h2>
              <p className="mt-3 leading-relaxed text-charcoal-700">{h.mentorshipBody}</p>
              <div className="mt-4">
                <TextLink href={href(routes.mentors)}>{t.nav.mentors} →</TextLink>
              </div>
            </Card>
          </StaggerItem>
          <StaggerItem>
            <Card className="h-full bg-gold-100/60">
              <h2 className="text-2xl font-semibold text-forest-900">{h.capitalTitle}</h2>
              <p className="mt-3 leading-relaxed text-charcoal-700">{h.capitalBody}</p>
              <div className="mt-4">
                <TextLink href={href(routes.funding)}>{t.nav.funding} →</TextLink>
              </div>
            </Card>
          </StaggerItem>
        </Stagger>
      </Container>

      {/* FAQ preview */}
      <Container className="mt-24">
        <Reveal inView>
          <h2 className="text-3xl font-semibold text-forest-900">{t.faq.title}</h2>
          <Accordion
            className="mt-6"
            items={t.faq.items.slice(0, 4).map(([q, a], i) => ({ id: `faq-${i}`, title: q, content: <p>{a}</p> }))}
          />
        </Reveal>
      </Container>

      {/* Final CTA */}
      <Container className="mt-24">
        <Reveal inView className="rounded-2xl bg-forest-800 px-8 py-14 text-center text-white">
          <h2 className="text-3xl font-semibold">{h.finalCta}</h2>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <ButtonLink href={href(routes.apply)} variant="gold" size="lg">
              {h.ctaApply}
            </ButtonLink>
            <ButtonLink href={href(routes.contact)} variant="inverse" size="lg">
              {t.nav.contact}
            </ButtonLink>
          </div>
        </Reveal>
      </Container>
    </>
  );
}
