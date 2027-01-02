"use client";

import { MessageSquareQuote, Star } from "lucide-react";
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
    return new Intl.DateTimeFormat("en-PK", {
      timeZone: "Asia/Karachi",
      dateStyle: "medium",
    }).format(new Date(iso));
  } catch {
    return "";
  }
}

function FeedbackCard({ item }: { item: PublicTestimonial }) {
  return (
    <article className="group flex w-[300px] shrink-0 flex-col justify-between rounded-2xl border border-[#D8D3C8] bg-white p-6 shadow-[0_14px_34px_-18px_rgba(11,27,42,0.14)] transition-all duration-300 hover:-translate-y-1 hover:border-[#C4A46B] hover:shadow-[0_22px_44px_-18px_rgba(11,27,42,0.2)] sm:w-[370px] lg:w-[400px]">
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#142B40] text-[#C4A46B]">
              <MessageSquareQuote className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="rounded-full border border-[#D8D3C8] bg-[#F7F5F0] px-3 py-1 font-[family-name:var(--font-mono)] text-[10px] font-medium tracking-wider text-[#142B40] uppercase">
              {formatTopic(item.topic)}
            </span>
          </div>
          <div className="flex items-center gap-0.5" aria-label={`Rated ${item.rating} out of 5`}>
            {Array.from({ length: 5 }).map((_, starIdx) => (
              <Star
                key={starIdx}
                className={`h-3.5 w-3.5 ${
                  starIdx < item.rating
                    ? "fill-[#C4A46B] text-[#C4A46B]"
                    : "text-[#D8D3C8]"
                }`}
                aria-hidden="true"
              />
            ))}
          </div>
        </div>

        <blockquote className="mt-5 mb-0 line-clamp-5 font-[family-name:var(--font-display)] text-lg leading-relaxed font-normal text-[#0B1B2A] sm:text-xl">
          &ldquo;{item.message}&rdquo;
        </blockquote>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-[#EFECE4] pt-4 text-xs">
        <span className="font-semibold text-[#0B1B2A]">Verified D8 Student</span>
        <time
          dateTime={item.createdAt}
          className="font-[family-name:var(--font-mono)] text-[11px] text-[#65717D]"
        >
          {formatDate(item.createdAt)}
        </time>
      </div>
    </article>
  );
}

const previewSamples: PublicTestimonial[] = [
  {
    id: "sample-1",
    topic: "courses",
    rating: 5,
    message:
      "The structured chapter outlines and guided practice sessions made complex full-stack concepts easy to follow and apply.",
    createdAt: "2026-12-18T10:00:00.000Z",
  },
  {
    id: "sample-2",
    topic: "academy_support",
    rating: 5,
    message:
      "Instructors take the time to review your work and give clear, practical feedback. Every lesson feels purposeful.",
    createdAt: "2026-12-22T14:30:00.000Z",
  },
  {
    id: "sample-3",
    topic: "student_portal",
    rating: 5,
    message:
      "Having lessons, announcements, and timed assessments in one calm portal kept my study routine consistent.",
    createdAt: "2026-12-27T09:15:00.000Z",
  },
  {
    id: "sample-4",
    topic: "exams",
    rating: 4,
    message:
      "The practice assessments and clear result breakdowns helped me identify weak areas before my final evaluation.",
    createdAt: "2026-12-29T16:45:00.000Z",
  },
];

export function TestimonialCarousel({
  testimonials,
}: {
  testimonials: PublicTestimonial[];
}) {
  const isPreview = testimonials.length === 0;
  const activeItems = isPreview ? previewSamples : testimonials;
  // Repeat sequence when few items exist so the right-to-left stream has no empty gaps.
  const baseSequence =
    activeItems.length < 4
      ? Array.from({ length: Math.ceil(4 / activeItems.length) }, () => activeItems).flat()
      : activeItems;

  return (
    <section
      className="border-b border-[#D8D3C8] bg-[#F7F5F0] py-20 sm:py-28"
      aria-labelledby="testimonials-heading"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
        <ScrollReveal>
          <div className="max-w-2xl">
            <p className="mb-2 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">
              Student Voices
            </p>
            <h2
              id="testimonials-heading"
              className="m-0 font-[family-name:var(--font-display)] text-3xl font-medium tracking-tight text-[#0B1B2A] sm:text-5xl"
            >
              What students say.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#65717D] sm:text-base">
              Approved feedback shared by D8 Institute learners with publication consent.
            </p>
          </div>
        </ScrollReveal>
      </div>

      <div className="mt-10">
        {isPreview && (
          <div className="mx-auto mb-5 max-w-[1320px] px-4 sm:px-8">
            <span className="inline-block rounded-full bg-[#C4A46B]/20 px-3.5 py-1 font-[family-name:var(--font-mono)] text-xs font-semibold text-[#142B40]">
              Sample Preview — Live approved feedback replaces these automatically
            </span>
          </div>
        )}
        <div className="d8-marquee-viewport" role="region" aria-label="Student testimonials stream">
          <div className="d8-marquee-track">
            <div className="flex gap-5 pr-5">
              {baseSequence.map((item, idx) => (
                <FeedbackCard key={`track-a-${item.id}-${idx}`} item={item} />
              ))}
            </div>
            <div className="flex gap-5 pr-5" aria-hidden="true">
              {baseSequence.map((item, idx) => (
                <FeedbackCard key={`track-b-${item.id}-${idx}`} item={item} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
