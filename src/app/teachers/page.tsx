import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { instructors } from "@/lib/teachers";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { Reveal, Stagger, StaggerItem, TextReveal } from "@/components/motion/primitives";

export default function TeachersPage() {
  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#0B1B2A]">
      <SiteHeader />
      <main>
        <section className="border-b border-[#D8D3C8] bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
            <Reveal>
              <p className="mb-3 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">
                People who teach
              </p>
            </Reveal>
            <TextReveal
              as="h1"
              text="Meet your teachers."
              className="m-0 font-[family-name:var(--font-display)] text-4xl font-medium tracking-tight text-[#0B1B2A] sm:text-6xl"
            />
            <Reveal delay={0.12}>
              <p className="mt-4 max-w-2xl text-base text-[#65717D] sm:text-lg">
                Learn with instructors who bring care, practice, and clear guidance to every subject.
              </p>
            </Reveal>
            <Reveal delay={0.18}>
              <div className="mt-7 flex flex-wrap gap-2">
                {instructors.map((t) => (
                  <a
                    key={t.slug}
                    href={`#teacher-${t.slug}`}
                    className="rounded-full border border-[#D8D3C8] bg-[#F7F5F0] px-4 py-2 text-xs font-semibold text-[#142B40] no-underline transition-colors hover:border-[#142B40]"
                  >
                    {t.subject}
                  </a>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        <section className="mx-auto max-w-[1320px] px-4 py-16 sm:px-8 sm:py-20">
          <Stagger className="grid gap-6 lg:grid-cols-2">
            {instructors.map((teacher) => (
              <StaggerItem key={teacher.slug}>
                <article
                  id={`teacher-${teacher.slug}`}
                  className="group grid scroll-mt-24 overflow-hidden rounded-2xl border border-[#D8D3C8] bg-white transition-all hover:border-[#C4A46B] hover:shadow-[0_20px_44px_-18px_rgba(11,27,42,0.16)] sm:grid-cols-[0.85fr_1.15fr]"
                >
                  <div className="relative flex min-h-64 items-end overflow-hidden bg-[#142B40] p-7">
                    <span className="pointer-events-none absolute -right-3 -bottom-16 font-[family-name:var(--font-display)] text-[190px] leading-none text-white/[0.045]" aria-hidden="true">D8</span>
                    <span className="relative font-[family-name:var(--font-display)] text-6xl text-white">{teacher.name.split(" ").map((part) => part[0]).join("")}</span>
                    <span className="absolute top-5 right-5 rounded-full border border-white/20 px-3 py-1 font-[family-name:var(--font-mono)] text-[9px] tracking-[0.12em] text-[#E8DCC4] uppercase">Faculty</span>
                  </div>
                  <div className="flex flex-col justify-center p-7">
                    <p className="m-0 font-[family-name:var(--font-mono)] text-[11px] tracking-[0.12em] text-[#C4A46B] uppercase">
                      {teacher.focus}
                    </p>
                    <h2 className="mt-2 mb-1 font-[family-name:var(--font-display)] text-3xl font-medium text-[#0B1B2A]">
                      {teacher.name}
                    </h2>
                    <p className="m-0 text-xs font-semibold text-[#142B40]">{teacher.subject}</p>
                    <p className="mt-3 text-sm leading-relaxed text-[#65717D]">
                      {teacher.description}
                    </p>
                    <Link
                      href={`/teachers/${teacher.slug}`}
                      className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#142B40] no-underline group-hover:text-[#C4A46B]"
                    >
                      View teacher profile <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              </StaggerItem>
            ))}
          </Stagger>
        </section>

        <section className="bg-[#142B40] py-16 text-white sm:py-20">
          <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-4 sm:px-8 lg:grid-cols-[0.9fr_1.1fr]">
            <Reveal>
              <div>
                <p className="mb-2 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">
                  Learning together
                </p>
                <h2 className="m-0 font-[family-name:var(--font-display)] text-3xl font-medium text-white sm:text-5xl">
                  Clear explanations. Useful practice.
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#C8D3DC] sm:text-base">
                  Good teaching makes it easier to understand a topic, try it out, and ask the next question. Each course page outlines its learning path so you can decide where to begin.
                </p>
                <Link
                  href="/courses"
                  className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#C4A46B] px-7 py-3 text-sm font-bold text-[#0B1B2A] no-underline"
                >
                  Explore courses <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
            <div className="divide-y divide-white/15 border-y border-white/15">
              {[
                ["01", "Start with the foundations", "Build understanding before moving to more challenging ideas."],
                ["02", "Practise in context", "Use examples and activities to connect knowledge with real tasks."],
                ["03", "Keep your progress visible", "Follow a clear course outline and know what comes next."],
              ].map(([num, title, desc]) => (
                <article key={num} className="grid grid-cols-[44px_1fr] items-center gap-4 py-5">
                  <span className="font-[family-name:var(--font-mono)] text-xs text-[#C4A46B]">{num}</span>
                  <div>
                    <h3 className="m-0 text-base font-semibold text-white">{title}</h3>
                    <p className="mt-1 mb-0 text-xs text-[#C8D3DC]">{desc}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
