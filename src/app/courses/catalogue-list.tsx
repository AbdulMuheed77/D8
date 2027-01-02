"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Search } from "lucide-react";
import { Reveal, Stagger, StaggerItem, TextReveal } from "@/components/motion/primitives";

export type CatalogueCourse = {
  id: string;
  slug: string;
  title: string;
  description: string;
  subject: string;
  duration_label: string;
  delivery_mode: string;
  level: string;
  teacher_name: string;
  price_pkr: number | null;
};

export function CatalogueList({ courses }: { courses: CatalogueCourse[] }) {
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("All courses");
  const areas = useMemo(
    () => ["All courses", ...new Set(courses.map((course) => course.subject))],
    [courses],
  );
  const visible = useMemo(
    () =>
      courses.filter(
        (course) =>
          (area === "All courses" || course.subject === area) &&
          `${course.title} ${course.description} ${course.teacher_name} ${course.subject}`
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
      ),
    [area, courses, query],
  );

  return (
    <>
      <section className="border-b border-[#D8D3C8] bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
          <Reveal>
            <p className="mb-3 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">
              Published Catalogue
            </p>
          </Reveal>
          <TextReveal
            as="h1"
            text="Courses for your next step."
            className="m-0 font-[family-name:var(--font-display)] text-4xl font-medium tracking-tight text-[#0B1B2A] sm:text-6xl"
          />
          <Reveal delay={0.12}>
            <p className="mt-4 max-w-2xl text-base text-[#65717D] sm:text-lg">
              Explore published learning paths from D8 Institute, filtered by subject or keyword.
            </p>
          </Reveal>
          <Reveal delay={0.18}>
            <label className="mt-8 flex h-14 max-w-2xl items-center gap-3 rounded-2xl border border-[#D8D3C8] bg-[#F7F5F0] px-4 transition-colors focus-within:border-[#142B40] focus-within:bg-white">
              <Search className="h-5 w-5 shrink-0 text-[#65717D]" aria-hidden="true" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                type="search"
                placeholder="Search courses, skills, or teachers"
                aria-label="Search courses, skills, or teachers"
                className="w-full border-0 bg-transparent text-sm text-[#0B1B2A] placeholder:text-[#65717D] focus:outline-none"
              />
              <kbd className="hidden rounded-lg border border-[#D8D3C8] bg-white px-2.5 py-1 font-[family-name:var(--font-mono)] text-[10px] text-[#65717D] sm:inline-block">
                Search
              </kbd>
            </label>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-4 py-12 sm:px-8 sm:py-16">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by subject">
            {areas.map((item) => {
              const active = area === item;
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setArea(item)}
                  className={`d8-btn rounded-full px-4 py-2 text-xs font-semibold ${
                    active
                      ? "bg-[#142B40] text-white shadow-xs"
                      : "border border-[#D8D3C8] bg-white text-[#65717D] hover:border-[#142B40] hover:text-[#0B1B2A]"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
          <span className="font-[family-name:var(--font-mono)] text-xs text-[#65717D]">
            {visible.length} {visible.length === 1 ? "course" : "courses"}
          </span>
        </div>

        {visible.length ? (
          <Stagger className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((course) => (
              <StaggerItem key={course.id}>
                <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#D8D3C8] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#C4A46B] hover:shadow-[0_20px_44px_-18px_rgba(11,27,42,0.16)]">
                  <div className="relative flex min-h-48 items-end overflow-hidden bg-[#142B40] p-6">
                    <span aria-hidden="true" className="pointer-events-none absolute -top-12 -right-2 font-[family-name:var(--font-display)] text-[210px] leading-none text-white/[0.045]">D8</span>
                    <div className="relative z-10 flex w-full items-end justify-between gap-3">
                      <span className="rounded-full border border-[#C4A46B]/40 bg-white/10 px-3 py-1 font-[family-name:var(--font-mono)] text-[11px] font-medium text-[#F7F5F0] backdrop-blur-xs">{course.subject}</span>
                      <span className="font-[family-name:var(--font-mono)] text-[10px] tracking-[0.14em] text-[#C4A46B] uppercase">D8 / Learning path</span>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2 font-[family-name:var(--font-mono)] text-[11px] text-[#65717D]">
                      {course.duration_label && <span>{course.duration_label}</span>}
                      <span>{course.delivery_mode}</span>
                    </div>
                    <h2 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-medium text-[#0B1B2A]">
                      {course.title}
                    </h2>
                    {course.teacher_name && (
                      <p className="mt-1 mb-0 text-xs font-medium text-[#65717D]">
                        with <strong className="text-[#142B40]">{course.teacher_name}</strong>
                      </p>
                    )}
                    {course.description && <p className="mt-3 flex-1 text-sm leading-relaxed text-[#65717D]">{course.description}</p>}
                    <div className="mt-4 flex flex-wrap gap-2">
                      <span className="rounded-full bg-[#F7F5F0] px-3 py-1 text-[11px] font-semibold text-[#142B40]">
                        {course.level}
                      </span>
                      {course.price_pkr !== null && <span className="rounded-full bg-[#F7F5F0] px-3 py-1 text-[11px] font-semibold text-[#142B40]">PKR {Number(course.price_pkr).toLocaleString()}</span>}
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-[#EFECE4] pt-4">
                      <span className="text-xs text-[#65717D]">{course.subject}</span>
                      <Link
                        href={`/courses/${course.slug}`}
                        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#142B40] no-underline transition-colors group-hover:text-[#C4A46B]"
                      >
                        Explore path
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        ) : (
          <div className="rounded-3xl border border-dashed border-[#D8D3C8] bg-white px-6 py-16 text-center">
            <Search className="mx-auto h-8 w-8 text-[#C4A46B]" aria-hidden="true" />
            <h2 className="mt-4 font-[family-name:var(--font-display)] text-2xl font-medium text-[#0B1B2A]">
              {courses.length ? "No matching courses" : "No courses published yet"}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#65717D]">
              {courses.length
                ? "Try another search or choose a different subject."
                : "D8 will publish course details here when they are ready."}
            </p>
            {courses.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setArea("All courses");
                  setQuery("");
                }}
                className="d8-btn d8-btn-primary mt-6 rounded-full bg-[#142B40] px-6 py-2.5 text-xs font-semibold text-white"
              >
                Clear filters
              </button>
            )}
          </div>
        )}
      </section>
    </>
  );
}
