import Link from "next/link";
import { SprintsCarousel } from "@/components/features/public/SprintsCarousel";
import { CountUp, DrawPaths, Reveal, SplitText, Stagger, StaggerItem } from "@/components/motion";
import { Photo } from "@/components/shared/Photo";
import { Accordion, BulletList, ButtonLink, Container } from "@/components/ui";
import { routes } from "@/config/routes";
import { images } from "@/data/images";
import { getPageI18n, type PageProps } from "@/i18n/server";

const heroLines = [
  { d: "M0 330 C 200 300, 360 360, 520 300 S 760 250, 800 270", width: 1.5, delay: 0 },
  { d: "M0 350 C 220 320, 380 380, 540 320 S 770 270, 800 290", width: 1, delay: 0.5 },
  { d: "M0 370 C 240 340, 400 400, 560 340 S 780 290, 800 310", width: 0.6, delay: 0.8 },
];

/** Inline link with the ↗ arrow that nudges on hover. */
function ArrowLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="arrow-link mt-4 inline-block text-sm font-semibold text-forest-700 hover:underline">
      {children} <span className="arrow">↗</span>
    </Link>
  );
}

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
      {/* Hero: text + photo */}
      <section className="relative overflow-hidden bg-forest-900 text-white">
        <DrawPaths paths={heroLines} className="opacity-[0.18]" />
        <Container>
          <div className="relative grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-[1.15fr_1fr]">
            <div>
              <Reveal>
                <p className="eyebrow !text-gold-200">{h.eyebrow}</p>
              </Reveal>
              <SplitText
                text={h.title}
                className="mt-4 max-w-4xl text-4xl font-semibold leading-[1.08] sm:text-5xl xl:text-6xl"
              />
              <Reveal delay={0.7}>
                <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/80">{h.lead}</p>
              </Reveal>
              <Reveal delay={0.9} className="mt-9 flex flex-wrap gap-3">
                <ButtonLink href={href(routes.apply)} variant="gold" size="lg" className="shine">
                  {h.ctaApply}
                </ButtonLink>
                <ButtonLink href={href(routes.program)} variant="inverse" size="lg" className="arrow-link">
                  {h.ctaProgram} <span className="arrow">↗</span>
                </ButtonLink>
              </Reveal>
            </div>
            <Reveal delay={0.4} className="relative">
              <div aria-hidden className="absolute -inset-3 rounded-[1.75rem] border border-gold-500/30" />
              <Photo
                src={images.buildingTogether}
                alt={h.images.hero}
                position="30% 50%"
                preload
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="aspect-[4/3] w-full rounded-3xl shadow-2xl shadow-black/30"
              />
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Who / what / how */}
      <Container>
        <Stagger step={0.12} delay={0.25} className="relative -mt-10 grid gap-5 md:grid-cols-3">
          {intro.map(([title, body], i) => (
            <StaggerItem key={title} className="lift relative rounded-xl border border-sand-200 bg-white p-6">
              <span className="font-display text-sm font-semibold text-gold-600">0{i + 1}</span>
              <h2 className="mt-1 text-xl font-semibold text-forest-900">{title}</h2>
              <p className="mt-2 leading-relaxed text-charcoal-700">{body}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>

      {/* Program in numbers */}
      <Container className="mt-20">
        <Reveal inView>
          <p className="eyebrow text-center">{h.statsTitle}</p>
        </Reveal>
        <Stagger inView step={0.1} className="mt-6 grid grid-cols-2 gap-6 lg:grid-cols-4">
          {h.stats.map(([value, label]) => (
            <StaggerItem key={label} className="border-t-2 border-gold-500 pt-4 text-center">
              <dl>
                <dt className="sr-only">{label}</dt>
                <dd>
                  <CountUp value={value} className="font-display text-5xl font-semibold text-forest-900 sm:text-6xl" />
                  <span className="mt-2 block text-sm text-charcoal-700">{label}</span>
                </dd>
              </dl>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>

      {/* Opportunity + founder portraits */}
      <Container className="mt-24">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <Reveal inView>
              <p className="eyebrow">{t.meta.tagline}</p>
              <h2 className="mt-2 text-3xl font-semibold text-forest-900">{h.opportunityTitle}</h2>
              <p className="mt-4 text-lg leading-relaxed text-charcoal-700">{h.opportunityBody}</p>
            </Reveal>
            <Reveal inView delay={0.15} className="mt-10">
              <h3 className="text-lg font-semibold text-forest-900">{h.serveTitle}</h3>
              <BulletList items={h.serve} className="mt-4 space-y-3" />
            </Reveal>
          </div>
          <div role="img" aria-label={h.images.founders} className="grid grid-cols-3 gap-3 sm:gap-4">
            {images.founderPortraits.map((portrait, i) => (
              <Reveal key={i} inView delay={0.2 + i * 0.15} className={i === 1 ? "translate-y-8" : undefined}>
                <Photo src={portrait} alt="" sizes="(min-width: 768px) 16vw, 33vw" className="lift aspect-[4/5] w-full rounded-2xl" />
              </Reveal>
            ))}
          </div>
        </div>
        <Reveal inView>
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
          <Stagger inView step={0.09} className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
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

      {/* Sixteen sprints (draggable) */}
      <section className="mt-24 overflow-hidden">
        <Container>
          <Reveal inView className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">{h.phasesTitle}</p>
              <h2 className="mt-2 max-w-2xl text-3xl font-semibold text-forest-900">{h.sprintsTitle}</h2>
              <p className="mt-2 text-charcoal-700">{h.sprintsLead}</p>
            </div>
            <div className="flex items-center gap-5">
              <span className="drag-cue" aria-hidden>
                {h.drag} <span className="dot">→</span>
              </span>
              <Link href={href(routes.curriculum)} className="arrow-link text-sm font-semibold text-forest-700 hover:underline">
                {h.curriculumPreview} <span className="arrow">↗</span>
              </Link>
            </div>
          </Reveal>
        </Container>
        <SprintsCarousel />
      </section>

      {/* Mentorship & capital */}
      <Container className="mt-24">
        <Stagger inView step={0.15} className="grid gap-5 md:grid-cols-2">
          <StaggerItem className="lift overflow-hidden rounded-xl border border-sand-200 bg-forest-50">
            <Photo
              src={images.mentorshipConversation}
              alt={h.images.mentorship}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="aspect-[16/9] w-full"
            />
            <div className="p-6">
              <h2 className="text-2xl font-semibold text-forest-900">{h.mentorshipTitle}</h2>
              <p className="mt-3 leading-relaxed text-charcoal-700">{h.mentorshipBody}</p>
              <ArrowLink href={href(routes.mentors)}>{t.nav.mentors}</ArrowLink>
            </div>
          </StaggerItem>
          <StaggerItem className="lift flex flex-col justify-center rounded-xl border border-sand-200 bg-gold-100/60 p-6">
            <h2 className="text-2xl font-semibold text-forest-900">{h.capitalTitle}</h2>
            <p className="mt-3 leading-relaxed text-charcoal-700">{h.capitalBody}</p>
            <div>
              <ArrowLink href={href(routes.funding)}>{t.nav.funding}</ArrowLink>
            </div>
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

      {/* Final call to action over the community photo */}
      <Container className="mt-24">
        <Reveal inView className="relative overflow-hidden rounded-2xl bg-forest-800 px-8 py-20 text-center text-white">
          <Photo src={images.communityTable} alt={h.images.community} sizes="(min-width: 1152px) 1152px, 100vw" className="!absolute inset-0" />
          <div aria-hidden className="absolute inset-0 bg-forest-900/80" />
          <div className="relative">
            <SplitText as="h2" inView text={h.finalCta} className="text-3xl font-semibold" />
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <ButtonLink href={href(routes.apply)} variant="gold" size="lg" className="shine">
                {h.ctaApply}
              </ButtonLink>
              <ButtonLink href={href(routes.contact)} variant="inverse" size="lg">
                {t.nav.contact}
              </ButtonLink>
            </div>
          </div>
        </Reveal>
      </Container>
    </>
  );
}
