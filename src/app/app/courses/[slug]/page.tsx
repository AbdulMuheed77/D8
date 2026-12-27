import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireActiveStudent } from "@/lib/auth/guards";
import { PortalIcon } from "@/components/portal-icon";
import { courses } from "@/lib/courses";

export function generateStaticParams() {
  return courses.map(course => ({ slug: course.slug }));
}

export const instant = false;

export default function StudentCoursePathPage({ params }: { params: Promise<{ slug: string }> }) {
  return <Suspense fallback={<div className="student-loading">Loading course path...</div>}>
    {params.then(({ slug }) => <StudentCoursePathContent slug={slug} />)}
  </Suspense>;
}

async function StudentCoursePathContent({ slug }: { slug: string }) {
  const course = courses.find(item => item.slug === slug);
  if (!course) notFound();

  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (configured) await requireActiveStudent();

  return <main className="student-dashboard"><aside className="student-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Student portal</small></span></Link><p className="student-nav-label">LEARNING SPACE</p><nav aria-label="Student navigation"><Link href="/app"><PortalIcon name="overview" /> Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements" /> Announcements</Link><Link className="student-nav-active" href="/app/courses"><PortalIcon name="courses" /> My courses</Link><Link href="/app/exams"><PortalIcon name="exams" /> Exams</Link><span className="student-nav-disabled" aria-disabled="true"><PortalIcon name="profile" /> Profile<small>Coming soon</small></span></nav><div className="sidebar-profile"><span className="student-avatar">S</span><span><strong>Student preview</strong><small>Demo dashboard</small></span></div></aside>
    <section className="student-main"><header className="student-topbar"><div className="student-breadcrumb"><Link href="/app">Student portal</Link><span>/</span><Link href="/app/courses">My courses</Link><span>/</span>{course.title}</div><Link className="student-public-link" href="/courses">Course catalogue <span aria-hidden="true">&gt;</span></Link></header><div className="student-content student-path-content"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - lesson access and saved progress are not connected. The outline below is course information only.</p></div><Link className="student-back-link" href="/app/courses">? Back to My courses</Link><section className="student-path-hero"><div className="student-path-image"><Image src={course.image} alt={`${course.teacher}, instructor`} fill priority sizes="(max-width: 800px) 90vw, 38vw"/><span className="path-image-badge">{course.area}</span></div><div className="student-path-intro"><p className="home-eyebrow">COURSE PATH</p><h1>{course.title}</h1><p className="student-path-teacher">with {course.teacher}</p><p>{course.description}</p><div className="student-path-facts"><span>{course.length}</span><span>{course.format}</span><span>{course.level}</span></div><div className="path-progress-placeholder"><div><span>Course progress</span><strong>Not available yet</strong></div><div className="path-progress-track"/><small>Your progress will appear here after course access is connected.</small></div><Link className="student-lesson-preview-button" href="/app/learn/sample-lecture"><PortalIcon name="courses"/> Open lesson player preview <span aria-hidden="true">&gt;</span></Link></div></section>
      <section className="student-path-lower"><div className="student-path-outline"><div className="student-section-head"><div><p className="home-eyebrow">LEARNING OUTLINE</p><h2>Follow the course, step by step.</h2></div><span className="preview-tag">{course.chapters.length} chapters</span></div><div className="student-chapter-list">{course.chapters.map((chapter,index)=><article className="student-chapter" key={chapter}><span className="student-chapter-index">{String(index+1).padStart(2,"0")}</span><div><h3>{chapter}</h3><p>Chapter outline available</p></div><span className="chapter-unavailable">Lessons not connected</span></article>)}</div></div><aside className="student-path-aside"><span className="path-aside-icon" aria-hidden="true">i</span><p className="home-eyebrow">NEXT STEP</p><h2>Ready when your course access is.</h2><p>Lesson videos, chapter activities, and progress tracking will appear here after enrolment data is connected.</p><Link href="/app/learn/sample-lecture">Open lesson player preview <span aria-hidden="true">&gt;</span></Link><Link href="/contact">Ask about this course <span aria-hidden="true">&gt;</span></Link></aside></section><footer className="student-footer"><span>Course details are static until course access is connected.</span><Link href="/app/courses">Back to My courses</Link></footer></div></section><nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview" />Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements" />Updates</Link><Link href="/app/courses"><PortalIcon name="courses" />Courses</Link><Link href="/app/exams"><PortalIcon name="exams" />Exams</Link><Link href="/app/profile"><PortalIcon name="profile" />Profile</Link></nav></main>;
}
