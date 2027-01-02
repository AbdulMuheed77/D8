"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, BookOpen, Briefcase, GraduationCap, Sparkles } from "lucide-react";
import { ScrollReveal } from "@/components/motion/primitives";

const pathways = [
  {
    id: "career-skills",
    title: "I want practical career skills",
    summary: "Build real technical and digital capability you can demonstrate in projects.",
    detail:
      "Start with structured foundations in web development, Python, or UI design—guided step by step with chapter outlines and hands-on practice.",
    href: "/courses",
    cta: "Explore technical tracks",
    icon: Briefcase,
  },
  {
    id: "english-ielts",
    title: "I want stronger English & exam readiness",
    summary: "Improve speaking, academic writing, and quantitative reasoning with confidence.",
    detail:
      "Follow focused language and test-preparation pathways designed to build steady fluency, clarity, and timed assessment readiness.",
    href: "/courses",
    cta: "View language & prep",
    icon: GraduationCap,
  },
  {
    id: "flexible-study",
    title: "I need flexible online or campus learning",
    summary: "Study through the D8 student portal or attend Lahore campus pathways.",
    detail:
      "Access protected lessons, academy announcements, and scheduled exams in a single calm workspace built around your pace.",
    href: "/sign-in",
    cta: "Open student sign in",
    icon: BookOpen,
  },
  {
    id: "verified-credential",
    title: "I want a verifiable academic record",
    summary: "Earn results and certificates that employers and institutions can check online.",
    detail:
      "Every published result and issued academy certificate carries a verification code backed by D8 Institute's official records.",
    href: "/verify",
    cta: "See certificate verification",
    icon: Sparkles,
  },
];

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export function PathwayMatcher() {
  const [openId, setOpenId] = useState<string>(pathways[0].id);

  return (
    <section id="pathways" className="scroll-mt-20 border-b border-[#D8D3C8] bg-white py-20 sm:py-24" aria-labelledby="sounds-like-you-heading">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        <ScrollReveal>
          <div className="max-w-2xl">
            <p className="mb-2 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">
              Tailored Pathways
            </p>
            <h2
              id="sounds-like-you-heading"
              className="m-0 font-[family-name:var(--font-display)] text-3xl font-medium tracking-tight text-[#0B1B2A] sm:text-5xl"
            >
              Which one sounds like you?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#65717D] sm:text-base">
              Start with one clear goal. Add more skills when you are ready.
            </p>
          </div>
        </ScrollReveal>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {pathways.map((item, idx) => {
            const isOpen = openId === item.id;
            const Icon = item.icon;
            const panelId = `pathway-panel-${item.id}`;

            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.5, delay: idx * 0.06, ease: EASE_EDITORIAL }}
                className={`group overflow-hidden rounded-2xl border transition-[transform,box-shadow,border-color,background-color] duration-300 hover:-translate-y-1 hover:shadow-[0_22px_46px_-26px_rgba(11,27,42,0.28)] ${
                  isOpen
                    ? "border-[#142B40] bg-[#F7F5F0] shadow-[0_18px_40px_-20px_rgba(11,27,42,0.18)]"
                    : "border-[#D8D3C8] bg-white hover:border-[#C4A46B]"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpenId(item.id)}
                  className="flex min-h-40 w-full items-start justify-between gap-4 px-6 py-6 text-left"
                >
                  <div className="flex h-full flex-col items-start gap-4">
                    <motion.span
                      animate={{
                        scale: isOpen ? 1.06 : 1,
                        backgroundColor: isOpen ? "#142B40" : "#F7F5F0",
                        color: isOpen ? "#C4A46B" : "#142B40",
                      }}
                      transition={{ duration: 0.25, ease: EASE_EDITORIAL }}
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D8D3C8]"
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </motion.span>
                    <div>
                      <h3 className="m-0 font-[family-name:var(--font-display)] text-xl font-medium text-[#0B1B2A] sm:text-2xl">
                        {item.title}
                      </h3>
                      <p className="mt-1 mb-0 max-w-sm text-xs leading-relaxed text-[#65717D] sm:text-sm">{item.summary}</p>
                    </div>
                  </div>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#D8D3C8] font-[family-name:var(--font-mono)] text-[10px] font-semibold text-[#142B40] transition-colors group-hover:border-[#C4A46B]">0{idx + 1}</span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={panelId}
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.32, ease: EASE_EDITORIAL }}
                      className="overflow-hidden"
                    >
                      <div className="flex h-full flex-col justify-between gap-4 border-t border-[#D8D3C8] px-6 py-5">
                        <p className="m-0 max-w-2xl text-sm leading-relaxed text-[#0B1B2A]">
                          {item.detail}
                        </p>
                        <Link
                          href={item.href}
                          className="d8-btn d8-btn-primary d8-btn-shimmer inline-flex shrink-0 items-center gap-2 rounded-full bg-[#142B40] px-5 py-2.5 text-xs font-semibold text-white no-underline"
                        >
                          {item.cta}
                          <ArrowRight className="d8-btn-arrow h-3.5 w-3.5 text-[#C4A46B]" aria-hidden="true" />
                        </Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
