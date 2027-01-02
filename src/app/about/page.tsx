import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { ParallaxImage, Reveal, Stagger, StaggerItem, TextReveal } from "@/components/motion/primitives";
import { instructors } from "@/lib/teachers";
import Image from "next/image";

const principles = [
  [
    "Learn with structure",
    "Clear lessons and an ordered course path make it easier to know what to do next.",
  ],
  [
    "Practise as you go",
    "Small activities help connect new ideas to skills you can use.",
  ],
  [
    "Get thoughtful guidance",
    "Teachers and learning support help students keep moving through difficult topics.",
  ],
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#0B1B2A]">
      <SiteHeader />
      <main>
        <section className="border-b border-[#D8D3C8] bg-white py-16 sm:py-24">
          <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-4 sm:px-8 lg:grid-cols-2">
            <div>
              <Reveal>
                <p className="mb-3 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">
                  A place to keep learning
                </p>
              </Reveal>
              <TextReveal
                as="h1"
                text="Good learning gives you room to grow."
                className="m-0 font-[family-name:var(--font-display)] text-4xl font-medium tracking-tight text-[#0B1B2A] sm:text-6xl"
              />
              <Reveal delay={0.14}>
                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#65717D] sm:text-lg">
                  D8 Institute brings structured courses, practical learning, and supportive teaching together for students building their next step.
                </p>
              </Reveal>
              <Reveal delay={0.22}>
                <Link
                  href="/courses"
                  className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#142B40] px-7 py-3 text-sm font-semibold text-white no-underline transition-transform hover:-translate-y-0.5 hover:bg-[#0B1B2A]"
                >
                  Explore courses <ArrowUpRight className="h-4 w-4 text-[#C4A46B]" aria-hidden="true" />
                </Link>
              </Reveal>
            </div>
            <ParallaxImage className="relative flex aspect-[4/3.2] flex-col justify-between overflow-hidden rounded-3xl border border-[#D8D3C8] bg-[#142B40] p-7 shadow-xl sm:p-10">
              <span className="pointer-events-none absolute -right-10 -bottom-32 font-[family-name:var(--font-display)] text-[360px] leading-none text-white/[0.045]" aria-hidden="true">D8</span>
              <span className="relative font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">The D8 approach</span>
              <div className="relative max-w-lg"><span className="mb-4 block h-px w-14 bg-[#C4A46B]" /><p className="m-0 font-[family-name:var(--font-display)] text-3xl leading-tight text-white sm:text-5xl">Clear direction. Useful practice. Steady progress.</p></div>
              <span className="relative self-end font-[family-name:var(--font-mono)] text-[10px] tracking-[0.16em] text-white/60 uppercase">Education that moves you forward</span>
            </ParallaxImage>
          </div>
        </section>

        <section className="overflow-hidden border-y border-[#D8D3C8] bg-[#F1EEE7] py-16 sm:py-24" aria-labelledby="founder-heading">
          <div className="mx-auto grid max-w-[1320px] items-center gap-12 px-4 sm:px-8 lg:grid-cols-[.88fr_1.12fr] lg:gap-20">
            <Reveal className="relative mx-auto w-full max-w-[520px]">
              <div className="absolute -top-7 -left-5 h-[72%] w-[72%] rounded-t-full border border-[#C4A46B]/70 sm:-top-10 sm:-left-9" aria-hidden="true" />
              <div className="absolute right-[-5%] bottom-[5%] h-[36%] w-[36%] rounded-full border border-[#142B40]/15" aria-hidden="true" />
              <div className="relative aspect-[.82] overflow-hidden rounded-t-[48%] border border-[#C4A46B]/65 bg-[#142B40] p-2 shadow-[0_28px_65px_rgba(20,43,64,.16)] sm:p-3">
                <div className="relative h-full overflow-hidden rounded-t-[47%] bg-[#142B40]">
                  <Image src="/founder-tariq-mahmood.jpeg" alt="Tariq Mahmood, Principal of D8 Institute" fill priority sizes="(max-width: 1023px) 85vw, 42vw" className="object-cover object-[64%_center] transition-transform duration-700 ease-out hover:scale-[1.045]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B1B2A]/40 via-transparent to-transparent" aria-hidden="true" />
                </div>
              </div>
              <span className="absolute right-0 bottom-5 rounded-full border border-white/70 bg-[#F7F5F0]/90 px-4 py-2 font-[family-name:var(--font-mono)] text-[10px] tracking-[.13em] text-[#142B40] uppercase shadow-lg sm:right-[-1rem]">D8 Institute · Leadership</span>
            </Reveal>

            <div className="py-2 lg:py-8">
              <Reveal>
                <p className="mb-3 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">Meet the founder</p>
                <TextReveal as="h2" id="founder-heading" text="Building skills. Shaping futures." className="m-0 max-w-3xl font-[family-name:var(--font-display)] text-4xl leading-[1.08] font-medium tracking-tight text-[#0B1B2A] sm:text-6xl" />
              </Reveal>
              <Reveal delay={0.1}>
                <p className="mt-6 mb-0 font-[family-name:var(--font-display)] text-2xl text-[#142B40]">Tariq Mahmood</p>
                <p className="mt-1 font-[family-name:var(--font-mono)] text-xs tracking-[.1em] text-[#65717D] uppercase">Principal, D8 Institute</p>
                <p className="mt-6 max-w-2xl text-base leading-[1.85] text-[#65717D] sm:text-lg">
                  D8 Institute brings structured courses, practical learning, and supportive teaching together for students building their next step. Learning is shaped into manageable stages, pairing clear explanation with practice so progress is easier to follow.
                </p>
                <p className="mt-4 max-w-2xl text-base leading-[1.85] text-[#65717D] sm:text-lg">
                  The aim is to make learning useful, welcoming, and grounded in steady effort—helping students build skills they can carry into what comes next.
                </p>
              </Reveal>
              <Stagger className="mt-8 grid max-w-2xl gap-3 sm:grid-cols-3">
                {["Clear direction", "Useful practice", "Steady progress"].map((item, index) => <StaggerItem key={item}>
                  <div className="h-full border-t border-[#C4A46B]/70 pt-3">
                    <span className="font-[family-name:var(--font-mono)] text-[10px] text-[#C4A46B]">0{index + 1}</span>
                    <p className="mt-1 mb-0 font-[family-name:var(--font-display)] text-lg text-[#142B40]">{item}</p>
                  </div>
                </StaggerItem>)}
              </Stagger>
            </div>
          </div>
        </section>

        <section className="border-y border-[#D8D3C8] bg-white py-16 sm:py-24">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
            <Reveal>
              <div className="mx-auto max-w-2xl text-center">
                <p className="mb-2 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">
                  What guides us
                </p>
                <h2 className="m-0 font-[family-name:var(--font-display)] text-3xl font-medium text-[#0B1B2A] sm:text-5xl">
                  Learning with care and purpose.
                </h2>
                <p className="mt-3 text-sm text-[#65717D] sm:text-base">
                  Every course should help students understand, practise, and move forward.
                </p>
              </div>
            </Reveal>
            <Stagger className="mt-12 grid gap-6 md:grid-cols-3">
              {principles.map(([title, description], index) => (
                <StaggerItem key={title}>
                  <article className="h-full rounded-2xl border border-[#D8D3C8] bg-[#F7F5F0] p-7">
                    <span className="font-[family-name:var(--font-mono)] text-xs font-semibold text-[#C4A46B]">
                      0{index + 1}
                    </span>
                    <h3 className="mt-4 font-[family-name:var(--font-display)] text-2xl font-medium text-[#0B1B2A]">
                      {title}
                    </h3>
                    <p className="mt-2 mb-0 text-sm leading-relaxed text-[#65717D]">{description}</p>
                  </article>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </section>

        <section className="mx-auto max-w-[1320px] px-4 py-16 sm:px-8 sm:py-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">
                People who teach
              </p>
              <h2 className="m-0 font-[family-name:var(--font-display)] text-3xl font-medium text-[#0B1B2A] sm:text-4xl">
                Meet the instructors.
              </h2>
            </div>
            <Link
              href="/teachers"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#142B40] no-underline hover:text-[#C4A46B]"
            >
              View all profiles <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <Stagger className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {instructors.map((member) => (
              <StaggerItem key={member.slug}>
                <Link
                  href={`/teachers/${member.slug}`}
                  className="group block overflow-hidden rounded-2xl border border-[#D8D3C8] bg-white p-3 no-underline transition-all hover:-translate-y-1 hover:border-[#C4A46B]"
                >
                  <div className="relative flex aspect-[4/4.2] items-end overflow-hidden rounded-xl bg-[#142B40] p-5">
                    <span className="pointer-events-none absolute -right-2 -bottom-12 font-[family-name:var(--font-display)] text-[150px] leading-none text-white/[0.055]" aria-hidden="true">D8</span>
                    <span className="relative font-[family-name:var(--font-display)] text-5xl text-white">{member.name.split(" ").map((part) => part[0]).join("")}</span>
                  </div>
                  <div className="px-2 pt-4 pb-2">
                    <h3 className="m-0 font-[family-name:var(--font-display)] text-xl font-medium text-[#0B1B2A]">
                      {member.name}
                    </h3>
                    <p className="mt-1 mb-0 text-xs font-medium text-[#65717D]">{member.subject}</p>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        </section>

        <section className="bg-[#142B40] py-16 text-white">
          <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-8">
            <div>
              <p className="mb-2 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">
                Take a first step
              </p>
              <h2 className="m-0 font-[family-name:var(--font-display)] text-3xl font-medium text-white sm:text-4xl">
                Find a course that fits your goals.
              </h2>
            </div>
            <Link
              href="/courses"
              className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-[#C4A46B] px-7 py-3 text-sm font-bold text-[#0B1B2A] no-underline transition-transform hover:-translate-y-0.5"
            >
              Explore courses <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
