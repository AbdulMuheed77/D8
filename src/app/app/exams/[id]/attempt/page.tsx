import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireActiveStudent } from "@/lib/auth/guards";
import { PortalIcon } from "@/components/portal-icon";
import { StudentAccountBadge } from "@/components/student-account-badge";
import { PracticeAttempt } from "../../practice-attempt";

export function generateStaticParams() {
  return [{ id: "sample-exam" }];
}

export const instant = false;

export default function ExamAttemptPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div className="student-loading">Loading practice exam...</div>}>
    {params.then(({ id }) => <ExamAttemptContent id={id}/>) }
  </Suspense>;
}

async function ExamAttemptContent({ id }: { id: string }) {
  if (id !== "sample-exam") notFound();
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const context = configured ? await requireActiveStudent() : null;

  return <main className="student-dashboard"><aside className="student-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Student portal</small></span></Link><p className="student-nav-label">LEARNING SPACE</p><nav aria-label="Student navigation"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Announcements</Link><Link href="/app/courses"><PortalIcon name="courses"/>My courses</Link><Link href="/app/exams" className="student-nav-active"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile" className="student-nav-link"><PortalIcon name="profile"/>Profile</Link></nav><StudentAccountBadge fullName={context?.profile.full_name} connected={Boolean(context)} /></aside>
    <section className="student-main"><header className="student-topbar"><div className="student-breadcrumb"><Link href="/app">Student portal</Link><span>/</span><Link href="/app/exams">Exams</Link><span>/</span>Practice attempt</div><Link className="student-public-link" href="/app/exams/sample-exam">Review rules <span aria-hidden="true">&gt;</span></Link></header><div className="student-content exam-attempt-content"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Practice preview</strong> - sample only. Nothing here is an official assessment or saved result.</p></div><div className="attempt-page-heading"><div><p className="home-eyebrow">WEB FOUNDATIONS QUICK CHECK</p><h1>Practice attempt</h1><p>Answer each sample question, then finish to see your local score.</p></div><span className="attempt-demo-pill">3 minute demo timer</span></div><PracticeAttempt/><div className="attempt-exit-note"><span>Practice only</span><p>Leaving this page ends the practice preview. Answers are not saved to your account.</p><Link href="/app/exams">Exit practice</Link></div><footer className="student-footer"><span>Practice questions are examples, not official exam content.</span><Link href="/app/exams">Back to Exams</Link></footer></div></section><nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Updates</Link><Link href="/app/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile"><PortalIcon name="profile"/>Profile</Link></nav></main>;
}
