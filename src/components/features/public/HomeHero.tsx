"use client";

import { motion, useInView, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Reveal, SplitText } from "@/components/motion";
import { Photo } from "@/components/shared/Photo";
import { RollLink, RoundArrow } from "@/components/ui";
import { routes } from "@/config/routes";
import { images } from "@/data/images";
import { useI18n } from "@/hooks/useI18n";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/store/hooks";
import { selectHydrated, selectOpenCohort } from "@/store/selectors";

/** Light beams drifting across the hero (left offset, width, animation offset). */
const beams = [
  { left: "8%" },
  { left: "38%", width: "14rem", delay: "-3s" },
  { left: "66%", delay: "-6s" },
  { left: "88%", width: "10rem", delay: "-8s" },
];

const label = "text-xs font-semibold uppercase tracking-wider text-sky-accent";

/** Gauge filling to `value`% once visible. */
function Meter({ value, label: aria }: { value: number; label: string }) {
  return (
    <div className="meter mt-4" role="img" aria-label={aria}>
      <motion.span
        className="block h-full rounded-[inherit] bg-gradient-to-r from-[#9CCBFF] to-white"
        initial={{ width: 0 }}
        whileInView={{ width: `${value}%` }}
        viewport={{ once: true }}
        transition={{ duration: 1.6, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
      />
    </div>
  );
}

/** Checklist whose ticks light up one after another, then loop. */
function TickList({ items }: { items: string[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [on, setOn] = useState(0);

  useEffect(() => {
    if (!inView || reduce) return;
    let count = 0;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      count = count >= items.length ? 0 : count + 1;
      setOn(count);
      timer = setTimeout(step, count === 0 ? 500 : count === items.length ? 3500 : 750);
    };
    timer = setTimeout(step, 500);
    return () => clearTimeout(timer);
  }, [inView, reduce, items.length]);

  const shown = reduce ? items.length : on;
  return (
    <ul ref={ref} className="mt-3 space-y-2.5 text-sm">
      {items.map((item, i) => {
        const done = i < shown;
        return (
          <li key={item} className="flex items-center gap-2.5">
            <span
              className={cn(
                "grid h-[1.15rem] w-[1.15rem] flex-none place-items-center rounded-full border-[1.5px] transition-colors duration-300",
                done ? "border-[#6CE3A1] bg-[#6CE3A1]" : "border-white/40",
              )}
            >
              <svg
                width="11"
                height="11"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#071C33"
                strokeWidth="3.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
                className={cn(
                  "transition-[opacity,transform] duration-[400ms] ease-[var(--ease-spring)]",
                  done ? "scale-100 opacity-100" : "scale-50 opacity-0",
                )}
              >
                <path d="M5 12.5 10 17 19 7" />
              </svg>
            </span>
            {item}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Navy hero: grid + light beams + glow following the pointer, live admissions badge,
 * split title with gradient emphasis, and the bento of product glimpses.
 */
export function HomeHero() {
  const { t, href, fmt } = useI18n();
  const h = t.home;
  const b = h.bento;
  const openCohort = useAppSelector(selectOpenCohort);
  const hydrated = useAppSelector(selectHydrated);
  const reduce = useReducedMotion();
  const glowRef = useRef<HTMLDivElement>(null);

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    if (reduce || !glowRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    glowRef.current.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    glowRef.current.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  const pill = openCohort ? fmt(h.livePillOpen, { cohort: openCohort.name }) : h.livePillSoon;

  return (
    <section onPointerMove={onPointerMove} className="hero-navy relative -mt-[76px] overflow-hidden pb-16 pt-[76px] text-white">
      <div aria-hidden className="hero-grid absolute inset-0" />
      {beams.map((beam) => (
        <div key={beam.left} aria-hidden className="hero-beam" style={{ left: beam.left, width: beam.width, animationDelay: beam.delay }} />
      ))}
      <div ref={glowRef} aria-hidden className="hero-glow" />

      <div className="relative mx-auto w-full max-w-6xl px-5 pt-16 sm:px-8 sm:pt-24">
        <div className="mx-auto max-w-4xl text-center">
          <Reveal from="fade">
            <span className={cn("live-pill transition-opacity", !hydrated && "opacity-0")}>
              <span className="live-dot" aria-hidden />
              {pill}
            </span>
          </Reveal>
          <SplitText
            text={h.title}
            emphasis={h.titleEm}
            className="mt-6 text-[clamp(2.5rem,6vw,4.6rem)] font-[560] leading-[1.02] tracking-[-0.01em]"
          />
          <Reveal delay={0.65}>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-[#DCEBFF]">{h.lead}</p>
          </Reveal>
          <Reveal delay={0.8} className="mt-9 flex flex-wrap justify-center gap-3">
            <RollLink href={href(routes.apply)} label={h.ctaApply} tone="white" />
            <RollLink href={href(routes.program)} label={h.ctaProgram} tone="glass" />
          </Reveal>
        </div>

        {/* Bento: 1fr / 1.9fr / 1fr, photo first on smaller screens */}
        <div className="mt-14 grid grid-cols-1 gap-[14px] min-[560px]:grid-cols-2 min-[900px]:grid-cols-[1fr_1.9fr_1fr]">
          <div className="grid gap-[14px]">
            <Reveal inView delay={0.05} className="glass p-5">
              <p className={label}>{b.sprintLabel}</p>
              <p className="mt-1 font-display text-xl">{b.sprintTitle}</p>
              <Meter value={67} label={b.sprintMeter} />
              <p className="mt-2 text-sm text-[#DCEBFF]">{b.sprintMeter}</p>
            </Reveal>
            <Reveal inView delay={0.12} className="glass p-5">
              <p className={label}>{b.mentorLabel}</p>
              <p className="mt-2 flex items-center gap-2 text-sm">
                <span className="live-dot" aria-hidden />
                {b.mentorNote}
              </p>
              <p className="mt-3 text-xs text-[#DCEBFF]">
                {b.bilingualLabel}: {b.bilingualNote}
              </p>
            </Reveal>
          </div>

          <Reveal
            inView
            from="scale"
            className="relative min-h-[300px] max-[899px]:-order-1 max-[899px]:col-span-full sm:min-h-[380px]"
          >
            <Photo
              src={images.buildingTogether}
              alt={h.images.hero}
              position="30% 50%"
              preload
              sizes="(min-width: 900px) 48vw, 100vw"
              className="kenburns absolute inset-0 h-full w-full rounded-[22px]"
            />
            <span className="absolute bottom-3 left-3 rounded-full bg-black/45 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
              {b.caption}
            </span>
          </Reveal>

          <div className="grid gap-[14px]">
            <Reveal inView delay={0.05} className="glass p-5">
              <p className={label}>{b.checklistLabel}</p>
              <TickList items={b.checklist} />
            </Reveal>
            <Reveal inView delay={0.12}>
              <Link
                href={href(routes.apply)}
                className="group glass flex h-full items-center justify-between gap-3 p-5 transition-colors hover:bg-white/15"
              >
                <span>
                  <span className={cn("block", label)}>{b.linkLabel}</span>
                  <span className="mt-1 block font-display text-lg">{b.linkTitle}</span>
                  <span className="mt-1 block text-xs text-[#DCEBFF]">{b.linkNote}</span>
                </span>
                <RoundArrow className="bg-white text-forest-800 group-hover:rotate-45" />
              </Link>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
