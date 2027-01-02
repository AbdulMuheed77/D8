"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, BookOpen, CheckCircle2, Compass, ShieldCheck } from "lucide-react";
import {
  CountUp,
  ParallaxImage,
  Reveal,
  Stagger,
  StaggerItem,
  TextReveal,
} from "@/components/motion/primitives";
import { AnimatedAccordion, type FaqItem } from "@/components/public/animated-accordion";
import { LearningJourney } from "@/components/public/learning-journey";
import { PathwayMatcher } from "@/components/public/pathway-matcher";
import { TestimonialCarousel, type PublicTestimonial } from "@/components/public/testimonial-carousel";
import { instructors } from "@/lib/teachers";
import type { CatalogueCourse } from "@/app/courses/catalogue-list";
import { courses as sampleCourses } from "@/lib/courses";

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
  const hasLiveCourses = publishedCourses.length > 0;
  const displayItems = useMemo(() => {
    if (hasLiveCourses) {
      return publishedCourses.map((c) => ({
        id: c.id,
        slug: c.slug,
        title: c.title,
        category: c.subject,
        description: c.description || "Structured academy pathway.",
        meta: `${c.duration_label || "Flexible"} · ${c.delivery_mode}`,
        teacher: c.teacher_name || "D8 Faculty",
        image: "/stitch/home/image_4.webp",
        href: `/courses/${c.slug}`,
        isSample: false,
      }));
    }
    return sampleCourses.slice(0, 6).map((c) => ({
      id: c.slug,
      slug: c.slug,
      title: c.title,
      category: c.area,
      description: c.description,
      meta: `${c.length} · ${c.format}`,
      teacher: c.teacher,
      image: c.image,
      href: `/courses/${c.slug}`,
      isSample: true,
    }));
  }, [hasLiveCourses, publishedCourses]);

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
      {/* 1. Split-Screen Editorial Hero */}
      <section className="relative overflow-hidden bg-[#F7F5F0] pt-10 pb-20 sm:pt-16 sm:pb-28" aria-labelledby="hero-title">
        <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-4 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-16">
          <div className="relative z-10">
            <Reveal delay={0.04}>
              <div className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-[#D8D3C8] bg-white px-4 py-1.5 shadow-xs">
                <span className="h-2 w-2 rounded-full bg-[#C4A46B]" aria-hidden="true" />
                <span className="font-[family-name:var(--font-mono)] text-[11px] font-medium tracking-[0.14em] text-[#142B40] uppercase">
                  {academyName} &middot; Est. to Inspire
                </span>
              </div>
            </Reveal>

            <TextReveal
              as="h1"
              text="Education That Moves You Forward."
              delay={0.08}
              className="m-0 font-[family-name:var(--font-display)] text-[clamp(2.65rem,5.4vw,4.5rem)] leading-[1.04] font-medium tracking-[-0.025em] text-[#0B1B2A]"
            />

            <Reveal delay={0.22}>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#65717D] sm:text-lg">
                Discover meaningful learning experiences, build practical skills, and take the next step towards your future.
              </p>
            </Reveal>

            <Reveal delay={0.3}>
              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/courses"
                  className="d8-btn d8-btn-primary d8-btn-shimmer group inline-flex min-h-12 items-center gap-2.5 rounded-full bg-[#142B40] px-7 py-3 text-sm font-semibold text-white no-underline shadow-[0_12px_28px_-10px_rgba(20,43,64,0.5)] hover:bg-[#0B1B2A]"
                >
                  <span>Explore courses</span>
                  <ArrowUpRight
                    className="d8-btn-arrow h-4 w-4 text-[#C4A46B] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                </Link>
                <Link
                  href="/sign-in"
                  className="d8-btn d8-btn-secondary inline-flex min-h-12 items-center gap-2 rounded-full border border-[#D8D3C8] bg-white px-7 py-3 text-sm font-semibold text-[#142B40] no-underline hover:border-[#142B40]"
                >
                  Student sign in
                </Link>
              </div>
            </Reveal>

            <Reveal delay={0.38}>
              <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#D8D3C8] pt-6 text-xs font-medium text-[#65717D]">
                <span className="inline-flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#C4A46B]" aria-hidden="true" />
                  Structured curriculum
                </span>
                <span className="inline-flex items-center gap-2">
                  <Compass className="h-4 w-4 text-[#C4A46B]" aria-hidden="true" />
                  Online &amp; Lahore campus
                </span>
                <span className="inline-flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-[#C4A46B]" aria-hidden="true" />
                  Verifiable credentials
                </span>
              </div>
            </Reveal>
          </div>

          <div className="relative">
            <ParallaxImage className="d8-img-zoom-wrap aspect-[4/3.4] w-full rounded-3xl border border-[#D8D3C8] bg-[#142B40] shadow-[0_28px_60px_-20px_rgba(11,27,42,0.28)]">
              <Image
                src="/stitch/home/classroom-hero-4k.webp"
                alt="Instructor guiding students in a D8 Institute classroom"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="d8-img-zoom object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B2A]/65 via-transparent to-transparent" />
            </ParallaxImage>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="mt-4 grid grid-cols-2 gap-3 sm:absolute sm:right-5 sm:bottom-5 sm:left-5 sm:mt-0"
            >
              <div className="rounded-2xl border border-white/25 bg-[#0B1B2A]/85 p-4 text-white backdrop-blur-md">
                <p className="m-0 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[#C4A46B] uppercase">
                  Learning Model
                </p>
                <p className="mt-1 mb-0 font-[family-name:var(--font-display)] text-lg font-medium">
                  Guided &amp; Practical
                </p>
              </div>
              <div className="rounded-2xl border border-[#D8D3C8] bg-white/95 p-4 text-[#0B1B2A] backdrop-blur-md">
                <p className="m-0 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[#65717D] uppercase">
                  Student Portal
                </p>
                <p className="mt-1 mb-0 font-[family-name:var(--font-display)] text-lg font-medium">
                  Lessons · Exams · Results
                </p>
              </div>
            </motion.div>
          </div>
        </div>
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
      <section className="bg-[#F7F5F0] py-20 sm:py-28" id="courses" aria-labelledby="courses-heading">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <p className="mb-2 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">
                  {hasLiveCourses ? "Published Catalogue" : "Curriculum Preview"}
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

          {!hasLiveCourses && (
            <Reveal delay={0.08}>
              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#D8D3C8] bg-white px-5 py-4 text-sm text-[#65717D]">
                <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#C4A46B]" aria-hidden="true" />
                <p className="m-0">
                  <strong className="text-[#0B1B2A]">Sample curriculum preview:</strong> Published courses from the academy database appear automatically when live. You can explore sample outlines below or visit the live catalogue.
                </p>
              </div>
            </Reveal>
          )}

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
                    <div className="d8-img-zoom-wrap relative h-52 w-full overflow-hidden bg-[#142B40]">
                      <Image
                        src={course.image}
                        alt={course.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="d8-img-zoom object-cover"
                      />
                      <span className="absolute top-3.5 left-3.5 rounded-full bg-[#0B1B2A]/85 px-3 py-1 font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-wider text-[#F7F5F0] uppercase backdrop-blur-xs">
                        {course.category}
                      </span>
                      {course.isSample && (
                        <span className="absolute top-3.5 right-3.5 rounded-full bg-[#C4A46B] px-2.5 py-0.5 text-[10px] font-bold text-[#0B1B2A]">
                          Preview
                        </span>
                      )}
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
                        <span className="text-xs font-medium text-[#65717D]">
                          Instructor: <strong className="text-[#0B1B2A]">{course.teacher}</strong>
                        </span>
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
        </div>
      </section>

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
                <CountUp value={hasLiveCourses ? publishedCourses.length : sampleCourses.length} />
              </p>
              <p className="mt-2 mb-0 text-sm font-semibold text-[#0B1B2A]">
                {hasLiveCourses ? "Published Live Courses" : "Sample Learning Tracks"}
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
                  <div className="d8-img-zoom-wrap relative aspect-[4/4.2] w-full overflow-hidden rounded-xl bg-[#EFECE4]">
                    <Image
                      src={teacher.image}
                      alt={teacher.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="d8-img-zoom object-cover object-top"
                    />
                  </div>
                  <div className="px-2 pt-4 pb-2">
                    <p className="m-0 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.12em] text-[#C4A46B] uppercase">
                      {teacher.subject}
                    </p>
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

      {/* 8. Final Conversion CTA */}
      <section className="bg-[#142B40] py-20 text-white sm:py-24">
        <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-8 px-4 sm:px-8 lg:flex-row lg:items-center">
          <Reveal>
            <div className="max-w-2xl">
              <p className="mb-2 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">
                Begin Your Pathway
              </p>
              <h2 className="m-0 font-[family-name:var(--font-display)] text-3xl font-medium tracking-tight text-white sm:text-5xl">
                Ready to take your next step with {academyName}?
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#C8D3DC] sm:text-base">
                Explore published courses or sign in to your student portal to continue learning.
              </p>
            </div>
          </Reveal>
          <Reveal delay={0.12}>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/courses"
                className="d8-btn d8-btn-shimmer inline-flex min-h-12 items-center gap-2 rounded-full bg-[#C4A46B] px-7 py-3 text-sm font-bold text-[#0B1B2A] no-underline hover:-translate-y-0.5"
              >
                Browse courses <ArrowUpRight className="d8-btn-arrow h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className="d8-btn inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-7 py-3 text-sm font-semibold text-white no-underline hover:bg-white/20"
              >
                Contact academy
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
