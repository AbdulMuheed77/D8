import Link from "next/link";
import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export const instant = false;

export default async function PublicCourseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) notFound();
  const supabase = await createServerSupabaseClient();
  const { data: course, error } = await supabase.from("academy_courses").select("id,slug,title,description,subject,duration_label,delivery_mode,level,teacher_name,price_pkr").eq("slug", slug).eq("status", "published").maybeSingle();
  if (error || !course) notFound();
  return <main className="catalog-page"><header className="catalog-header"><Link href="/" className="catalog-brand"><span className="brand-mark">D</span> D8 Institute</Link><nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/courses">Courses</Link><Link href="/about">About</Link><Link href="/teachers">Teachers</Link><Link href="/contact">Contact</Link></nav><Link className="catalog-signin" href="/sign-in">Sign in</Link></header>
    <section className="catalog-width public-course-detail"><Link className="student-back-link" href="/courses">← All courses</Link><div className="public-course-detail-grid"><div className="public-course-art live-course-image"><span>{course.subject}</span></div><article className="public-course-copy"><p className="home-eyebrow">D8 INSTITUTE COURSE</p><h1>{course.title}</h1>{course.teacher_name && <p className="catalog-teacher">with {course.teacher_name}</p>}<p className="public-course-description">{course.description || "Course details will be updated by D8."}</p><div className="public-course-facts"><span>{course.duration_label || "Duration to be announced"}</span><span>{course.delivery_mode}</span><span>{course.level}</span></div><div className="public-course-price">{course.price_pkr === null ? "Fee not set" : `PKR ${Number(course.price_pkr).toLocaleString()}`}</div><Link className="home-button primary" href="/sign-in">Sign in to request enrolment <span aria-hidden="true">→</span></Link><p>Course access is activated after D8 review. Paid enrolment requires an administrator-verified payment receipt.</p></article></div></section>
    <footer className="catalog-footer"><Link href="/">D8 Institute</Link><span>Explore at your own pace.</span><Link href="/sign-in">Student sign in</Link></footer>
  </main>;
}
