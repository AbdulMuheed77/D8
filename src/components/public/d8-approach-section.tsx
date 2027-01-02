"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Compass,
  FileCheck2,
  GraduationCap,
  Layers3,
  MessageCircle,
} from "lucide-react";

const approachSlides = [
  {
    step: "01",
    title: "Discover your learning path",
    description:
      "Explore published courses, compare their outlines and learning modes, then choose a starting point that fits what you want to learn.",
    features: ["Published course outlines", "Online and campus modes", "Clear enrolment steps"],
    image: "/d8-campus.jpg",
    imageAlt: "D8 Institute campus scene supplied for the website",
    imagePosition: "center 57%",
    icon: Compass,
    href: "/courses",
    cta: "Explore courses",
  },
  {
    step: "02",
    title: "Learn with structure",
    description:
      "Follow focused lessons through the student portal, with course chapters and learning resources arranged to make the next step clear.",
    features: ["Chapter-based lessons", "Course learning resources", "Student portal access"],
    image: "/stitch/home/classroom-hero-4k.webp",
    imageAlt: "Illustrative stock photograph of a teacher leading a classroom lesson",
    imagePosition: "center 54%",
    icon: BookOpen,
    href: "/sign-in",
    cta: "Open student sign in",
  },
  {
    step: "03",
    title: "Put learning into practice",
    description:
      "Use available course assessments to check your understanding and see the results recorded with your learning account.",
    features: ["Course assessments", "Timed exam attempts", "Learning records"],
    image: "/stitch/home/classroom-study-4k.webp",
    imageAlt: "Illustrative stock photograph of learners studying together",
    imagePosition: "center 61%",
    icon: Layers3,
    href: "/sign-in",
    cta: "Continue learning",
  },
  {
    step: "04",
    title: "Get help as you progress",
    description:
      "Find current academy information and contact D8 when you need help understanding course options or the next step.",
    features: ["Course information", "Academy announcements", "Contact D8 support"],
    image: "/stitch/home/classroom-collaboration-4k.webp",
    imageAlt: "Illustrative stock photograph of students working in a classroom",
    imagePosition: "center 57%",
    icon: MessageCircle,
    href: "/contact",
    cta: "Contact the academy",
  },
  {
    step: "05",
    title: "Keep your progress in view",
    description:
      "Your student workspace brings course access, learning activity, assessment results, and important account updates together.",
    features: ["Course status", "Assessment results", "Account updates"],
    image: "/stitch/home/classroom-study-4k.webp",
    imageAlt: "Illustrative stock photograph of learners reviewing course material",
    imagePosition: "center 48%",
    icon: FileCheck2,
    href: "/sign-in",
    cta: "View student sign in",
  },
  {
    step: "06",
    title: "Plan your next step",
    description:
      "Use what you have learned and the records available to you as you plan further study. Contact D8 for current course and admission information.",
    features: ["Review learning records", "Explore published courses", "Ask about admissions"],
    image: "/d8-campus.jpg",
    imageAlt: "D8 Institute campus scene supplied for the website",
    imagePosition: "center 68%",
    icon: GraduationCap,
    href: "/contact",
    cta: "Ask about admissions",
  },
] as const;

const EASE = [0.22, 1, 0.36, 1] as const;
const AUTOPLAY_MS = 4800;
const RESUME_AFTER_MS = 7000;

export function D8ApproachSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [manuallyPaused, setManuallyPaused] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const sectionRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);
  const resumeTimer = useRef<number | null>(null);
  const inView = useInView(sectionRef, { amount: 0.2 });
  const reducedMotion = useReducedMotion();
  const slide = approachSlides[activeIndex];

  useEffect(() => {
    const updateVisibility = () => setPageVisible(document.visibilityState === "visible");
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);
    return () => document.removeEventListener("visibilitychange", updateVisibility);
  }, []);

  useEffect(() => {
    if (!inView || manuallyPaused || !pageVisible || reducedMotion) return;
    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % approachSlides.length);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(interval);
  }, [inView, manuallyPaused, pageVisible, reducedMotion]);

  useEffect(() => () => {
    if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
  }, []);

  const selectSlide = useCallback((index: number) => {
    setActiveIndex((index + approachSlides.length) % approachSlides.length);
    setManuallyPaused(true);
    if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => setManuallyPaused(false), RESUME_AFTER_MS);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="approach"
      aria-labelledby="d8-approach-heading"
      className="relative isolate overflow-hidden border-y border-[#D8D3C8] bg-[#F7F5F0] py-16 sm:py-20 lg:py-24"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(#C9BFAE_1px,transparent_1px)] [background-size:24px_24px]" />
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 right-[-10rem] h-[32rem] w-[32rem] rounded-full bg-[#D9E3E5]/55 blur-3xl" />

      <div className="relative mx-auto max-w-[1320px] px-4 sm:px-8">
        <div className="d8-approach-grid">
          <div className="d8-approach-copy">
            <p className="mb-3 font-[family-name:var(--font-mono)] text-xs tracking-[0.17em] text-[#C4A46B] uppercase">
              The D8 approach
            </p>
            <h2
              id="d8-approach-heading"
              className="m-0 max-w-[640px] font-[family-name:var(--font-display)] text-4xl leading-[1.06] font-medium tracking-tight text-[#0B1B2A] sm:text-5xl lg:text-[3.65rem]"
            >
              How we turn learning into real-world skills
            </h2>
            <p className="mt-5 mb-0 max-w-[600px] text-base leading-relaxed text-[#65717D] sm:text-lg">
              At D8 Institute, learning goes beyond theory. Structured lessons, course assessments, and clear progress help students build understanding one step at a time.
            </p>

            <div className="mt-8 min-h-[285px] sm:min-h-[265px]" aria-live="off">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={slide.step}
                  id="d8-approach-active-slide"
                  initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reducedMotion ? undefined : { opacity: 0, y: -12 }}
                  transition={{ duration: reducedMotion ? 0 : 0.52, ease: EASE }}
                  className="max-w-[600px]"
                >
                  <div className="mb-3 flex items-center gap-3">
                    <span className="font-[family-name:var(--font-mono)] text-xs tracking-[0.14em] text-[#B99A60]">STEP {slide.step} / 06</span>
                    <span className="h-px w-12 bg-[#C4A46B]/70" aria-hidden="true" />
                  </div>
                  <h3 className="m-0 font-[family-name:var(--font-display)] text-2xl leading-tight font-medium text-[#142B40] sm:text-3xl">
                    {slide.title}
                  </h3>
                  <p className="mt-3 mb-0 text-sm leading-relaxed text-[#65717D] sm:text-base">
                    {slide.description}
                  </p>
                  <ul className="mt-5 grid gap-x-5 gap-y-2 sm:grid-cols-2" aria-label="What this step includes">
                    {slide.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-xs font-medium text-[#304353] sm:text-sm">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#B99A60]" aria-hidden="true" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Link href={slide.href} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#142B40] no-underline transition-colors hover:text-[#9B773A]">
                    {slide.cta} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="d8-approach-showcase">
            <div className="d8-approach-image-backdrop" aria-hidden="true" />
            <div
              className="d8-approach-photo-frame"
              onTouchStart={(event) => { touchStartX.current = event.touches[0]?.clientX ?? null; }}
              onTouchEnd={(event) => {
                const startX = touchStartX.current;
                const endX = event.changedTouches[0]?.clientX;
                touchStartX.current = null;
                if (startX === null || endX === undefined || Math.abs(endX - startX) < 48) return;
                selectSlide(activeIndex + (endX < startX ? 1 : -1));
              }}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={slide.step}
                  initial={reducedMotion ? false : { opacity: 0, scale: 1.055, clipPath: "inset(0 0 0 7%)" }}
                  animate={{ opacity: 1, scale: 1, clipPath: "inset(0 0 0 0%)" }}
                  exit={reducedMotion ? undefined : { opacity: 0, scale: 0.97 }}
                  transition={{ duration: reducedMotion ? 0 : 0.52, ease: EASE }}
                  className="absolute inset-0"
                >
                  <Image
                    src={slide.image}
                    alt={slide.imageAlt}
                    fill
                    priority={activeIndex === 0}
                    sizes="(max-width: 900px) 92vw, 54vw"
                    style={{ objectFit: "cover", objectPosition: slide.imagePosition }}
                    className="d8-approach-photo"
                  />
                </motion.div>
              </AnimatePresence>
              <div className="d8-approach-photo-shade" aria-hidden="true" />
              <div className="d8-approach-photo-mark" aria-hidden="true">
                <span className="d8-approach-mark-icon"><slide.icon className="h-5 w-5" /></span>
                <span><small>D8 LEARNING JOURNEY</small><strong>{slide.step} · {slide.title}</strong></span>
              </div>
              <div className="d8-approach-photo-seal" aria-hidden="true">
                <span>D8</span><small>LEARN<br />PRACTISE<br />EXCEL</small>
              </div>
            </div>
            <div className="d8-approach-image-caption" aria-hidden="true">
              <span>STRUCTURE <i /> PRACTICE <i /> PROGRESS</span>
              <span>{slide.step} — 06</span>
            </div>
          </div>

          <div className="d8-approach-controls">
            <div className="d8-approach-controls-row">
              <span className="d8-approach-count" aria-hidden="true"><strong>{slide.step}</strong><span>/ 06</span></span>
              <div className="d8-approach-indicators" role="group" aria-label="Choose an approach step">
                {approachSlides.map((item, index) => (
                  <button
                    key={item.step}
                    type="button"
                    aria-label={`Show step ${item.step}: ${item.title}`}
                    aria-current={activeIndex === index ? "step" : undefined}
                    aria-controls="d8-approach-active-slide"
                    onClick={() => selectSlide(index)}
                    className={`d8-approach-indicator ${activeIndex === index ? "is-active" : ""}`}
                  ><span /></button>
                ))}
              </div>
              <div className="d8-approach-arrows">
                <button type="button" aria-label="Previous approach step" onClick={() => selectSlide(activeIndex - 1)}><ArrowLeft className="h-4 w-4" /></button>
                <button type="button" aria-label="Next approach step" onClick={() => selectSlide(activeIndex + 1)}><ArrowRight className="h-4 w-4" /></button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
