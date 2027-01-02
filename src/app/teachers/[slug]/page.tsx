
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { Reveal, Stagger, StaggerItem, TextReveal } from "@/components/motion/primitives";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { instructors } from "@/lib/teachers";
// This page reads the request's Supabase cookies to show published courses.
// Keep it out of Next's instant prerender path so the request-bound client can run.
export const instant = false;


type TeacherCourse = {
  slug: string;
  title: string;
  subject: string;
  description: string;
  duration_label: string;
  delivery_mode: string;
};

export function generateStaticParams() {
  return instructors.map((teacher) => ({ slug: teacher.slug }));
}

export default async function TeacherDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const teacher = instructors.find((item) => item.slug === slug);
  if (!teacher) notFound();
  let relatedCourses: TeacherCourse[] = [];
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    try {
      const supabase = await createServerSupabaseClient();
      const { data } = await supabase
        .from("academy_courses")
        .select("slug,title,subject,description,duration_label,delivery_mode")
        .eq("status", "published")
        .eq("teacher_name", teacher.name)
        .order("title");
      relatedCourses = (data ?? []) as TeacherCourse[];
    } catch {
      relatedCourses = [];
    }
  }
  const initials = teacher.name.split(" ").map((part) => part[0]).join("");

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#0B1B2A]">
      <SiteHeader />
      <main>
        <section className="mx-auto grid max-w-[1320px] gap-8 px-4 py-12 sm:px-8 sm:py-20 lg:grid-cols-[1fr_0.8fr] lg:items-center">
          <div>
            <Link href="/teachers" className="inline-flex items-center gap-2 text-xs font-semibold text-[#65717D] no-underline transition-colors hover:text-[#142B40]"><ArrowRight className="h-3.5 w-3.5 rotate-180" aria-hidden="true" /> All teachers</Link>
            <Reveal delay={0.06}><p className="mt-8 mb-3 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">{teacher.focus}</p></Reveal>
            <TextReveal as="h1" text={teacher.name} className="m-0 font-[family-name:var(--font-display)] text-5xl leading-tight font-medium tracking-tight text-[#0B1B2A] sm:text-7xl" />
            <Reveal delay={0.12}><p className="mt-3 mb-0 text-sm font-semibold text-[#142B40]">{teacher.subject}</p><p className="mt-5 max-w-xl text-base leading-relaxed text-[#65717D] sm:text-lg">{teacher.description}</p><p className="mt-5 max-w-xl border-l-2 border-[#C4A46B] pl-4 text-sm leading-relaxed text-[#65717D]">Instructor schedules and contact details are shared through the academy when available.</p><Link href="/courses" className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#142B40] px-6 py-3 text-sm font-semibold text-white no-underline transition-colors hover:bg-[#0B1B2A]">Explore learning paths <ArrowUpRight className="h-4 w-4 text-[#C4A46B]" aria-hidden="true" /></Link></Reveal>
          </div>
          <Reveal delay={0.18} className="relative">
            <div className="relative flex min-h-[340px] items-end overflow-hidden rounded-3xl border border-[#D8D3C8] bg-[#142B40] p-8 shadow-[0_28px_60px_-36px_rgba(11,27,42,0.42)] sm:min-h-[460px] sm:p-12">
              <span className="pointer-events-none absolute -right-5 -bottom-24 font-[family-name:var(--font-display)] text-[390px] leading-none text-white/[0.045]" aria-hidden="true">D8</span>
              <div className="relative flex w-full items-end justify-between gap-4"><span className="font-[family-name:var(--font-display)] text-7xl text-white sm:text-9xl">{initials}</span><span className="rounded-full border border-white/20 px-3 py-1 font-[family-name:var(--font-mono)] text-[9px] tracking-[0.12em] text-[#E8DCC4] uppercase">D8 faculty</span></div>
            </div>
          </Reveal>
        </section>

        <section className="border-y border-[#D8D3C8] bg-white py-16 sm:py-20">
          <div className="mx-auto max-w-[1320px] px-4 sm:px-8">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="mb-2 font-[family-name:var(--font-mono)] text-xs tracking-[0.15em] text-[#C4A46B] uppercase">Course areas</p><h2 className="m-0 font-[family-name:var(--font-display)] text-3xl font-medium text-[#0B1B2A] sm:text-4xl">Learning paths with {teacher.name.split(" ")[0]}.</h2></div><Link href="/courses" className="inline-flex items-center gap-2 text-sm font-semibold text-[#142B40] no-underline">See all courses <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link></div>
            {relatedCourses.length ? <Stagger className="grid gap-4 md:grid-cols-2">{relatedCourses.map((course) => <StaggerItem key={course.slug}><article className="group h-full rounded-2xl border border-[#D8D3C8] bg-[#F7F5F0] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#C4A46B] hover:shadow-[0_20px_44px_-22px_rgba(11,27,42,0.2)]"><p className="m-0 font-[family-name:var(--font-mono)] text-[10px] tracking-[0.13em] text-[#65717D] uppercase">{[course.subject, course.duration_label, course.delivery_mode].filter(Boolean).join(" · ")}</p><h3 className="mt-3 mb-2 font-[family-name:var(--font-display)] text-2xl font-medium text-[#0B1B2A]">{course.title}</h3><p className="m-0 text-sm leading-relaxed text-[#65717D]">{course.description}</p><Link href={`/courses/${course.slug}`} className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[#142B40] no-underline">View course <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" /></Link></article></StaggerItem>)}</Stagger> : <p className="text-sm text-[#65717D]">No published course is currently listed for this teacher.</p>}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
