import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { ParallaxImage, Reveal, Stagger, StaggerItem, TextReveal } from "@/components/motion/primitives";
import { instructors } from "@/lib/teachers";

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
            <ParallaxImage className="d8-img-zoom-wrap aspect-[4/3.2] rounded-3xl border border-[#D8D3C8] shadow-xl">
              <Image
                src="/stitch/home/image_2.png"
                alt="D8 Institute principal in a library"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 48vw"
                className="d8-img-zoom object-cover"
              />
            </ParallaxImage>
          </div>
        </section>

        <section className="mx-auto grid max-w-[1320px] gap-10 px-4 py-16 sm:px-8 sm:py-24 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal>
            <div>
              <p className="mb-2 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">
                Our approach
              </p>
              <h2 className="m-0 font-[family-name:var(--font-display)] text-3xl font-medium text-[#0B1B2A] sm:text-5xl">
                Make the next step feel possible.
              </h2>
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="space-y-4 text-base leading-relaxed text-[#65717D]">
              <p className="m-0">
                Learning can feel difficult when it has no clear direction. We shape courses into manageable steps, combine explanation with practice, and make progress easier to follow.
              </p>
              <p className="m-0">
                Whether you are exploring a new skill or preparing for a goal, the work should be useful, welcoming, and grounded in steady effort.
              </p>
              <div className="mt-6 border-t border-[#D8D3C8] pt-5">
                <p className="m-0 font-[family-name:var(--font-display)] text-2xl italic text-[#142B40]">
                  Tariq Mahmood
                </p>
                <p className="mt-1 mb-0 font-[family-name:var(--font-mono)] text-xs text-[#65717D]">
                  Principal, D8 Institute
                </p>
              </div>
            </div>
          </Reveal>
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
                  <div className="d8-img-zoom-wrap relative aspect-[4/4.2] overflow-hidden rounded-xl bg-[#EFECE4]">
                    <Image
                      src={member.image}
                      alt={member.name}
                      fill
                      sizes="(max-width: 700px) 80vw, 24vw"
                      className="d8-img-zoom object-cover object-top"
                    />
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
