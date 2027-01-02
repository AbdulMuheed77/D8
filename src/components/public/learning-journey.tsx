"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useInView } from "motion/react";
import { ArrowLeft, ArrowRight, Award, BookOpen, Compass, Layers } from "lucide-react";
import { ScrollReveal } from "@/components/motion/primitives";

const stages = [
  {
    step: "01",
    title: "Discover",
    subtitle: "Choose a structured learning path",
    description:
      "Browse published academy tracks with clear chapter outlines, delivery modes, and instructor guidance before requesting enrolment.",
    image: "/d8-campus.jpg",
    icon: Compass,
  },
  {
    step: "02",
    title: "Learn",
    subtitle: "Follow focused lessons at your pace",
    description:
      "Access protected chapter lessons, instructor notes, and academy announcements inside a calm, distraction-free student workspace.",
    image: "/stitch/home/classroom-collaboration-4k.webp",
    icon: BookOpen,
  },
  {
    step: "03",
    title: "Practice",
    subtitle: "Test understanding through assessments",
    description:
      "Complete timed exams, review question feedback, and track your readiness with transparent academy records.",
    image: "/stitch/home/classroom-study-4k.webp",
    icon: Layers,
  },
  {
    step: "04",
    title: "Achieve",
    subtitle: "Earn verifiable academic credentials",
    description:
      "Receive published results and verifiable academy certificates that employers and institutions can check online.",
    image: "/stitch/home/classroom-study-4k.webp",
    icon: Award,
  },
];

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export function LearningJourney() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { amount: 0.25 });
  const current = stages[active];
  const previous = stages[(active + stages.length - 1) % stages.length];
  const next = stages[(active + 1) % stages.length];

  useEffect(() => {
    if (!inView || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setActive((index) => (index + 1) % stages.length), 7200);
    return () => window.clearInterval(timer);
  }, [inView, paused]);

  return (
    <section
      ref={sectionRef}
      className="bg-[#142B40] py-20 text-white sm:py-28"
      id="journey"
      aria-labelledby="journey-heading"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        <ScrollReveal>
          <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="mb-3 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">
                Interactive Learning Journey
              </p>
              <h2
                id="journey-heading"
                className="m-0 font-[family-name:var(--font-display)] text-3xl font-medium tracking-tight text-white sm:text-5xl"
              >
                Four deliberate stages from curiosity to capability.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#C8D3DC] sm:text-base">
              Every course at D8 Institute follows a clear rhythm—built to replace guesswork with steady, measurable progress.
            </p>
          </div>
        </ScrollReveal>

        {/* Desktop Learning Stages */}
        <div className="relative mb-10 hidden w-full min-w-0 lg:block">
          <div className="journey-stage-grid relative grid w-full min-w-0 grid-cols-4 gap-4" role="tablist" aria-label="Learning stages">
            {stages.map((stage, idx) => {
              const Icon = stage.icon;
              const isSelected = idx === active;
              return (
                <button
                  key={stage.step}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActive(idx)}
                  className={`group flex min-w-0 w-full flex-col items-start rounded-2xl border p-4 text-left transition-all duration-300 ${
                    isSelected
                      ? "border-[#C4A46B] bg-white/10 shadow-[0_16px_40px_-16px_rgba(0,0,0,0.45)]"
                      : "border-white/10 bg-[#0B1B2A]/45 hover:border-white/30 hover:bg-white/[0.06]"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <motion.span
                      animate={{ scale: isSelected ? 1.08 : 1 }}
                      transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
                      className={`flex h-12 w-12 items-center justify-center rounded-xl transition-colors ${
                        isSelected
                          ? "bg-[#C4A46B] text-[#0B1B2A]"
                          : "bg-[#142B40] text-[#C4A46B] ring-1 ring-white/15"
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </motion.span>
                    <span className="font-[family-name:var(--font-mono)] text-xs font-semibold text-[#C4A46B]">
                      {stage.step}
                    </span>
                  </div>
                  <h3 className="mt-4 font-[family-name:var(--font-display)] text-2xl font-medium text-white">
                    {stage.title}
                  </h3>
                  <p className="mt-1 mb-0 text-xs leading-relaxed text-[#C8D3DC]">
                    {stage.subtitle}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Stage Detail + Mobile Vertical Timeline */}
        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          {/* Mobile Vertical Timeline */}
          <div className="relative space-y-3 border-l-2 border-white/15 pl-5 lg:hidden" role="tablist" aria-label="Mobile learning stages">
            {stages.map((stage, idx) => {
              const Icon = stage.icon;
              const isSelected = idx === active;
              return (
                <button
                  key={stage.step}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActive(idx)}
                  className={`relative w-full rounded-2xl border p-4 text-left transition-all duration-300 ${
                    isSelected
                      ? "border-[#C4A46B]/80 bg-white/10"
                      : "border-white/10 bg-white/[0.03]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute top-6 -left-[27px] h-3 w-3 rounded-full border-2 border-[#142B40] ${
                      isSelected ? "bg-[#C4A46B]" : "bg-white/30"
                    }`}
                  />
                  <div className="flex items-start gap-3.5">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        isSelected ? "bg-[#C4A46B] text-[#0B1B2A]" : "bg-white/10 text-[#C4A46B]"
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <div>
                      <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-wider text-[#C4A46B]">
                        STAGE {stage.step}
                      </span>
                      <h3 className="mt-0.5 font-[family-name:var(--font-display)] text-xl font-medium text-white">
                        {stage.title}
                      </h3>
                      {isSelected && (
                        <p className="mt-1.5 mb-0 text-xs leading-relaxed text-[#E7EDF2]">
                          {stage.description}
                        </p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Desktop Active Stage Narrative */}
          <div className="hidden rounded-3xl border border-white/15 bg-[#0B1B2A]/60 p-8 lg:block">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.step}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.32, ease: EASE_EDITORIAL }}
              >
                <span className="font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">
                  Stage {current.step} &middot; {current.title}
                </span>
                <h3 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-medium text-white">
                  {current.subtitle}
                </h3>
                <p className="mt-4 text-base leading-relaxed text-[#D4DCE3]">
                  {current.description}
                </p>
                <div className="mt-6 flex items-center gap-2">
                  {stages.map((s, i) => (
                    <button
                      key={s.step}
                      type="button"
                      aria-label={`Jump to stage ${s.title}`}
                      onClick={() => setActive(i)}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        i === active ? "w-8 bg-[#C4A46B]" : "w-2 bg-white/25 hover:bg-white/50"
                      }`}
                    />
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="journey-3d-carousel d8-img-zoom-wrap relative overflow-visible rounded-3xl border border-white/15 bg-[#0B1B2A] p-3 shadow-2xl" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false); }}>
            <div className="pointer-events-none absolute -top-3 right-8 z-0 hidden h-16 w-28 rotate-[7deg] overflow-hidden rounded-xl border border-white/30 opacity-75 shadow-xl sm:block">
              <Image src={next.image} alt="" fill sizes="112px" className="object-cover" />
            </div>
            <div className="pointer-events-none absolute top-3 -right-3 z-0 hidden h-16 w-28 rotate-[-7deg] overflow-hidden rounded-xl border border-white/30 opacity-45 shadow-xl sm:block">
              <Image src={previous.image} alt="" fill sizes="112px" className="object-cover" />
            </div>
            <div className="relative z-10 aspect-[4/3] w-full overflow-hidden rounded-2xl" role="group" aria-roledescription="carousel" aria-label="Learning journey imagery. Swipe or use the arrows to change stage.">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.step}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.12}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -55) setActive((index) => (index + 1) % stages.length);
                    if (info.offset.x > 55) setActive((index) => (index - 1 + stages.length) % stages.length);
                  }}
                  className="relative h-full w-full cursor-grab active:cursor-grabbing"
                >
                  <Image
                    src={current.image}
                    alt={current.title === "Discover" ? "D8 Institute campus at golden hour" : `Students learning in a classroom, illustrating the ${current.title.toLowerCase()} stage`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="d8-img-zoom object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B2A]/85 via-[#0B1B2A]/20 to-transparent" />
                </motion.div>
              </AnimatePresence>

              <div className="absolute right-5 bottom-5 left-5 flex items-end justify-between gap-4">
                <div>
                  <span className="font-[family-name:var(--font-mono)] text-[11px] tracking-[0.16em] text-[#C4A46B] uppercase">
                    {current.step} / {current.title}
                  </span>
                  <p className="mt-1 font-[family-name:var(--font-display)] text-xl text-white">
                    {current.subtitle}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => { setPaused(true); setActive((index) => (index - 1 + stages.length) % stages.length); }} aria-label="Previous learning stage" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/35 bg-[#0B1B2A]/65 text-white backdrop-blur transition-colors hover:bg-[#0B1B2A]"><ArrowLeft className="h-4 w-4" /></button>
                  <button type="button" onClick={() => { setPaused(true); setActive((index) => (index + 1) % stages.length); }} aria-label="Next learning stage" className="flex h-10 w-10 items-center justify-center rounded-full border border-white/35 bg-[#0B1B2A]/65 text-white backdrop-blur transition-colors hover:bg-[#0B1B2A]"><ArrowRight className="h-4 w-4" /></button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
