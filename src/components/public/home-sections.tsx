"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowRight, ArrowUpRight, CheckCircle2, Compass, ShieldCheck } from "lucide-react";
import {
  CountUp,
  Reveal,
  Stagger,
  StaggerItem,
  TextReveal,
} from "@/components/motion/primitives";
import { AnimatedAccordion, type FaqItem } from "@/components/public/animated-accordion";
import { LearningJourney } from "@/components/public/learning-journey";
import { PathwayMatcher } from "@/components/public/pathway-matcher";
import { TestimonialCarousel, type PublicTestimonial } from "@/components/public/testimonial-carousel";
import { GateReveal } from "@/components/public/gate-reveal";
import { D8ApproachSection } from "@/components/public/d8-approach-section";
import { instructors } from "@/lib/teachers";
import type { CatalogueCourse } from "@/app/courses/catalogue-list";

const homeFaqs: FaqItem[] = [
  {
    question: "How do I enrol in a course at D8 Institute?",
    answer:
      "Browse the published course catalogue, open the course that fits your goals, and sign in to your student account to submit an enrolment request. Once verified by the academy, your lessons unlock in the student portal.",
  },
  {
    question: "Are classes available online as well as on campus?",
    answer:
      "Yes. Depending on the course, D8 Institute offers online, Lahore campus, or hybrid pathways. Each course card and detail page clearly displays its delivery mode.",
  },
  {
    question: "How are certificates verified?",
    answer:
      "Every issued academy certificate carries a unique verification code that can be checked anytime on our public Certificate Verification page.",
  },
  {
    question: "How does device and session security work for students?",
    answer:
      "Student accounts use verified sign-in with single-session protection and device registration so your learning progress and assessments remain secure.",
  },
];

export function HomeSections({
  academyName,
  publishedCourses,
  approvedTestimonials = [],
}: {
  academyName: string;
  publishedCourses: CatalogueCourse[];
  approvedTestimonials?: PublicTestimonial[];
}) {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroParallaxY = useTransform(heroScrollProgress, [0, 1], [0, 64]);
  const heroPointerXSource = useMotionValue(0);
  const heroPointerX = useSpring(heroPointerXSource, { stiffness: 60, damping: 24, mass: 0.35 });
  const displayItems = useMemo(
    () => publishedCourses.map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        category: c.subject,
        description: c.description,
        meta: [c.duration_label, c.delivery_mode].filter(Boolean).join(" · "),
        teacher: c.teacher_name,
        href: `/courses/${c.slug}`,
      })),
    [publishedCourses],
  );

  const categories = useMemo(
    () => ["All", ...new Set(displayItems.map((item) => item.category))],
    [displayItems],
  );
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredItems = useMemo(
    () =>
      selectedCategory === "All"
        ? displayItems
        : displayItems.filter((item) => item.category === selectedCategory),
    [displayItems, selectedCategory],
  );

  return (
    <>
      {/* 1. Cinematic D8 Campus Hero */}
      <section
        ref={heroRef}
        onMouseMove={(event) => {
          const bounds = event.currentTarget.getBoundingClientRect();
          heroPointerXSource.set(((event.clientX - bounds.left) / bounds.width - 0.5) * -10);
        }}
        onMouseLeave={() => heroPointerXSource.set(0)}
        className="d8-campus-hero relative isolate flex min-h-[calc(100svh-72px)] items-center overflow-hidden bg-[#0B1B2A] text-white"
        aria-labelledby="hero-title"
      >
        <motion.div className="d8-campus-parallax absolute -inset-y-[9%] inset-x-0 -z-20" style={{ y: heroParallaxY, x: heroPointerX }}>
          <motion.div initial={{ scale: 1.055, opacity: 0.55 }} animate={{ scale: [1.055, 1.09], opacity: 1 }} transition={{ scale: { duration: 24, delay: 1.2, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }, opacity: { duration: 1.35, delay: 0.05, ease: [0.22, 1, 0.36, 1] } }} className="d8-campus-image-scale relative h-full w-full">
            <Image src="/d8-campus.jpg" alt="D8 Institute campus at golden hour, with students arriving at the entrance" fill priority sizes="100vw" className="object-cover object-[64%_50%] sm:object-center" />
          </motion.div>
        </motion.div>
        <div className="d8-campus-overlay pointer-events-none absolute inset-0 -z-10" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-28 bg-gradient-to-b from-transparent to-[#0B1B2A]/55" />

        <div className="mx-auto w-full max-w-[1320px] px-5 py-20 sm:px-8 sm:py-24 lg:py-28">
          <div className="max-w-[760px]">
            <Reveal delay={0.12}>
              <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-[#0B1B2A]/40 px-4 py-2 text-white/90 shadow-lg backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-[#D8B968] shadow-[0_0_0_4px_rgba(216,185,104,0.18)]" aria-hidden="true" />
                <span className="font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-[0.15em] uppercase">{academyName} <span className="mx-1 text-[#D8B968]">/</span> Lahore &amp; Online</span>
              </div>
            </Reveal>

            <TextReveal as="h1" id="hero-title" text="Education That Moves You Forward." delay={0.18} className="m-0 max-w-[760px] font-[family-name:var(--font-display)] text-[clamp(3.25rem,8.2vw,7.4rem)] leading-[0.93] font-medium tracking-[-0.045em] text-white [text-shadow:0_3px_28px_rgba(0,0,0,0.25)]" />

            <Reveal delay={0.5}>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-white/82 sm:mt-7 sm:text-lg">
                Discover meaningful learning experiences, build practical skills, and take the next step towards your future.
              </p>
            </Reveal>

            <Reveal delay={0.62}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/courses" className="d8-btn d8-btn-primary d8-btn-shimmer group inline-flex min-h-12 items-center gap-3 rounded-full border border-[#E0C77C] bg-[#D8B968] px-6 py-3 text-sm font-bold text-[#0B1B2A] no-underline shadow-[0_14px_34px_-12px_rgba(0,0,0,0.55)] hover:bg-[#E5CC81]">
                  Explore courses <ArrowUpRight className="d8-btn-arrow h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                </Link>
                <Link href="/sign-in" className="d8-btn d8-btn-secondary inline-flex min-h-12 items-center gap-2 rounded-full border border-white/40 bg-[#0B1B2A]/30 px-6 py-3 text-sm font-semibold text-white no-underline backdrop-blur-md hover:border-white/70 hover:bg-[#0B1B2A]/50">
                  Student sign in
                </Link>
              </div>
            </Reveal>

            <Reveal delay={0.78}>
              <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs font-medium text-white/85 sm:mt-12">
                <span className="inline-flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-[#D8B968]" aria-hidden="true" />Structured curriculum</span>
                <span className="inline-flex items-center gap-2"><Compass className="h-4 w-4 text-[#D8B968]" aria-hidden="true" />Online &amp; Lahore campus</span>
                <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#D8B968]" aria-hidden="true" />Verifiable credentials</span>
              </div>
            </Reveal>
          </div>
        </div>

        <motion.a href="#pathways" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 1 }} className="absolute right-5 bottom-6 hidden items-center gap-3 font-[family-name:var(--font-mono)] text-[9px] tracking-[0.15em] text-white/70 no-underline uppercase lg:flex">
          Scroll to explore <span className="h-px w-10 bg-[#D8B968]" aria-hidden="true" />
        </motion.a>
      </section>
      {/* 2. Pillars Strip */}
      <section className="border-y border-[#D8D3C8] bg-white py-5" aria-label="Institute pillars">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-4 text-xs font-semibold tracking-[0.12em] text-[#142B40] uppercase sm:px-8">
          <span>01 · Practical Foundations</span>
          <span className="hidden h-1 w-1 rounded-full bg-[#C4A46B] sm:inline-block" aria-hidden="true" />
          <span>02 · Dedicated Faculty</span>
          <span className="hidden h-1 w-1 rounded-full bg-[#C4A46B] sm:inline-block" aria-hidden="true" />
          <span>03 · Timed Assessments</span>
          <span className="hidden h-1 w-1 rounded-full bg-[#C4A46B] sm:inline-block" aria-hidden="true" />
          <span>04 · Verified Certificates</span>
        </div>
      </section>

      {/* 2.5 Tiskon-Inspired Interactive Pathway Matcher ("Which one sounds like you?") */}
      <PathwayMatcher />

      {/* 3. Course Discovery & Categories */}
      <section className="bg-[#F7F5F0] py-14 sm:py-20" id="courses" aria-labelledby="courses-heading">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <p className="mb-2 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">
                  Published Catalogue
                </p>
                <h2
                  id="courses-heading"
                  className="m-0 font-[family-name:var(--font-display)] text-3xl font-medium tracking-tight text-[#0B1B2A] sm:text-5xl"
                >
                  Courses built for real capability.
                </h2>
              </div>
              <Link
                href="/courses"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-[#142B40] no-underline transition-colors hover:text-[#C4A46B]"
              >
                <span>View full catalogue</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-8 flex flex-wrap items-center gap-2" role="group" aria-label="Filter courses by category">
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(cat)}
                  className={`d8-btn rounded-full px-4 py-2 text-xs font-semibold ${
                    active
                      ? "bg-[#142B40] text-white shadow-xs"
                      : "border border-[#D8D3C8] bg-white text-[#65717D] hover:border-[#142B40] hover:text-[#0B1B2A]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <motion.div layout className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {filteredItems.map((course, idx) => (
                <motion.div
                  layout
                  key={course.id}
                  initial={{ opacity: 0, y: 16, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.2), ease: [0.22, 1, 0.36, 1] }}
                >
                  <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#D8D3C8] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#C4A46B] hover:shadow-[0_20px_44px_-18px_rgba(11,27,42,0.16)]">
                    <div className="relative flex h-52 w-full items-end overflow-hidden bg-[#142B40] p-5">
                      <span className="pointer-events-none absolute -right-5 -bottom-16 font-[family-name:var(--font-display)] text-[180px] leading-none text-white/[0.045]" aria-hidden="true">D8</span>
                      <span className="absolute top-3.5 left-3.5 rounded-full bg-[#0B1B2A]/85 px-3 py-1 font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-wider text-[#F7F5F0] uppercase backdrop-blur-xs">
                        {course.category}
                      </span>
                      <span className="relative max-w-[85%] font-[family-name:var(--font-display)] text-3xl leading-tight text-white">{course.title}</span>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <p className="m-0 font-[family-name:var(--font-mono)] text-[11px] text-[#65717D]">
                        {course.meta}
                      </p>
                      <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-medium text-[#0B1B2A]">
                        {course.title}
                      </h3>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-[#65717D]">
                        {course.description}
                      </p>
                      <div className="mt-5 flex items-center justify-between border-t border-[#EFECE4] pt-4">
                        {course.teacher && <span className="text-xs font-medium text-[#65717D]">Instructor: <strong className="text-[#0B1B2A]">{course.teacher}</strong></span>}
                        <Link
                          href={course.href}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#142B40] no-underline transition-colors group-hover:text-[#C4A46B]"
                        >
                          Explore <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </article>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
          {!filteredItems.length && (
            <div className="mt-6 rounded-3xl border border-[#D8D3C8] bg-white px-6 py-8 text-center sm:py-9">
              <h3 className="m-0 font-[family-name:var(--font-display)] text-2xl font-medium text-[#0B1B2A]">Published courses are coming soon.</h3>
              <p className="mx-auto mt-2 mb-0 max-w-lg text-sm text-[#65717D]">D8 will list course outlines here once they are published. Contact the academy for current admission information.</p>
              <Link href="/contact" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#142B40] no-underline">Ask the academy <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            </div>
          )}
        </div>
      </section>

      {/* The D8 Approach — synchronized, accessible six-step feature */}
      <D8ApproachSection />

      {/* 4. Interactive Learning Journey */}
      <LearningJourney />

      {/* 5. Verified Academy Metrics (Genuine Project Data Only) */}
      <section className="border-b border-[#D8D3C8] bg-white py-16 sm:py-20" aria-label="Academy highlights">
        <div className="mx-auto grid max-w-[1320px] gap-8 px-4 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          <Reveal delay={0.0}>
            <div className="rounded-2xl border border-[#EFECE4] bg-[#F7F5F0] p-6">
              <p className="m-0 font-[family-name:var(--font-display)] text-4xl font-medium text-[#142B40]">
                <CountUp value={4} />
              </p>
              <p className="mt-2 mb-0 text-sm font-semibold text-[#0B1B2A]">Structured Learning Stages</p>
              <p className="mt-1 mb-0 text-xs text-[#65717D]">Discover, Learn, Practice, Achieve</p>
            </div>
          </Reveal>
          <Reveal delay={0.08}>
            <div className="rounded-2xl border border-[#EFECE4] bg-[#F7F5F0] p-6">
              <p className="m-0 font-[family-name:var(--font-display)] text-4xl font-medium text-[#142B40]">
                <CountUp value={instructors.length} />
              </p>
              <p className="mt-2 mb-0 text-sm font-semibold text-[#0B1B2A]">Core Subject Mentors</p>
              <p className="mt-1 mb-0 text-xs text-[#65717D]">Web, Python, English, Design &amp; Quant</p>
            </div>
          </Reveal>
          <Reveal delay={0.16}>
            <div className="rounded-2xl border border-[#EFECE4] bg-[#F7F5F0] p-6">
              <p className="m-0 font-[family-name:var(--font-display)] text-4xl font-medium text-[#142B40]">
                <CountUp value={publishedCourses.length} />
              </p>
              <p className="mt-2 mb-0 text-sm font-semibold text-[#0B1B2A]">
                &quot;Published Courses&quot;
              </p>
              <p className="mt-1 mb-0 text-xs text-[#65717D]">Aligned with clear chapter outcomes</p>
            </div>
          </Reveal>
          <Reveal delay={0.24}>
            <div className="rounded-2xl border border-[#EFECE4] bg-[#F7F5F0] p-6">
              <p className="m-0 font-[family-name:var(--font-display)] text-4xl font-medium text-[#142B40]">
                <CountUp value={2} />
              </p>
              <p className="mt-2 mb-0 text-sm font-semibold text-[#0B1B2A]">Flexible Delivery Modes</p>
              <p className="mt-1 mb-0 text-xs text-[#65717D]">Online portal &amp; Lahore campus</p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. Instructor Showcase */}
      <section className="bg-[#F7F5F0] py-20 sm:py-28" aria-labelledby="teachers-heading">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <p className="mb-2 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">
                  Faculty &amp; Mentors
                </p>
                <h2
                  id="teachers-heading"
                  className="m-0 font-[family-name:var(--font-display)] text-3xl font-medium tracking-tight text-[#0B1B2A] sm:text-5xl"
                >
                  Guided by dedicated educators.
                </h2>
              </div>
              <Link
                href="/teachers"
                className="group inline-flex items-center gap-2 text-sm font-semibold text-[#142B40] no-underline hover:text-[#C4A46B]"
              >
                <span>Meet all teachers</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <Stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {instructors.map((teacher) => (
              <StaggerItem key={teacher.slug}>
                <Link
                  href={`/teachers/${teacher.slug}`}
                  className="group block h-full overflow-hidden rounded-2xl border border-[#D8D3C8] bg-white p-3 no-underline transition-all duration-300 hover:-translate-y-1 hover:border-[#C4A46B] hover:shadow-[0_18px_40px_-18px_rgba(11,27,42,0.16)]"
                >
                  <div className="relative flex aspect-[4/4.2] w-full items-end overflow-hidden rounded-xl bg-[#142B40] p-5">
                    <span className="pointer-events-none absolute -right-2 -bottom-12 font-[family-name:var(--font-display)] text-[150px] leading-none text-white/[0.055]" aria-hidden="true">D8</span>
                    <span className="relative font-[family-name:var(--font-display)] text-5xl text-white">{teacher.name.split(" ").map((part) => part[0]).join("")}</span>
                    <span className="absolute top-4 right-4 rounded-full border border-white/20 px-3 py-1 font-[family-name:var(--font-mono)] text-[9px] tracking-[0.12em] text-[#E8DCC4] uppercase">Faculty</span>
                  </div>
                  <div className="px-2 pt-4 pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="m-0 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.12em] text-[#C4A46B] uppercase">
                        {teacher.subject}
                      </p>
                      <ArrowUpRight
                        className="h-3.5 w-3.5 text-[#142B40] opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="mt-1 mb-1 font-[family-name:var(--font-display)] text-xl font-medium text-[#0B1B2A]">
                      {teacher.name}
                    </h3>
                    <p className="m-0 text-xs leading-relaxed text-[#65717D]">{teacher.focus}</p>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* 6.5 Student Testimonials ("What students say.") */}
      <TestimonialCarousel testimonials={approvedTestimonials} />

      {/* 7. FAQ Section */}
      <section className="bg-white py-20 sm:py-24" aria-labelledby="home-faq-heading">
        <div className="mx-auto grid max-w-[1320px] gap-12 px-4 sm:px-8 lg:grid-cols-[0.85fr_1.15fr]">
          <Reveal>
            <div>
              <p className="mb-2 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">
                Questions &amp; Clarity
              </p>
              <h2
                id="home-faq-heading"
                className="m-0 font-[family-name:var(--font-display)] text-3xl font-medium tracking-tight text-[#0B1B2A] sm:text-4xl"
              >
                Frequently asked questions.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#65717D] sm:text-base">
                Clear answers on enrolment, online and campus study, certificate verification, and student access.
              </p>
              <Link
                href="/faqs"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#142B40] no-underline hover:text-[#C4A46B]"
              >
                Read all FAQs <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <AnimatedAccordion items={homeFaqs} />
          </Reveal>
        </div>
      </section>

      {/* Architectural gate reveal into the final call to action. */}
      <GateReveal academyName={academyName} />
    </>
  );
}
