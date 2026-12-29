import Link from "next/link";
import { Suspense } from "react";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { requireActiveStudent } from "@/lib/auth/guards";
import { PortalIcon } from "@/components/portal-icon";
import { StudentAccountBadge } from "@/components/student-account-badge";

export function generateStaticParams() {
  return [{ id: "sample-exam" }];
}

type ResultSearch = Promise<{ score?: string | string[]; total?: string | string[] }>;

export const instant = false;

export default function ExamResultPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: ResultSearch }) {
  return <Suspense fallback={<div className="student-loading">Loading practice result...</div>}>
    {Promise.all([params, searchParams]).then(([{ id }, query]) => <ExamResultContent id={id} query={query}/>) }
  </Suspense>;
}

async function ExamResultContent({ id, query }: { id: string; query: { score?: string | string[]; total?: string | string[] } }) {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (configured && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    const context = await requireActiveStudent();
    const [{ data: exam, error: examError }, { data: result, error: resultError }] = await Promise.all([
      context.supabase.from("academy_exams").select("id, title, total_marks, status").eq("id", id).maybeSingle(),
      context.supabase.from("academy_exam_results").select("id, score, status, remarks, published_at").eq("exam_id", id).eq("student_id", context.user.id).eq("status", "published").maybeSingle(),
    ]);
    if (examError || resultError || !exam || !result) notFound();
    const total = Number(exam.total_marks);
    const officialScore = Number(result.score);
    const percentage = Math.round((officialScore / total) * 100);
    return <main className="student-dashboard"><aside className="student-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Student portal</small></span></Link><p className="student-nav-label">LEARNING SPACE</p><nav aria-label="Student navigation"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Announcements</Link><Link href="/app/courses"><PortalIcon name="courses"/>My courses</Link><Link href="/app/exams" className="student-nav-active"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile" className="student-nav-link"><PortalIcon name="profile"/>Profile</Link></nav><StudentAccountBadge fullName={context.profile.full_name} connected/></aside>
      <section className="student-main"><header className="student-topbar"><div className="student-breadcrumb"><Link href="/app">Student portal</Link><span>/</span><Link href="/app/exams">Exams</Link><span>/</span>Published result</div><Link className="student-public-link" href={`/app/exams/${exam.id}`}>Back to exam <span aria-hidden="true">&gt;</span></Link></header><div className="student-content exam-result-content"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Published result</strong> - this score was entered by the academy and is visible only to your account.</p></div><section className="exam-result-card"><div className="result-complete-icon"><PortalIcon name="certificates"/></div><p className="home-eyebrow">OFFICIAL RESULT</p><h1>Your result</h1><p className="result-subtitle">{exam.title}</p><div className="result-score-layout"><div className="result-score-ring" style={{ "--score-angle": `${percentage * 3.6}deg` } as CSSProperties}><div><strong>{percentage}%</strong><span>score percentage</span></div></div><div className="result-score-detail"><span className="result-score-fraction">{result.score} <small>of</small> {exam.total_marks}</span><strong>marks awarded</strong><p>This is the published score recorded for your student account. No pass mark or grade has been set for this exam.</p></div></div>{result.remarks && <div className="live-result-remarks"><strong>Academy remarks</strong><p>{result.remarks}</p></div>}<div className="result-action-row"><Link className="home-button primary" href={`/app/exams/${exam.id}`}>Review exam details <span aria-hidden="true">&gt;</span></Link><Link className="home-button secondary" href="/app/exams">Return to exams</Link></div></section><footer className="student-footer"><span>Published by D8 Institute</span><Link href="/app/exams">Back to Exams</Link></footer></div></section><nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Updates</Link><Link href="/app/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile"><PortalIcon name="profile"/>Profile</Link></nav></main>;
  }
  if (id !== "sample-exam") notFound();
  const context = configured ? await requireActiveStudent() : null;
  const rawScore = Array.isArray(query.score) ? query.score[0] : query.score;
  const rawTotal = Array.isArray(query.total) ? query.total[0] : query.total;
  const totalValue = Number(rawTotal);
  const total = Number.isFinite(totalValue) && totalValue > 0 && totalValue <= 20 ? Math.floor(totalValue) : 3;
  const scoreValue = Number(rawScore);
  const score = Number.isFinite(scoreValue) ? Math.max(0, Math.min(total, Math.floor(scoreValue))) : 0;
  const percentage = Math.round((score / total) * 100);

  return <main className="student-dashboard"><aside className="student-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Student portal</small></span></Link><p className="student-nav-label">LEARNING SPACE</p><nav aria-label="Student navigation"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Announcements</Link><Link href="/app/courses"><PortalIcon name="courses"/>My courses</Link><Link href="/app/exams" className="student-nav-active"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile" className="student-nav-link"><PortalIcon name="profile"/>Profile</Link></nav><StudentAccountBadge fullName={context?.profile.full_name} connected={Boolean(context)} /></aside>
    <section className="student-main"><header className="student-topbar"><div className="student-breadcrumb"><Link href="/app">Student portal</Link><span>/</span><Link href="/app/exams">Exams</Link><span>/</span>Practice result</div><Link className="student-public-link" href="/app/exams">Back to exams <span aria-hidden="true">&gt;</span></Link></header><div className="student-content exam-result-content"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Practice preview</strong> - this score is temporary and was not saved to your account.</p></div><section className="exam-result-card"><div className="result-complete-icon"><PortalIcon name="certificates"/></div><p className="home-eyebrow">PRACTICE COMPLETE</p><h1>Your result</h1><p className="result-subtitle">Web foundations quick check</p><div className="result-score-layout"><div className="result-score-ring" style={{ "--score-angle": `${percentage * 3.6}deg` } as CSSProperties}><div><strong>{percentage}%</strong><span>practice score</span></div></div><div className="result-score-detail"><span className="result-score-fraction">{score} <small>of</small> {total}</span><strong>sample questions correct</strong><p>This is a local practice result to help you try the exam flow. It is not official and is not part of your exam history.</p></div></div><div className="result-action-row"><Link className="home-button primary" href="/app/exams/sample-exam/attempt">Try again <span aria-hidden="true">&gt;</span></Link><Link className="home-button secondary" href="/app/exams">Return to exams</Link></div></section><div className="result-learning-note"><span className="result-note-icon">i</span><div><strong>Use this as a learning check.</strong><p>Review the course outline and revisit any topic you want to practise again.</p></div><Link href="/app/courses/full-stack-web-foundations">Review course path <span aria-hidden="true">&gt;</span></Link></div><footer className="student-footer"><span>Practice result only - not saved or shared.</span><Link href="/app/exams">Back to Exams</Link></footer></div></section><nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Updates</Link><Link href="/app/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile"><PortalIcon name="profile"/>Profile</Link></nav></main>;
}
