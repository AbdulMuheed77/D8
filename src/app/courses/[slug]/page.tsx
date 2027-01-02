import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { Reveal, TextReveal } from "@/components/motion/primitives";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const instant = false;

export default async function PublicCourseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) notFound();
  const supabase = await createServerSupabaseClient();
  const { data: course, error } = await supabase
    .from("academy_courses")
    .select("id,slug,title,description,subject,duration_label,delivery_mode,level,teacher_name,price_pkr")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (error || !course) notFound();

  const details = [course.duration_label, course.delivery_mode, course.level].filter(Boolean);
  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#0B1B2A]">
      <SiteHeader />
      <main>
        <section className="mx-auto grid max-w-[1320px] gap-8 px-4 py-10 sm:px-8 sm:py-16 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div className="order-2 lg:order-1">
            <Link href="/courses" className="inline-flex items-center gap-2 text-xs font-semibold text-[#65717D] no-underline transition-colors hover:text-[#142B40]"><ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Published catalogue</Link>
            <Reveal delay={0.06}><p className="mt-8 mb-3 font-[family-name:var(--font-mono)] text-xs tracking-[0.16em] text-[#C4A46B] uppercase">{course.subject}</p></Reveal>
            <TextReveal as="h1" text={course.title} className="m-0 font-[family-name:var(--font-display)] text-4xl leading-[1.05] font-medium tracking-tight text-[#0B1B2A] sm:text-6xl" />
            <Reveal delay={0.12}>
              {course.teacher_name && <p className="mt-4 mb-0 text-sm font-semibold text-[#142B40]">Instructor: {course.teacher_name}</p>}
              {course.description && <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#65717D] sm:text-lg">{course.description}</p>}
              {details.length > 0 && <div className="mt-6 flex flex-wrap gap-2">{details.map((detail) => <span key={detail} className="rounded-full border border-[#D8D3C8] bg-white px-3.5 py-2 text-xs font-semibold text-[#142B40]">{detail}</span>)}</div>}
              {course.price_pkr !== null && <p className="mt-6 mb-0 font-[family-name:var(--font-display)] text-2xl font-medium text-[#0B1B2A]">PKR {Number(course.price_pkr).toLocaleString()}</p>}
              <Link href="/sign-in" className="d8-btn d8-btn-primary d8-btn-shimmer mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#142B40] px-6 py-3 text-sm font-semibold text-white no-underline">Sign in to request enrolment <ArrowUpRight className="h-4 w-4 text-[#C4A46B]" aria-hidden="true" /></Link>
              <p className="mt-4 max-w-lg text-xs leading-relaxed text-[#65717D]">Course access is activated after D8 review. Paid enrolment requires an administrator-verified payment receipt.</p>
            </Reveal>
          </div>
          <Reveal delay={0.1} className="order-1 lg:order-2">
            <div className="relative flex min-h-[280px] items-end overflow-hidden rounded-3xl border border-[#D8D3C8] bg-[#142B40] p-7 shadow-[0_28px_60px_-36px_rgba(11,27,42,0.4)] sm:min-h-[450px] sm:p-10">
              <span className="pointer-events-none absolute -right-5 -bottom-24 font-[family-name:var(--font-display)] text-[390px] leading-none text-white/[0.045]" aria-hidden="true">D8</span>
              <div className="relative"><span className="font-[family-name:var(--font-mono)] text-xs tracking-[0.15em] text-[#C4A46B] uppercase">Course / {course.subject}</span><p className="mt-3 mb-0 max-w-md font-[family-name:var(--font-display)] text-3xl leading-tight text-white sm:text-5xl">A clear path to your next step.</p></div>
            </div>
          </Reveal>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
