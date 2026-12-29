import Link from "next/link";
import { requireActiveStudent } from "@/lib/auth/guards";
import { PortalIcon } from "@/components/portal-icon";
import { StudentAccountBadge } from "@/components/student-account-badge";
import { PracticePreview } from "./practice-preview";

export const instant = false;

export default async function StudentExamsPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const context = configured ? await requireActiveStudent() : null;
  const [{ data: assignmentRows, error: assignmentError }, { data: resultRows, error: resultError }] = context
    ? await Promise.all([
      context.supabase.from("academy_exam_assignments").select("exam_id").eq("student_id", context.user.id).limit(200),
      context.supabase.from("academy_exam_results").select("id, exam_id, score, status, remarks")
        .eq("student_id", context.user.id).eq("status", "published").limit(200),
    ])
    : [{ data: null, error: null }, { data: null, error: null }];
  const accessIds = [...new Set([...(assignmentRows ?? []).map((assignment) => assignment.exam_id), ...(resultRows ?? []).map((result) => result.exam_id)])];
  const { data: examRows, error: examError } = context && accessIds.length
    ? await context.supabase.from("academy_exams").select("id, title, description, schedule_note, total_marks, status, updated_at")
      .in("id", accessIds).in("status", ["scheduled", "completed"]).order("updated_at", { ascending: false }).limit(200)
    : { data: [], error: null };
  const exams = examRows ?? [];
  const resultsByExam = new Map((resultRows ?? []).map((result) => [result.exam_id, result]));
  const upcoming = exams.filter((exam) => exam.status === "scheduled");
  const completed = exams.filter((exam) => exam.status === "completed");

  return <main className="student-dashboard"><aside className="student-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Student portal</small></span></Link><p className="student-nav-label">LEARNING SPACE</p><nav aria-label="Student navigation"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Announcements</Link><Link href="/app/courses"><PortalIcon name="courses"/>My courses</Link><Link href="/app/exams" className="student-nav-active"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile" className="student-nav-link"><PortalIcon name="profile"/>Profile</Link></nav><StudentAccountBadge fullName={context?.profile.full_name} connected={Boolean(context)} /></aside>
    <section className="student-main"><header className="student-topbar"><div className="student-breadcrumb"><Link href="/app">Student portal</Link><span>/</span>Exams</div><Link className="student-public-link" href="/app/courses">View course paths <span aria-hidden="true">&gt;</span></Link></header><div className="student-content exams-content">
      {!configured ? <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - connect Supabase to display assigned exams and published results.</p></div> : assignmentError ? <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Exam assignments could not load.</strong> Refresh and retry.</p></div> : <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Assigned assessments</strong> - scheduled exams appear after the academy assigns them to your account. Timed attempts resume on the same signed-in device session.</p></div>}
      <section className="exams-heading"><div><p className="home-eyebrow">YOUR ASSESSMENTS</p><h1>Exams</h1><p>Review assessment instructions, schedules, and results published for your account.</p></div><span className="exams-header-icon"><PortalIcon name="exams"/></span></section>
      {(examError || resultError) && <p className="admin-payment-empty" role="alert">Assessment records could not load. Refresh and retry.</p>}
      <nav className="exam-view-tabs" aria-label="Exam sections"><a className="active" href="#upcoming">Upcoming <span>{upcoming.length}</span></a><a href="#completed">Completed <span>{completed.length}</span></a></nav>
      <section className="exam-section" id="upcoming"><div className="exam-section-heading"><div><p className="home-eyebrow">SCHEDULED FOR STUDENTS</p><h2>Upcoming exams</h2></div><span className="exam-count">{configured ? `${upcoming.length} scheduled` : "Preview"}</span></div>{upcoming.length ? <div className="live-exam-grid">{upcoming.map((exam) => <Link className="live-exam-card" href={`/app/exams/${exam.id}`} key={exam.id}><span className="live-exam-status">Scheduled</span><h3>{exam.title}</h3><p>{exam.description || "Open the exam notice for instructions."}</p><dl><div><dt>Schedule</dt><dd>{exam.schedule_note || "Contact the academy"}</dd></div><div><dt>Maximum marks</dt><dd>{exam.total_marks}</dd></div></dl><span className="live-exam-open">Open exam notice <span aria-hidden="true">&gt;</span></span></Link>)}</div> : <div className="exam-empty"><div className="empty-exam-icon"><PortalIcon name="exams"/></div><h3>No upcoming exams to show</h3><p>Scheduled exam notices will appear here after the academy publishes one.</p><Link href="/app/courses">Review course paths <span aria-hidden="true">&gt;</span></Link></div>}</section>
      <section className="exam-section completed-exams" id="completed"><div className="exam-section-heading"><div><p className="home-eyebrow">YOUR HISTORY</p><h2>Completed exams</h2></div><span className="exam-count">{configured ? `${completed.length} completed` : "Preview"}</span></div>{completed.length ? <div className="live-exam-grid">{completed.map((exam) => { const result = resultsByExam.get(exam.id); return <Link className="live-exam-card" href={`/app/exams/${exam.id}`} key={exam.id}><span className="live-exam-status is-completed">Completed</span><h3>{exam.title}</h3><p>{exam.description || "Assessment details and any published result."}</p><dl><div><dt>Maximum marks</dt><dd>{exam.total_marks}</dd></div><div><dt>Your result</dt><dd>{result ? `${result.score} / ${exam.total_marks}` : "Not published yet"}</dd></div></dl>{result?.remarks && <p className="live-exam-result-note">{result.remarks}</p>}<span className="live-exam-open">Open exam record <span aria-hidden="true">&gt;</span></span></Link>; })}</div> : <div className="exam-empty compact"><div className="empty-exam-icon"><PortalIcon name="certificates"/></div><h3>No completed exams</h3><p>Completed assessment records will appear here.</p></div>}</section>
      {!configured && <div id="practice-preview"><PracticePreview/></div>}
      <div className="exam-help-strip"><span className="exam-help-mark">?</span><div><strong>Question attempts</strong><p>Interactive questions and automated scoring are still being set up. The practice preview is not an official assessment.</p></div><Link href="/contact">Ask the academy <span aria-hidden="true">&gt;</span></Link></div>
      <footer className="student-footer"><span>Scheduled exam notices are visible to active students until course enrolment targeting is connected.</span><Link href="/app">Back to overview</Link></footer>
    </div></section><nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Updates</Link><Link href="/app/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile"><PortalIcon name="profile"/>Profile</Link></nav></main>;
}
