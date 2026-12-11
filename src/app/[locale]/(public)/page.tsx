import Image from "next/image";
import Link from "next/link";
import { HomeHero } from "@/components/features/public/HomeHero";
import { SprintsCarousel } from "@/components/features/public/SprintsCarousel";
import { CountUp, LetterDrop, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { Photo } from "@/components/shared/Photo";
import { Accordion, Container, RollLink } from "@/components/ui";
import { routes } from "@/config/routes";
import { images } from "@/data/images";
import { getPageI18n, type PageProps } from "@/i18n/server";

/** Eyebrow + section title used by every home section. */
function SectionHeading({ eyebrow, title, className }: { eyebrow: string; title: string; className?: string }) {
  return (
    <div className={className}>
      <p className="eyebrow mb-2">{eyebrow}</p>
      <h2 className="text-3xl text-forest-900 sm:text-4xl">{title}</h2>
    </div>
  );
}

/** Inline link with the ↗ arrow that nudges on hover. */
function ArrowLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="arrow-link mt-4 inline-block font-semibold text-forest-800 hover:underline">
      {children} <span className="arrow">↗</span>
    </Link>
  );
}

const card = "lift rounded-[22px] border border-sand-200 bg-white shadow-card";
/** Photos shown inline in the three closing lines. */
const closingPhotos = [images.buildingTogether, images.communityTable, images.founderPortraits[1]];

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
      <HomeHero />

      {/* Who / what / how */}
      <Container className="mt-20">
        <Stagger inView step={0.07} className="grid gap-5 md:grid-cols-3">
          {intro.map(([title, body], i) => (
            <StaggerItem key={title} className={`${card} p-7`}>
              <span className="font-display text-sm text-forest-800">0{i + 1}</span>
              <h2 className="mt-1 text-2xl text-forest-900">{title}</h2>
              <p className="mt-2 text-charcoal-700">{body}</p>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>

      {/* Program in numbers */}
      <Container className="mt-24">
        <Reveal inView>
          <SectionHeading eyebrow={h.eyebrows.numbers} title={h.statsTitle} className="text-center" />
        </Reveal>
        <Stagger inView step={0.07} className="mt-10 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 lg:grid-cols-4">
          {h.stats.map(([value, label]) => (
            <StaggerItem key={label} className={`${card} p-6 text-center`}>
              <dl>
                <dt className="sr-only">{label}</dt>
                <dd>
                  <CountUp value={value} className="font-display text-6xl text-forest-800" />
                  <span className="mt-2 block text-sm text-charcoal-700">{label}</span>
                </dd>
              </dl>
            </StaggerItem>
          ))}
        </Stagger>
      </Container>

      {/* Who it is for + founder portraits */}
      <Container className="mt-28">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <Reveal inView>
              <SectionHeading eyebrow={h.eyebrows.serve} title={h.opportunityTitle} />
              <p className="mt-4 text-lg text-charcoal-700">{h.opportunityBody}</p>
            </Reveal>
            <Reveal inView delay={0.07} className="mt-10">
              <h3 className="text-xl text-forest-900">{h.serveTitle}</h3>
              <ul className="mt-4 space-y-3">
                {h.serve.map((item) => (
                  <li key={item} className="flex gap-3 text-charcoal-700">
                    <span aria-hidden className="mt-2.5 h-1.5 w-1.5 flex-none rounded-full bg-forest-800" />
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
          <div role="img" aria-label={h.images.founders} className="grid grid-cols-3 gap-3 sm:gap-4">
            {images.founderPortraits.map((portrait, i) => (
              <Reveal key={i} inView delay={i * 0.07} className={i === 1 ? "translate-y-8" : undefined}>
                <Photo
                  src={portrait}
                  alt=""
                  sizes="(min-width: 768px) 16vw, 33vw"
                  className="lift aspect-[4/5] w-full rounded-[22px] shadow-card"
                />
              </Reveal>
            ))}
          </div>
        </div>
        <Reveal inView className="mt-20">
          <p className="text-sm font-semibold text-charcoal-500">{h.sectorsTitle}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {h.sectors.map((sector) => (
              <span key={sector} className="rounded-full border border-sand-200 bg-white px-3.5 py-1 text-sm text-charcoal-700">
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
            <SectionHeading eyebrow={h.eyebrows.method} title={h.methodTitle} />
          </Reveal>
          <Stagger inView step={0.07} className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {h.pillars.map(([title, body], i) => (
              <StaggerItem key={title} className={`${card} p-6`}>
                <span className="font-display text-2xl text-forest-800">0{i + 1}</span>
                <h3 className="mt-2 text-lg text-forest-900">{title}</h3>
                <p className="mt-2 text-sm text-charcoal-700">{body}</p>
              </StaggerItem>
            ))}
          </Stagger>
        </Container>
      </section>

      {/* Sixteen sprints (draggable, with previous / next) */}
      <SprintsCarousel />

      {/* Mentorship & capital */}
      <Container className="mt-20">
        <Stagger inView step={0.07} className="grid gap-5 md:grid-cols-2">
          <StaggerItem className={`${card} overflow-hidden`}>
            <Photo
              src={images.mentorshipConversation}
              alt={h.images.mentorship}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="aspect-[16/9] w-full"
            />
            <div className="p-7">
              <p className="eyebrow mb-2">{h.eyebrows.support}</p>
              <h2 className="text-2xl text-forest-900">{h.mentorshipTitle}</h2>
              <p className="mt-3 text-charcoal-700">{h.mentorshipBody}</p>
              <ArrowLink href={href(routes.mentors)}>{t.nav.mentors}</ArrowLink>
            </div>
          </StaggerItem>
          <StaggerItem className="lift flex flex-col justify-center rounded-[22px] border border-forest-100 bg-forest-50 p-7 shadow-card">
            <p className="eyebrow mb-2">{t.nav.funding}</p>
            <h2 className="text-2xl text-forest-900">{h.capitalTitle}</h2>
            <p className="mt-3 text-charcoal-700">{h.capitalBody}</p>
            <div>
              <ArrowLink href={href(routes.funding)}>{t.nav.funding}</ArrowLink>
            </div>
          </StaggerItem>
        </Stagger>
      </Container>

      {/* Call to action on navy */}
      <Container className="mt-20">
        <Reveal inView from="scale" className="sheen hero-navy relative rounded-[28px] px-8 py-16 text-center text-white shadow-card">
          <div aria-hidden className="hero-grid absolute inset-0 rounded-[28px]" />
          <div className="relative">
            <p className="eyebrow !text-sky-accent">{h.eyebrows.cta}</p>
            <h2 className="mx-auto max-w-2xl text-3xl sm:text-5xl">{h.finalCta}</h2>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <RollLink href={href(routes.apply)} label={h.ctaApply} tone="white" />
              <RollLink href={href(routes.contact)} label={t.nav.contact} tone="glass" />
            </div>
          </div>
        </Reveal>
      </Container>

      {/* FAQ preview */}
      <Container className="mt-24">
        <Reveal inView>
          <SectionHeading eyebrow={h.eyebrows.faq} title={t.faq.title} />
        </Reveal>
        <Reveal inView delay={0.07}>
          <Accordion
            className="mt-6 rounded-[22px] shadow-card"
            items={t.faq.items.slice(0, 4).map(([q, a], i) => ({ id: `faq-${i}`, title: q, content: <p>{a}</p> }))}
          />
        </Reveal>
      </Container>

      {/* Closing statement: letters drop in, with a photo inside each line */}
      <Container className="mt-28 text-center">
        {h.closing.map((line, i) => {
          const [before, after = ""] = line.split("{p}");
          return (
            <LetterDrop
              key={line}
              className="font-display text-[clamp(2.3rem,7.2vw,6.8rem)] font-[560] leading-[1.02] tracking-[-0.015em] text-forest-900"
              segments={[
                { text: before },
                {
                  node: (
                    <span className="photo-pill">
                      <Image src={closingPhotos[i]} alt="" fill sizes="140px" className="object-cover" />
                    </span>
                  ),
                },
                { text: after, className: i === 1 ? "italic text-forest-800" : undefined },
              ]}
            />
          );
        })}
        <Reveal inView className="mt-10 flex flex-wrap justify-center gap-3">
          <RollLink href={href(routes.apply)} label={h.ctaApply} />
          <RollLink href={href(routes.program)} label={h.ctaProgram} tone="ghost" />
        </Reveal>
      </Container>
    </>
  );
}
