import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireActiveStudent } from "@/lib/auth/guards";
import { PortalIcon } from "@/components/portal-icon";
import { StudentAccountBadge } from "@/components/student-account-badge";

export function generateStaticParams() {
  return [{ id: "sample-exam" }];
}

export const instant = false;

export default function ExamDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div className="student-loading">Loading exam details...</div>}>
    {params.then(({ id }) => <ExamDetailsContent id={id}/>) }
  </Suspense>;
}

async function ExamDetailsContent({ id }: { id: string }) {
  if (id !== "sample-exam") notFound();
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const context = configured ? await requireActiveStudent() : null;

  return <main className="student-dashboard"><aside className="student-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Student portal</small></span></Link><p className="student-nav-label">LEARNING SPACE</p><nav aria-label="Student navigation"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Announcements</Link><Link href="/app/courses"><PortalIcon name="courses"/>My courses</Link><Link href="/app/exams" className="student-nav-active"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile" className="student-nav-link"><PortalIcon name="profile"/>Profile</Link></nav><StudentAccountBadge fullName={context?.profile.full_name} connected={Boolean(context)} /></aside>
    <section className="student-main"><header className="student-topbar"><div className="student-breadcrumb"><Link href="/app">Student portal</Link><span>/</span><Link href="/app/exams">Exams</Link><span>/</span>Practice details</div><Link className="student-public-link" href="/app/exams">Back to exams <span aria-hidden="true">&gt;</span></Link></header><div className="student-content exam-detail-content"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Practice preview</strong> - this is a sample assessment. It is not scheduled, graded, or saved as a real exam.</p></div><Link className="student-back-link" href="/app/exams">&lt; Back to exams</Link><section className="exam-detail-hero"><div className="exam-detail-icon"><PortalIcon name="exams"/></div><p className="home-eyebrow">SAMPLE PRACTICE</p><h1>Web foundations quick check</h1><p>Try a short set of questions about semantic HTML and responsive layouts.</p><div className="exam-detail-facts"><span>3 questions</span><span>3 minute demo timer</span><span>Practice only</span></div></section><section className="exam-details-grid"><article className="exam-rules-card"><p className="home-eyebrow">BEFORE YOU START</p><h2>Know how this preview works.</h2><div className="exam-rule-list"><div><span>01</span><p>Choose one answer for each sample multiple-choice question.</p></div><div><span>02</span><p>Use Previous and Next to move through the questions.</p></div><div><span>03</span><p>The demo timer ends the practice after three minutes.</p></div><div><span>04</span><p>Your answers and practice score stay in this browser page only.</p></div></div><Link className="home-button primary exam-start-link" href="/app/exams/sample-exam/attempt">Start practice preview <span aria-hidden="true">&gt;</span></Link></article><aside className="exam-detail-aside"><span className="exam-aside-symbol"><PortalIcon name="courses"/></span><p className="home-eyebrow">COURSE CONTEXT</p><h2>Web foundations</h2><p>This practice preview is based on introductory topics from the Full-Stack Web Foundations course.</p><Link href="/app/courses/full-stack-web-foundations">Review the course path <span aria-hidden="true">&gt;</span></Link></aside></section><footer className="student-footer"><span>Sample questions only; this is not an official assessment.</span><Link href="/app/exams">Return to Exams</Link></footer></div></section><nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Updates</Link><Link href="/app/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile"><PortalIcon name="profile"/>Profile</Link></nav></main>;
}
