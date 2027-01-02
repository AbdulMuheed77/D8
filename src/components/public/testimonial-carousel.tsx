"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, MessageSquareQuote, Star } from "lucide-react";
import { ScrollReveal } from "@/components/motion/primitives";

export type PublicTestimonial = {
  id: string;
  topic: string;
  rating: number;
  message: string;
  createdAt: string;
};

function formatTopic(topic: string): string {
  return topic.replaceAll("_", " ");
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-PK", { timeZone: "Asia/Karachi", dateStyle: "medium" }).format(new Date(iso));
  } catch {
    return "";
  }
}

export function TestimonialCarousel({ testimonials }: { testimonials: PublicTestimonial[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = testimonials.length;
  const activeIndex = count ? active % count : 0;

  useEffect(() => {
    if (paused || count < 2) return;
    const timer = window.setInterval(() => setActive((index) => (index + 1) % count), 6500);
    return () => window.clearInterval(timer);
  }, [count, paused]);

  const move = (direction: -1 | 1) => {
    setPaused(true);
    setActive((index) => (index + direction + count) % count);
  };

  return (
    <section className="border-b border-[#D8D3C8] bg-[#F7F5F0] py-20 sm:py-28" aria-labelledby="testimonials-heading">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        <ScrollReveal>
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <p className="mb-2 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">Student voices</p>
              <h2 id="testimonials-heading" className="m-0 font-[family-name:var(--font-display)] text-3xl font-medium tracking-tight text-[#0B1B2A] sm:text-5xl">What students say.</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#65717D] sm:text-base">Feedback shared by D8 Institute learners who chose to publish it.</p>
            </div>
            {count > 1 && (
              <div className="flex items-center gap-2">
                <span className="mr-2 font-[family-name:var(--font-mono)] text-xs text-[#65717D]" aria-live="polite">{String(activeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}</span>
                <button type="button" onClick={() => move(-1)} aria-label="Previous testimonial" className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D8D3C8] bg-white text-[#142B40] transition-colors hover:border-[#142B40] hover:bg-[#142B40] hover:text-white"><ArrowLeft className="h-4 w-4" /></button>
                <button type="button" onClick={() => move(1)} aria-label="Next testimonial" className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D8D3C8] bg-white text-[#142B40] transition-colors hover:border-[#142B40] hover:bg-[#142B40] hover:text-white"><ArrowRight className="h-4 w-4" /></button>
              </div>
            )}
          </div>
        </ScrollReveal>

        {count ? (
          <div className="mt-10" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false); }} aria-roledescription="carousel" aria-label="Approved student testimonials">
            <div className="grid gap-4 md:grid-cols-[1.35fr_0.65fr]">
              <div className="relative min-h-[300px] overflow-hidden rounded-3xl border border-[#D8D3C8] bg-white p-7 shadow-[0_18px_46px_-28px_rgba(11,27,42,0.28)] sm:min-h-[330px] sm:p-10">
                <AnimatePresence mode="wait">
                  <motion.article
                    key={testimonials[activeIndex].id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.32 }}
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.12}
                    onDragEnd={(_, info) => {
                      if (info.offset.x < -55) move(1);
                      if (info.offset.x > 55) move(-1);
                    }}
                    className="flex h-full cursor-grab flex-col justify-between active:cursor-grabbing"
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`Testimonial ${activeIndex + 1} of ${count}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-4">
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#142B40] text-[#C4A46B]"><MessageSquareQuote className="h-5 w-5" aria-hidden="true" /></span>
                        <span className="rounded-full border border-[#D8D3C8] bg-[#F7F5F0] px-3 py-1.5 font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-wider text-[#142B40] uppercase">{formatTopic(testimonials[activeIndex].topic)}</span>
                      </div>
                      <blockquote className="mt-7 mb-0 max-w-4xl font-[family-name:var(--font-display)] text-2xl leading-[1.35] font-normal text-[#0B1B2A] sm:text-3xl">“{testimonials[activeIndex].message}”</blockquote>
                    </div>
                    <div className="mt-8 flex items-end justify-between gap-4 border-t border-[#EFECE4] pt-4">
                      <div><span className="font-semibold text-[#0B1B2A]">Verified D8 Student</span><time dateTime={testimonials[activeIndex].createdAt} className="mt-1 block font-[family-name:var(--font-mono)] text-[11px] text-[#65717D]">{formatDate(testimonials[activeIndex].createdAt)}</time></div>
                      <div className="flex gap-0.5" aria-label={`Rated ${testimonials[activeIndex].rating} out of 5`}>{Array.from({ length: 5 }).map((_, i) => <Star key={i} className={`h-4 w-4 ${i < testimonials[activeIndex].rating ? "fill-[#C4A46B] text-[#C4A46B]" : "text-[#D8D3C8]"}`} aria-hidden="true" />)}</div>
                    </div>
                  </motion.article>
                </AnimatePresence>
              </div>
              <div className="flex flex-col justify-between rounded-3xl bg-[#142B40] p-7 text-white sm:p-8">
                <div><p className="m-0 font-[family-name:var(--font-mono)] text-xs tracking-[0.15em] text-[#C4A46B] uppercase">Learner perspective</p><p className="mt-5 mb-0 font-[family-name:var(--font-display)] text-2xl leading-snug sm:text-3xl">A clearer path. A little more confidence at every step.</p></div>
                <div className="mt-8 flex items-center gap-2" aria-label="Choose a testimonial">{testimonials.map((item, i) => <button key={item.id} type="button" onClick={() => { setPaused(true); setActive(i); }} aria-label={`Show testimonial ${i + 1}`} aria-current={activeIndex === i ? "true" : undefined} className={`h-2 rounded-full transition-all ${activeIndex === i ? "w-8 bg-[#C4A46B]" : "w-2 bg-white/35 hover:bg-white/70"}`} />)}</div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border border-dashed border-[#D8D3C8] bg-white px-6 py-12 text-center"><p className="m-0 font-[family-name:var(--font-display)] text-xl text-[#142B40]">Student stories will appear here.</p><p className="mt-2 mb-0 text-sm text-[#65717D]">Approved feedback is shared with permission from D8 learners.</p></div>
        )}
      </div>
    </section>
  );
}
