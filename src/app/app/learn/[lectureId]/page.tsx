import Link from "next/link";
import { notFound } from "next/navigation";
import { PortalIcon } from "@/components/portal-icon";
import { StudentAccountBadge } from "@/components/student-account-badge";
import { AcademyVideoPlayer } from "@/components/academy-video";
import { requireActiveStudent } from "@/lib/auth/guards";

export const instant = false;

export default async function LessonPlayerPage({ params }: { params: Promise<{ lectureId: string }> }) {
  const { lectureId } = await params;
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (!configured) return <main className="student-dashboard"><section className="student-main"><div className="student-content"><h1>Lesson database not configured</h1><p>Connect D8 Supabase to open a protected lesson.</p><Link href="/app/courses">Back to courses</Link></div></section></main>;
  const context = await requireActiveStudent();
  const { data: lecture, error } = await context.supabase.from("academy_lectures").select("id,chapter_id,title,description,position,duration_seconds,is_preview,video_status,video_provider").eq("id", lectureId).maybeSingle();
  if (error || !lecture) notFound();
  const { data: chapter } = await context.supabase.from("academy_chapters").select("id,title,course_id,position").eq("id", lecture.chapter_id).maybeSingle();
  if (!chapter) notFound();
  const { data: course } = await context.supabase.from("academy_courses").select("id,title,slug,status").eq("id", chapter.course_id).maybeSingle();
  if (!course || course.status !== "published") notFound();

  return <main className="student-dashboard"><aside className="student-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Student portal</small></span></Link><p className="student-nav-label">LEARNING SPACE</p><nav aria-label="Student navigation"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Announcements</Link><Link className="student-nav-active" href="/app/courses"><PortalIcon name="courses"/>My courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile" className="student-nav-link"><PortalIcon name="profile"/>Profile</Link></nav><StudentAccountBadge fullName={context.profile.full_name} connected/></aside>
    <section className="student-main"><header className="student-topbar"><div className="student-breadcrumb"><Link href="/app">Student portal</Link><span>/</span><Link href="/app/courses">Courses</Link><span>/</span>Lesson</div><Link className="student-public-link" href={`/app/courses/${course.slug}`}>Back to course <span aria-hidden="true">&gt;</span></Link></header>
      <div className="student-content lesson-content"><div className="lesson-topline"><Link href={`/app/courses/${course.slug}`}>← {course.title}</Link><span>CHAPTER {String(chapter.position).padStart(2, "0")} / LESSON {String(lecture.position).padStart(2, "0")}</span></div><section className="lesson-player-card"><div className="lesson-player-heading"><div><p className="home-eyebrow">COURSE LESSON</p><h1>{lecture.title}</h1></div><span className="lesson-duration">{lecture.duration_seconds ? `${Math.round(lecture.duration_seconds / 60)} min` : "Lesson"}</span></div><AcademyVideoPlayer lectureId={lecture.id}/><div className="lesson-player-footer"><span><b/>Session-checked lesson access</span><span>{lecture.is_preview ? "Preview lesson" : "Enrolled students"}</span></div></section>
        <section className="lesson-below-grid"><article className="lesson-description-card"><div className="student-section-head"><div><p className="home-eyebrow">LESSON NOTES</p><h2>About this lesson</h2></div></div><p>{lecture.description || "D8 will add lesson notes when the content is ready."}</p></article><aside className="lesson-chapter-card"><p className="home-eyebrow">CURRENT CHAPTER</p><h2>{chapter.title}</h2><p>Lesson playback is checked against your current D8 session and course access.</p><Link href={`/app/courses/${course.slug}`}>Return to course path <span aria-hidden="true">&gt;</span></Link></aside></section><footer className="student-footer"><span>Protected playback links expire after one hour.</span><Link href={`/app/courses/${course.slug}`}>Back to course</Link></footer></div>
    </section><nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Updates</Link><Link href="/app/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile"><PortalIcon name="profile"/>Profile</Link></nav>
  </main>;
}
