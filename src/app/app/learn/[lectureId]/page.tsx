import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireActiveStudent } from "@/lib/auth/guards";
import { PortalIcon } from "@/components/portal-icon";
import { StudentAccountBadge } from "@/components/student-account-badge";

export function generateStaticParams() {
  return [{ lectureId: "sample-lecture" }];
}

export const instant = false;

export default function LessonPlayerPage({ params }: { params: Promise<{ lectureId: string }> }) {
  return <Suspense fallback={<div className="student-loading">Loading lesson...</div>}>
    {params.then(({ lectureId }) => <LessonPlayerContent lectureId={lectureId} />)}
  </Suspense>;
}

async function LessonPlayerContent({ lectureId }: { lectureId: string }) {
  if (lectureId !== "sample-lecture") notFound();
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const context = configured ? await requireActiveStudent() : null;

  return <main className="student-dashboard"><aside className="student-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Student portal</small></span></Link><p className="student-nav-label">LEARNING SPACE</p><nav aria-label="Student navigation"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Announcements</Link><Link className="student-nav-active" href="/app/courses"><PortalIcon name="courses"/>My courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile" className="student-nav-link"><PortalIcon name="profile"/>Profile</Link></nav><StudentAccountBadge fullName={context?.profile.full_name} connected={Boolean(context)} /></aside>
    <section className="student-main"><header className="student-topbar"><div className="student-breadcrumb"><Link href="/app">Student portal</Link><span>/</span><Link href="/app/courses">My courses</Link><span>/</span>Lesson preview</div><Link className="student-public-link" href="/app/courses/full-stack-web-foundations">Back to course <span aria-hidden="true">&gt;</span></Link></header><div className="student-content lesson-content"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - this lesson player is a layout preview. No video is loaded and no progress is recorded.</p></div><div className="lesson-topline"><Link href="/app/courses/full-stack-web-foundations">&lt; Full-Stack Web Foundations</Link><span>CHAPTER 01 / LESSON 01</span></div><section className="lesson-player-card"><div className="lesson-player-heading"><div><p className="home-eyebrow">COURSE LESSON</p><h1>Semantic layouts and responsive grids</h1></div><span className="lesson-duration">Lesson preview</span></div><div className="lesson-video-placeholder"><div className="video-book-mark">D8</div><span className="video-play-mark" aria-hidden="true">â–¶</span><p>Lesson video will appear here after course access is connected.</p><div className="video-controls"><span>00:00</span><span className="video-control-track"/><span>--:--</span><span className="video-fullscreen" aria-hidden="true">[]</span></div></div><div className="lesson-player-footer"><span><b/>Protected lesson player preview</span><span>Video service not connected</span></div></section>
      <section className="lesson-below-grid"><article className="lesson-description-card"><div className="student-section-head"><div><p className="home-eyebrow">LESSON NOTES</p><h2>What you will cover</h2></div></div><p>This lesson introduces the structure of a responsive web page and shows how layout choices affect the way content adapts across screens.</p><div className="lesson-objectives"><span>In this lesson</span><ul><li>Recognize semantic page regions</li><li>Understand a responsive grid structure</li><li>Relate layout decisions to screen size</li></ul></div><div className="lesson-transcript"><strong>Transcript</strong><span>Transcript will be available when lesson content is connected.</span></div></article><aside className="lesson-chapter-card"><p className="home-eyebrow">UP NEXT IN THE PATH</p><h2>Course outline</h2><div className="lesson-path-item active"><span>01</span><div><strong>Web foundations and semantic HTML</strong><small>Current chapter آ· preview only</small></div></div><div className="lesson-path-item"><span>02</span><div><strong>Responsive layouts and CSS systems</strong><small>Lesson content not connected</small></div></div><Link href="/app/courses/full-stack-web-foundations">Return to course path <span aria-hidden="true">&gt;</span></Link></aside></section><footer className="student-footer"><span>Lesson player preview آ· playback and progress are not connected.</span><Link href="/app/courses/full-stack-web-foundations">Back to course</Link></footer></div></section><nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Updates</Link><Link href="/app/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/app/profile"><PortalIcon name="profile"/>Profile</Link></nav></main>;
}
