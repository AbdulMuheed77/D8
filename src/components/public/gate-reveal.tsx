"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

export function GateReveal({ academyName }: { academyName: string }) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  const leftX = useTransform(scrollYProgress, [0, 0.06, 0.4, 1], ["0%", "0%", "-103%", "-103%"]);
  const rightX = useTransform(scrollYProgress, [0, 0.06, 0.4, 1], ["0%", "0%", "103%", "103%"]);
  const leftRotate = useTransform(scrollYProgress, [0, 0.06, 0.4], [0, 0, -4]);
  const rightRotate = useTransform(scrollYProgress, [0, 0.06, 0.4], [0, 0, 4]);
  const contentOpacity = useTransform(scrollYProgress, [0.18, 0.48, 0.72], [0.2, 1, 1]);
  const contentY = useTransform(scrollYProgress, [0.18, 0.5], [28, 0]);

  return (
    <section
      ref={sectionRef}
      className={`d8-gate-section relative ${reduceMotion ? "h-[calc(100svh-72px)]" : "h-[165svh]"} bg-[#10283B] text-white`}
      aria-labelledby="home-final-cta"
    >
      <div className="sticky top-[72px] flex h-[calc(100svh-72px)] min-h-[480px] items-center overflow-hidden">
        <div className="absolute inset-0" aria-hidden="true">
          <div className="absolute inset-0 bg-[linear-gradient(110deg,rgba(9,25,38,.95),rgba(18,43,62,.82)_55%,rgba(9,25,38,.93))]" />
          <div className="absolute inset-0 bg-[url('/d8-campus.jpg')] bg-cover bg-[center_58%] opacity-[.17]" />
          <div className="absolute -right-44 -bottom-72 h-[38rem] w-[38rem] rounded-full border border-[#C4A46B]/25" />
          <div className="absolute -right-28 -bottom-56 h-[30rem] w-[30rem] rounded-full border border-[#C4A46B]/15" />
        </div>

        <motion.div style={{ opacity: reduceMotion ? 1 : contentOpacity, y: reduceMotion ? 0 : contentY }} className="relative z-[1] mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8">
          <div className="max-w-4xl">
            <p className="mb-4 font-[family-name:var(--font-mono)] text-xs tracking-[0.18em] text-[#D0AE70] uppercase">Your next chapter starts here</p>
            <h2 id="home-final-cta" className="m-0 max-w-4xl font-[family-name:var(--font-display)] text-4xl leading-[1.06] font-medium tracking-tight text-white sm:text-6xl lg:text-7xl">
              Ready to take your next step with {academyName}?
            </h2>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#D8E0E5] sm:text-lg">
              Explore published courses or sign in to your student portal to continue learning.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/courses" className="d8-btn d8-btn-shimmer inline-flex min-h-12 items-center gap-2 rounded-full bg-[#D0AE70] px-7 py-3 text-sm font-bold text-[#10283B] no-underline hover:-translate-y-0.5">
                Browse courses <ArrowUpRight className="d8-btn-arrow h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/contact" className="d8-btn inline-flex min-h-12 items-center gap-2 rounded-full border border-white/30 bg-white/[.07] px-7 py-3 text-sm font-semibold text-white no-underline hover:bg-white/[.14]">
                Contact academy <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="mt-14 flex items-center gap-3 font-[family-name:var(--font-mono)] text-[10px] tracking-[.18em] text-white/55 uppercase sm:mt-20">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-[#D0AE70]/40 font-[family-name:var(--font-display)] text-base text-[#D0AE70]">D8</span>
            Learn <span className="text-[#D0AE70]">·</span> Practise <span className="text-[#D0AE70]">·</span> Excel
          </div>
        </motion.div>

        {!reduceMotion && <div className="pointer-events-none absolute inset-0 z-[2] [perspective:1400px]" aria-hidden="true">
          <motion.div style={{ x: leftX, rotateY: leftRotate, transformOrigin: "left center" }} className="absolute inset-y-0 left-0 w-1/2 border-r border-[#D0AE70]/35 bg-[linear-gradient(110deg,#10283B,#1B354A)] shadow-[22px_0_65px_rgba(0,0,0,.2)]">
            <div className="absolute inset-0 flex items-center justify-end overflow-hidden pr-[clamp(0.5rem,2vw,2rem)]">
              <span className="select-none font-[family-name:var(--font-display)] text-[clamp(10rem,29vw,28rem)] leading-[.78] font-medium tracking-[-.08em] text-[#F7F5F0] drop-shadow-[0_12px_36px_rgba(0,0,0,.28)]">D</span>
            </div>
            <div className="absolute inset-y-7 right-5 w-px bg-gradient-to-b from-transparent via-[#D0AE70]/55 to-transparent sm:right-8" />
            <div className="absolute bottom-8 left-5 font-[family-name:var(--font-mono)] text-[10px] tracking-[.2em] text-white/45 uppercase sm:bottom-12 sm:left-8">D8 Institute</div>
          </motion.div>
          <motion.div style={{ x: rightX, rotateY: rightRotate, transformOrigin: "right center" }} className="absolute inset-y-0 right-0 w-1/2 border-l border-[#D0AE70]/35 bg-[linear-gradient(250deg,#10283B,#1B354A)] shadow-[-22px_0_65px_rgba(0,0,0,.2)]">
            <div className="absolute inset-0 flex items-center justify-start overflow-hidden pl-[clamp(0.5rem,2vw,2rem)]">
              <span className="select-none font-[family-name:var(--font-display)] text-[clamp(10rem,29vw,28rem)] leading-[.78] font-medium tracking-[-.08em] text-[#D0AE70] drop-shadow-[0_12px_36px_rgba(0,0,0,.3)]">8</span>
            </div>
            <div className="absolute inset-y-7 left-5 w-px bg-gradient-to-b from-transparent via-[#D0AE70]/55 to-transparent sm:left-8" />
            <div className="absolute right-5 bottom-8 font-[family-name:var(--font-mono)] text-[10px] tracking-[.2em] text-white/45 uppercase sm:right-8 sm:bottom-12">A future in motion</div>
          </motion.div>
        </div>}
      </div>
    </section>
  );
}
