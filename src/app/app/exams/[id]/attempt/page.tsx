import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireActiveStudent } from "@/lib/auth/guards";
import { PortalIcon } from "@/components/portal-icon";
import { StudentAccountBadge } from "@/components/student-account-badge";
import { PracticeAttempt } from "../../practice-attempt";
import { TimedExamAttempt } from "./timed-exam-attempt";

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
  if (id !== "sample-exam") {
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) notFound();
    return <LiveTimedExamPage id={id}/>;
  }
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const context = configured ? await requireActiveStudent() : null;

  return <main className="student-dashboard"><aside className="student-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Student portal</small></span></Link><p className="student-nav-label">LEARNING SPACE</p><nav aria-label="Student navigation"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Announcements</Link><Link href="/app/courses"><PortalIcon name="courses"/>My courses</Link><Link href="/app/exams" className="student-nav-active"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile" className="student-nav-link"><PortalIcon name="profile"/>Profile</Link></nav><StudentAccountBadge fullName={context?.profile.full_name} connected={Boolean(context)} /></aside>
    <section className="student-main"><header className="student-topbar"><div className="student-breadcrumb"><Link href="/app">Student portal</Link><span>/</span><Link href="/app/exams">Exams</Link><span>/</span>Practice attempt</div><Link className="student-public-link" href="/app/exams/sample-exam">Review rules <span aria-hidden="true">&gt;</span></Link></header><div className="student-content exam-attempt-content"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Practice preview</strong> - sample only. Nothing here is an official assessment or saved result.</p></div><div className="attempt-page-heading"><div><p className="home-eyebrow">WEB FOUNDATIONS QUICK CHECK</p><h1>Practice attempt</h1><p>Answer each sample question, then finish to see your local score.</p></div><span className="attempt-demo-pill">3 minute demo timer</span></div><PracticeAttempt/><div className="attempt-exit-note"><span>Practice only</span><p>Leaving this page ends the practice preview. Answers are not saved to your account.</p><Link href="/app/exams">Exit practice</Link></div><footer className="student-footer"><span>Practice questions are examples, not official exam content.</span><Link href="/app/exams">Back to Exams</Link></footer></div></section><nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Updates</Link><Link href="/app/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile"><PortalIcon name="profile"/>Profile</Link></nav></main>;
}

async function LiveTimedExamPage({ id }: { id: string }) {
  const context = await requireActiveStudent();
  const [{ data: exam, error: examError }, { data: assignment, error: assignmentError }, { data: attempts, error: attemptError }] = await Promise.all([
    context.supabase.from("academy_exams").select("id, title, description, instructions, schedule_note, status, total_marks, opens_at, closes_at, attempts_allowed").eq("id", id).maybeSingle(),
    context.supabase.from("academy_exam_assignments").select("id, extra_time_seconds").eq("exam_id", id).eq("student_id", context.user.id).maybeSingle(),
    context.supabase.from("academy_exam_attempts").select("id, status, score, passed, started_at, submitted_at").eq("exam_id", id).eq("student_id", context.user.id).order("started_at", { ascending: false }).limit(10),
  ]);
  if (examError || !exam) notFound();
  if (exam.status === "scheduled" && (assignmentError || !assignment)) notFound();
  const attemptRows = attempts ?? [];
  const activeAttempt = attemptRows.find((attempt) => attempt.status === "in_progress");
  const attemptsRemaining = Math.max(0, Number(exam.attempts_allowed) - attemptRows.length);
  const formatTime = (value: string | null) => value ? new Intl.DateTimeFormat("en-PK", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "Not set";
  const canStart = (Boolean(activeAttempt) && Boolean(assignment)) || (exam.status === "scheduled" && Boolean(assignment) && attemptsRemaining > 0);

  return <main className="student-dashboard"><aside className="student-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Student portal</small></span></Link><p className="student-nav-label">LEARNING SPACE</p><nav aria-label="Student navigation"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Announcements</Link><Link href="/app/courses"><PortalIcon name="courses"/>My courses</Link><Link href="/app/exams" className="student-nav-active"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile" className="student-nav-link"><PortalIcon name="profile"/>Profile</Link></nav><StudentAccountBadge fullName={context.profile.full_name} connected/></aside>
    <section className="student-main"><header className="student-topbar"><div className="student-breadcrumb"><Link href="/app">Student portal</Link><span>/</span><Link href="/app/exams">Exams</Link><span>/</span>Timed attempt</div><Link className="student-public-link" href={`/app/exams/${exam.id}`}>Exam details <span aria-hidden="true">&gt;</span></Link></header><div className="student-content exam-attempt-content">
      <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Secure timed assessment</strong> - the server controls the current question, timer, answer key, and score.</p></div>
      <div className="attempt-page-heading"><div><p className="home-eyebrow">{exam.status === "scheduled" ? "ASSIGNED EXAM" : "EXAM HISTORY"}</p><h1>{exam.title}</h1><p>{exam.description || "Follow the exam instructions and submit each answer before its time limit."}</p></div><span className="attempt-demo-pill">{exam.total_marks} maximum marks</span></div>
      <section className="exam-rules-card live-attempt-rules"><p className="home-eyebrow">EXAM INSTRUCTIONS</p><h2>Before you begin</h2><p className="live-exam-instructions">{exam.instructions || "No additional instructions were provided."}</p><dl><div><dt>Opens</dt><dd>{formatTime(exam.opens_at)}</dd></div><div><dt>Closes</dt><dd>{formatTime(exam.closes_at)}</dd></div><div><dt>Attempts remaining</dt><dd>{attemptsRemaining}</dd></div><div><dt>Extra time</dt><dd>{assignment?.extra_time_seconds ?? 0} seconds per question</dd></div></dl></section>
      {attemptError && <p className="form-error" role="alert">Attempt history could not load. Refresh and retry.</p>}
      {canStart ? <TimedExamAttempt examId={exam.id} title={exam.title}/> : exam.status === "scheduled" ? <div className="timed-attempt-card"><h2>{attemptsRemaining === 0 ? "No attempts remain" : "Attempt cannot start"}</h2><p>The secure exam service will check the schedule window when you begin. If the schedule should be open now, contact the academy.</p></div> : <div className="timed-attempt-card"><h2>No live attempt is available</h2><p>{attemptRows.length ? "Your attempt history remains available from exam details." : "This assessment is not open for a new attempt."}</p></div>}
      {attemptRows.length > 0 && <section className="admin-detail-panel admin-exam-detail-panel"><p className="home-eyebrow">YOUR ATTEMPTS</p>{attemptRows.map((attempt) => <p key={attempt.id}><strong>{attempt.status}</strong>{attempt.score !== null ? ` · ${attempt.score} / ${exam.total_marks} · ${attempt.passed ? "Pass" : "Below pass mark"}` : " · In progress"}{attempt.status !== "in_progress" && <> <Link href={`/app/exams/${exam.id}/result?attempt=${attempt.id}`}>View score</Link></>}</p>)}</section>}
      <footer className="student-footer"><span>Keep this page open while you answer. A short connection grace period is included.</span><Link href={`/app/exams/${exam.id}`}>Back to exam details</Link></footer>
    </div></section><nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Updates</Link><Link href="/app/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile"><PortalIcon name="profile"/>Profile</Link></nav></main>;
}
