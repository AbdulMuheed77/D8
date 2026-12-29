import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { requireActiveStudent } from "@/lib/auth/guards";
import { PortalIcon } from "@/components/portal-icon";
import { StudentAccountBadge } from "@/components/student-account-badge";

export function generateStaticParams() {
  return [{ id: "sample-exam" }];
}

export const instant = false;

export default async function ExamDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

  if (id === "sample-exam") {
    const context = configured ? await requireActiveStudent() : null;
    return <StudentPortalShell fullName={context?.profile.full_name} connected={Boolean(context)}>
      <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Practice preview</strong> - this is a sample assessment. It is not scheduled, graded, or saved as a real exam.</p></div>
      <Link className="student-back-link" href="/app/exams">&lt; Back to exams</Link>
      <section className="exam-detail-hero"><div className="exam-detail-icon"><PortalIcon name="exams"/></div><p className="home-eyebrow">SAMPLE PRACTICE</p><h1>Web foundations quick check</h1><p>Try a short set of questions about semantic HTML and responsive layouts.</p><div className="exam-detail-facts"><span>3 questions</span><span>3 minute demo timer</span><span>Practice only</span></div></section>
      <section className="exam-details-grid"><article className="exam-rules-card"><p className="home-eyebrow">BEFORE YOU START</p><h2>Know how this preview works.</h2><div className="exam-rule-list"><div><span>01</span><p>Choose one answer for each sample multiple-choice question.</p></div><div><span>02</span><p>Use Previous and Next to move through the questions.</p></div><div><span>03</span><p>The demo timer ends the practice after three minutes.</p></div><div><span>04</span><p>Your answers and practice score stay in this browser page only.</p></div></div><Link className="home-button primary exam-start-link" href="/app/exams/sample-exam/attempt">Start practice preview <span aria-hidden="true">&gt;</span></Link></article><aside className="exam-detail-aside"><span className="exam-aside-symbol"><PortalIcon name="courses"/></span><p className="home-eyebrow">COURSE CONTEXT</p><h2>Web foundations</h2><p>This practice preview is based on introductory topics from the Full-Stack Web Foundations course.</p><Link href="/app/courses/full-stack-web-foundations">Review the course path <span aria-hidden="true">&gt;</span></Link></aside></section>
      <footer className="student-footer"><span>Sample questions only; this is not an official assessment.</span><Link href="/app/exams">Return to Exams</Link></footer>
    </StudentPortalShell>;
  }

  if (!configured || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) notFound();
  const context = await requireActiveStudent();
  const [{ data: exam, error: examError }, { data: result, error: resultError }, { data: assignments, error: assignmentError }, { data: attempts, error: attemptError }] = await Promise.all([
    context.supabase.from("academy_exams").select("id, title, description, instructions, schedule_note, total_marks, status, updated_at, opens_at, closes_at, attempts_allowed, cooldown_seconds, pass_mark").eq("id", id).maybeSingle(),
    context.supabase.from("academy_exam_results").select("id, score, status, remarks, published_at").eq("exam_id", id).eq("student_id", context.user.id).eq("status", "published").maybeSingle(),
    context.supabase.from("academy_exam_assignments").select("id, extra_time_seconds").eq("exam_id", id).eq("student_id", context.user.id).maybeSingle(),
    context.supabase.from("academy_exam_attempts").select("id, status, score, passed, started_at, submitted_at").eq("exam_id", id).eq("student_id", context.user.id).order("started_at", { ascending: false }).limit(10),
  ]);
  if (examError || !exam) notFound();
  if (exam.status === "scheduled" && (assignmentError || !assignments)) notFound();
  const attemptRows = attempts ?? [];
  const activeAttempt = attemptRows.find((attempt) => attempt.status === "in_progress");
  const attemptsRemaining = Math.max(0, Number(exam.attempts_allowed) - attemptRows.length);
  const canStartAttempt = (Boolean(activeAttempt) && Boolean(assignments)) || (exam.status === "scheduled" && Boolean(assignments) && attemptsRemaining > 0);

  return <StudentPortalShell fullName={context.profile.full_name} connected>
    <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Assigned assessment</strong> - your account is assigned to this exam. Question content is delivered one question at a time from the secured exam service.</p></div>
    <Link className="student-back-link" href="/app/exams">&lt; Back to exams</Link>
    <section className="exam-detail-hero live-exam-detail-hero"><div className="exam-detail-icon"><PortalIcon name="exams"/></div><p className="home-eyebrow">{exam.status === "completed" ? "COMPLETED ASSESSMENT" : "SCHEDULED ASSESSMENT"}</p><h1>{exam.title}</h1><p>{exam.description || "Review the schedule and instructions for this assessment."}</p><div className="exam-detail-facts"><span>{exam.status === "completed" ? "Completed" : "Scheduled"}</span><span>Maximum marks {exam.total_marks}</span>{exam.schedule_note && <span>{exam.schedule_note}</span>}{exam.status === "scheduled" && <span>{attemptsRemaining} attempt{attemptsRemaining === 1 ? "" : "s"} remaining</span>}</div></section>
    <section className="exam-details-grid"><article className="exam-rules-card"><p className="home-eyebrow">EXAM INSTRUCTIONS</p><h2>Review before the assessment.</h2><p className="live-exam-instructions">{exam.instructions || "The academy has not added additional instructions."}</p>{canStartAttempt && <Link className="home-button primary exam-start-link" href={`/app/exams/${exam.id}/attempt`}>{activeAttempt ? "Resume your attempt" : "Start timed exam"} <span aria-hidden="true">&gt;</span></Link>}{exam.status === "scheduled" && !canStartAttempt && <p className="live-exam-result-pending">{attemptError ? "Attempt status could not be checked. Refresh this page." : !assignments ? "This exam is not assigned to your account." : attemptsRemaining === 0 ? "No attempts remain." : "The attempt is unavailable."}</p>}{exam.status === "completed" && result && <Link className="home-button primary exam-start-link" href={`/app/exams/${exam.id}/result`}>View your published result <span aria-hidden="true">&gt;</span></Link>}{exam.status === "completed" && !result && <p className="live-exam-result-pending">No result has been published to your account yet.</p>}</article><aside className="exam-detail-aside"><span className="exam-aside-symbol"><PortalIcon name="certificates"/></span><p className="home-eyebrow">YOUR RESULT</p>{resultError || attemptError ? <><h2>Result unavailable</h2><p>Refresh this page to check your result.</p></> : result ? <><h2>{result.score} / {exam.total_marks}</h2><p>Your result was published for this account.{result.remarks ? ` ${result.remarks}` : ""}</p></> : activeAttempt ? <><h2>Attempt in progress</h2><p>Return to the current question to continue.</p></> : attemptRows.some((attempt) => attempt.status !== "in_progress") ? <><h2>{attemptRows[0]?.score ?? "Submitted"} / {exam.total_marks}</h2><p>Your timed attempt has been scored by the exam service.</p></> : <><h2>{exam.status === "completed" ? "Pending publication" : "Not available yet"}</h2><p>Only your assigned exam and published results are shown here.</p></>}</aside></section>
    <footer className="student-footer"><span>Results are visible only to the student account they belong to.</span><Link href="/app/exams">Return to Exams</Link></footer>
  </StudentPortalShell>;
}

function StudentPortalShell({ children, fullName, connected }: { children: ReactNode; fullName?: string | null; connected: boolean }) {
  return <main className="student-dashboard"><aside className="student-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Student portal</small></span></Link><p className="student-nav-label">LEARNING SPACE</p><nav aria-label="Student navigation"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Announcements</Link><Link href="/app/courses"><PortalIcon name="courses"/>My courses</Link><Link href="/app/exams" className="student-nav-active"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile" className="student-nav-link"><PortalIcon name="profile"/>Profile</Link></nav><StudentAccountBadge fullName={fullName} connected={connected}/></aside>
    <section className="student-main"><header className="student-topbar"><div className="student-breadcrumb"><Link href="/app">Student portal</Link><span>/</span><Link href="/app/exams">Exams</Link><span>/</span>Exam details</div><Link className="student-public-link" href="/app/exams">Back to exams <span aria-hidden="true">&gt;</span></Link></header><div className="student-content exam-detail-content">{children}</div></section><nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Updates</Link><Link href="/app/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile"><PortalIcon name="profile"/>Profile</Link></nav></main>;
}
