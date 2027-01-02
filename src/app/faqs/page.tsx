"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { AnimatedAccordion } from "@/components/public/animated-accordion";
import { Reveal, TextReveal } from "@/components/motion/primitives";

const questions = [
  { category: "Courses", question: "How do I choose a course?", answer: "Browse the course catalogue to compare subjects, course outlines, and study formats. Choose a path that fits your current goals and experience." },
  { category: "Courses", question: "Can I study online or on campus?", answer: "Study format is shown on each course card and detail page. Availability depends on the course and will be confirmed during enrolment." },
  { category: "Getting started", question: "How do I create a student account?", answer: "Use Student sign in to begin. Account access and approval steps depend on the academy setup." },
  { category: "Learning", question: "Where can I see my course outline?", answer: "Open a course from the catalogue and view its learning outcomes and chapter outline on the course detail page." },
  { category: "Results", question: "How do I check an assessment result?", answer: "The Results page is designed for a candidate or student ID lookup, and published results are available in your student portal." },
  { category: "Certificates", question: "How can I verify a certificate?", answer: "Use the Verify Certificate page and enter the code printed on the certificate." },
  { category: "Payments", question: "Where can I find course fees and payment options?", answer: "Confirmed fees and payment options are displayed on published course pages and verified through official academy receipts." },
  { category: "Support", question: "How do I contact the academy?", answer: "Use the Contact page to send an enquiry directly to the academy admissions and support team." },
];

const categories = ["All questions", "Courses", "Getting started", "Learning", "Results", "Certificates", "Payments", "Support"];

export default function FAQsPage() {
  const [category, setCategory] = useState("All questions");
  const visible = questions.filter((item) => category === "All questions" || item.category === category);

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#0B1B2A]">
      <SiteHeader />
      <main>
        <section className="border-b border-[#D8D3C8] bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
            <Reveal>
              <p className="mb-3 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">
                A little more clarity
              </p>
            </Reveal>
            <TextReveal
              as="h1"
              text="Frequently asked questions."
              className="m-0 font-[family-name:var(--font-display)] text-4xl font-medium tracking-tight text-[#0B1B2A] sm:text-6xl"
            />
            <Reveal delay={0.12}>
              <p className="mt-4 max-w-2xl text-base text-[#65717D] sm:text-lg">
                Find quick guidance about courses, getting started, results, and certificates.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="mx-auto grid max-w-[1320px] gap-10 px-4 py-12 sm:px-8 sm:py-16 lg:grid-cols-[280px_1fr]">
          <aside className="space-y-6">
            <div className="rounded-2xl border border-[#D8D3C8] bg-white p-5">
              <p className="mb-3 font-[family-name:var(--font-mono)] text-xs tracking-[0.14em] text-[#C4A46B] uppercase">
                Browse by topic
              </p>
              <div className="flex flex-col gap-1.5">
                {categories.map((item) => {
                  const active = item === category;
                  const count =
                    item === "All questions"
                      ? questions.length
                      : questions.filter((q) => q.category === item).length;
                  return (
                    <button
                      key={item}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCategory(item)}
                      className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-colors ${
                        active
                          ? "bg-[#142B40] text-white"
                          : "text-[#0B1B2A] hover:bg-[#F7F5F0]"
                      }`}
                    >
                      <span>{item}</span>
                      <span className={active ? "text-[#C4A46B]" : "text-[#65717D]"}>{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-[#D8D3C8] bg-[#142B40] p-6 text-white">
              <strong className="font-[family-name:var(--font-display)] text-xl font-medium">
                Need more help?
              </strong>
              <p className="mt-2 text-xs leading-relaxed text-[#C8D3DC]">
                Send a question to the academy team.
              </p>
              <Link
                href="/contact"
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#C4A46B] no-underline hover:underline"
              >
                Contact us <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </aside>

          <div>
            <div className="mb-6 flex items-end justify-between gap-4">
              <div>
                <p className="m-0 font-[family-name:var(--font-mono)] text-xs tracking-[0.14em] text-[#C4A46B] uppercase">
                  {category}
                </p>
                <h2 className="mt-1 mb-0 font-[family-name:var(--font-display)] text-3xl font-medium text-[#0B1B2A]">
                  Answers to get you started.
                </h2>
              </div>
              <span className="font-[family-name:var(--font-mono)] text-xs text-[#65717D]">
                {visible.length} questions
              </span>
            </div>

            <AnimatedAccordion items={visible} />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
