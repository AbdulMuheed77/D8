"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { BookOpen, Compass, Award, Layers } from "lucide-react";

const stages = [
  {
    step: "01",
    title: "Discover",
    subtitle: "Choose a structured learning path",
    description:
      "Browse published academy tracks with clear chapter outlines, delivery modes, and instructor guidance before requesting enrolment.",
    image: "/stitch/home/classroom-hero-4k.webp",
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
    image: "/stitch/home/image_1.webp",
    icon: Award,
  },
];

export function LearningJourney() {
  const [active, setActive] = useState(0);
  const current = stages[active];

  return (
    <section className="bg-[#142B40] py-20 text-white sm:py-28" id="journey" aria-labelledby="journey-heading">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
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

        <div className="grid gap-8 lg:grid-cols-[1fr_1.05fr] lg:items-center">
          <div className="space-y-3" role="tablist" aria-label="Learning stages">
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
                  className={`group relative w-full rounded-2xl border p-5 text-left transition-all duration-300 ${
                    isSelected
                      ? "border-[#C4A46B]/70 bg-white/10 shadow-[0_16px_40px_-16px_rgba(0,0,0,0.4)]"
                      : "border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.06]"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                        isSelected ? "bg-[#C4A46B] text-[#0B1B2A]" : "bg-white/10 text-[#C4A46B]"
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-[family-name:var(--font-mono)] text-xs tracking-wider text-[#C4A46B]">
                          STAGE {stage.step}
                        </span>
                        {isSelected && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#C4A46B]" aria-hidden="true" />
                        )}
                      </div>
                      <h3 className="mt-1 font-[family-name:var(--font-display)] text-2xl font-medium text-white">
                        {stage.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#C8D3DC]">{stage.subtitle}</p>
                      {isSelected && (
                        <motion.p
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.28 }}
                          className="mt-2.5 text-sm leading-relaxed text-[#E7EDF2]"
                        >
                          {stage.description}
                        </motion.p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="d8-img-zoom-wrap relative overflow-hidden rounded-3xl border border-white/15 bg-[#0B1B2A] p-3 shadow-2xl">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl">
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.step}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="relative h-full w-full"
                >
                  <Image
                    src={current.image}
                    alt={`${current.title} — ${current.subtitle}`}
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
                <div className="flex gap-1.5" aria-hidden="true">
                  {stages.map((s, i) => (
                    <span
                      key={s.step}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        i === active ? "w-6 bg-[#C4A46B]" : "w-1.5 bg-white/30"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
