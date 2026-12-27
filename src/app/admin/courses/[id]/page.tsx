import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PortalIcon } from "@/components/portal-icon";
import { requireActiveAdmin } from "@/lib/auth/guards";
import { courses } from "@/lib/courses";

export function generateStaticParams() {
  return courses.map((course) => ({ id: course.slug }));
}

export const instant = false;

export default function AdminCourseDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div className="admin-course-loading">Loading course preview...</div>}><AdminCourseContent params={params}/></Suspense>;
}

async function AdminCourseContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const course = courses.find((item) => item.slug === id);
  if (!course) notFound();
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (configured) await requireActiveAdmin();

  return <main className="admin-dashboard teacher-dashboard"><aside className="teacher-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Administration</small></span></Link><p className="student-nav-label">ADMINISTRATION</p><nav aria-label="Admin navigation"><Link href="/admin"><PortalIcon name="overview"/>Overview</Link><Link className="student-nav-active" href="/admin/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/admin/students"><PortalIcon name="profile"/>Students</Link><Link href="/admin/payments"><PortalIcon name="payments"/>Payments</Link><Link href="/admin/receipts"><PortalIcon name="certificates"/>Receipts</Link><Link href="/admin/exams"><PortalIcon name="exams"/>Exams</Link></nav><div className="sidebar-profile"><span className="student-avatar">A</span><span><strong>Admin preview</strong><small>Demo workspace</small></span></div></aside>
    <section className="teacher-main"><header className="student-topbar"><div className="student-breadcrumb"><Link href="/admin">Admin workspace</Link><span>/</span><Link href="/admin/courses">Courses</Link><span>/</span>Course preview</div><Link className="student-public-link" href={`/courses/${course.slug}`}>Public course page <span aria-hidden="true">&gt;</span></Link></header><div className="admin-content"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Read-only preview</strong> - this content comes from the static public catalogue, not an editable admin record.</p></div><section className="admin-course-detail-hero"><div><p className="home-eyebrow">{course.area}</p><h1>{course.title}</h1><p>{course.description}</p><div className="admin-course-detail-facts"><span>{course.length}</span><span>{course.format}</span><span>{course.level}</span></div></div><span className="admin-welcome-mark"><PortalIcon name="courses"/></span></section><div className="admin-course-detail-toolbar"><div><strong>Course record</strong><span>Static example</span></div><button type="button" disabled>Edit course (not connected)</button></div><div className="admin-course-detail-grid"><section className="admin-course-detail-card"><div className="teacher-section-heading"><div><p className="home-eyebrow">LEARNING OUTCOMES</p><h2>Course goals</h2></div><span className="teacher-unavailable-pill">Preview</span></div><ul className="admin-course-outcomes">{course.outcomes.map((outcome, index) => <li key={outcome}><span>{String(index + 1).padStart(2, "0")}</span>{outcome}</li>)}</ul></section><aside className="admin-course-detail-card"><p className="home-eyebrow">COURSE CONTACT</p><h2>Instructor details</h2><div className="admin-course-instructor"><span>{course.teacher.slice(0, 1)}</span><div><strong>{course.teacher}</strong><small>Instructor name from catalogue preview</small></div></div><div className="admin-course-instructor-state"><span>Teacher assignment</span><strong>Not connected</strong></div><div className="admin-course-instructor-state"><span>Student enrolment</span><strong>Not connected</strong></div></aside></div><section className="admin-course-chapters-card"><div className="teacher-section-heading"><div><p className="home-eyebrow">CURRICULUM</p><h2>Learning chapters</h2></div><span className="teacher-unavailable-pill">{course.chapters.length} preview chapters</span></div><ol>{course.chapters.map((chapter, index) => <li key={chapter}><span>{String(index + 1).padStart(2, "0")}</span><strong>{chapter}</strong><small>Lesson material not connected</small></li>)}</ol></section><footer className="student-footer"><span>Course content is read-only and not connected to admin records.</span><Link href="/admin/courses">Back to courses</Link></footer></div></section><nav className="mobile-student-nav" aria-label="Admin shortcuts"><Link href="/admin"><PortalIcon name="overview"/>Overview</Link><Link href="/admin/courses"><PortalIcon name="courses"/>Courses</Link><Link href={`/courses/${course.slug}`}><PortalIcon name="exams"/>Public view</Link><Link href="/contact"><PortalIcon name="announcements"/>Support</Link></nav>
  </main>;
}
