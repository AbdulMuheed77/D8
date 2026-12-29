import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PortalIcon } from "@/components/portal-icon";
import { AdminWorkspaceShell } from "@/components/admin-workspace-shell";
import { requireActiveAdmin } from "@/lib/auth/guards";
import { RecordExamResultForm, UpdateExamResultForm } from "@/app/admin/exams/exam-forms";

export const instant = false;

export default function AdminExamResultsPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div className="admin-section-loading">Loading exam results...</div>}><AdminExamResultsContent params={params}/></Suspense>;
}

async function AdminExamResultsContent({ params }: { params: Promise<{ id: string }> }) {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const { id } = await params;
  if (configured && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    const { supabase } = await requireActiveAdmin();
    const [{ data: exam, error: examError }, { data: results, error: resultError }, { data: students }, { data: attempts, error: attemptError }] = await Promise.all([
      supabase.from("academy_exams").select("id, title, total_marks, status").eq("id", id).maybeSingle(),
      supabase.from("academy_exam_results").select("id, student_id, score, status, remarks, published_at, updated_at").eq("exam_id", id).order("updated_at", { ascending: false }).limit(500),
      supabase.from("profiles").select("id, full_name, student_number").eq("role", "student").eq("status", "active").eq("is_onboarded", true).order("full_name").limit(500),
      supabase.from("academy_exam_attempts").select("id, student_id, status, score, passed, started_at, submitted_at").eq("exam_id", id).order("started_at", { ascending: false }).limit(500),
    ]);
    if (examError || !exam) notFound();
    const studentsById = new Map((students ?? []).map((student) => [student.id, student]));
    const attemptStudentIds = [...new Set((attempts ?? []).map((attempt) => attempt.student_id))];
    const { data: attemptStudents, error: attemptStudentError } = attemptStudentIds.length
      ? await supabase.from("profiles").select("id, full_name, student_number").eq("role", "student").in("id", attemptStudentIds)
      : { data: [], error: null };
    const attemptStudentsById = new Map((attemptStudents ?? []).map((student) => [student.id, student]));
    const publishedCount = (results ?? []).filter((result) => result.status === "published").length;
    return <AdminWorkspaceShell active="exams" title="Exam results"><div className="admin-detail-breadcrumb"><Link href="/admin/exams">Exams</Link><span>/</span><Link href={`/admin/exams/${exam.id}`}>{exam.title}</Link><span>/</span>Results</div>
      <section className="admin-section-hero"><div><p className="home-eyebrow">RESULTS REVIEW</p><h1>{exam.title} results</h1><p>Admin-entered marks out of {exam.total_marks}. Only published results are visible to the corresponding student.</p></div><span className="admin-welcome-mark"><PortalIcon name="certificates"/></span></section>
      <section className="admin-results-summary"><article><span>Recorded manual results</span><strong>{resultError ? "Unavailable" : results?.length ?? 0}</strong></article><article><span>Published manual results</span><strong>{resultError ? "Unavailable" : publishedCount}</strong></article><article><span>Timed attempts</span><strong>{attemptError ? "Unavailable" : attempts?.length ?? 0}</strong></article><article><span>Exam state</span><strong>{exam.status}</strong></article></section>
      <section className="admin-detail-panel admin-exam-detail-panel"><div className="teacher-section-heading"><div><p className="home-eyebrow">SERVER-SCORED SUBMISSIONS</p><h2>Timed attempt scores</h2><p>Scores and pass status are calculated by the exam service. This review does not expose answer selections or the answer key.</p></div></div>
        {attemptError || attemptStudentError ? <p className="admin-payment-empty" role="alert">Timed attempt summaries could not load. Refresh and retry.</p> : !attempts?.length ? <p className="admin-payment-empty">No timed attempts have been submitted for this exam.</p> : <div className="admin-student-table-wrap"><table className="admin-student-table admin-payment-table"><thead><tr><th>Student</th><th>Attempt state</th><th>Submitted</th><th>Score</th><th>Outcome</th></tr></thead><tbody>{attempts.map((attempt) => { const student = attemptStudentsById.get(attempt.student_id); return <tr key={attempt.id}><td><strong>{student?.full_name || "Student account"}</strong><small>{student?.student_number || "Student number unavailable"}</small></td><td>{attempt.status.replaceAll("_", " ")}</td><td>{attempt.submitted_at ? <time dateTime={attempt.submitted_at}>{new Intl.DateTimeFormat("en-PK", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" }).format(new Date(attempt.submitted_at))}</time> : "Not submitted"}</td><td>{attempt.score === null ? "—" : `${attempt.score} / ${exam.total_marks}`}</td><td>{attempt.passed === null ? "—" : attempt.passed ? "Pass" : "Below pass mark"}</td></tr>; })}</tbody></table></div>}
      </section>
      <RecordExamResultForm examId={exam.id} examStatus={exam.status} students={students ?? []}/>
      {resultError ? <section className="admin-setting-card" role="alert"><h2>Results could not load</h2><p>Refresh and retry.</p></section> : !results?.length ? <section className="admin-results-empty"><span className="admin-record-empty-icon"><PortalIcon name="exams"/></span><div><span className="admin-record-status">NO RESULT RECORDS</span><h2>No results recorded yet.</h2><p>Scores are entered by an admin after the assessment.</p></div></section> : <section className="admin-exam-result-list" aria-label="Exam results">{results.map((result) => { const student = studentsById.get(result.student_id); return <article className="admin-exam-result-card" key={result.id}><div className="admin-exam-result-heading"><div><p className="home-eyebrow">{student?.student_number || "Student record"}</p><h2>{student?.full_name || "Student account"}</h2></div><span className={`admin-account-status is-${result.status === "published" ? "active" : "pending"}`}>{result.status}</span></div><UpdateExamResultForm result={result} examId={exam.id} totalMarks={Number(exam.total_marks)} examStatus={exam.status}/></article>; })}</section>}
      <footer className="student-footer"><span>Result edits and publication changes are recorded in the admin activity log.</span><Link href={`/admin/exams/${exam.id}`}>Back to exam</Link></footer>
    </AdminWorkspaceShell>;
  }
  if (configured && id !== "preview") notFound();
  if (configured) await requireActiveAdmin();

  return <AdminWorkspaceShell active="exams" title="Exam results"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - result records and score calculations are not connected.</p></div><div className="admin-detail-breadcrumb"><Link href="/admin/exams">Exams</Link><span>/</span><Link href="/admin/exams/preview">Exam details</Link><span>/</span>Results</div><section className="admin-section-hero"><div><p className="home-eyebrow">RESULTS REVIEW</p><h1>Exam results</h1><p>Review submitted attempts after assessment records are connected.</p></div><span className="admin-welcome-mark"><PortalIcon name="certificates"/></span></section><section className="admin-results-summary"><article><span>Submitted attempts</span><strong>Unavailable</strong></article><article><span>Average score</span><strong>Unavailable</strong></article><article><span>Pending review</span><strong>Unavailable</strong></article></section><section className="admin-results-empty"><span className="admin-record-empty-icon"><PortalIcon name="exams"/></span><div><span className="admin-record-status">NO RESULT RECORDS</span><h2>No learner results to review.</h2><p>Scores, submission times, and review status will appear here after official exam attempts are connected.</p><div className="admin-results-actions"><button type="button" disabled>Export results</button><button type="button" disabled>Publish results</button></div></div></section><div className="admin-results-privacy"><strong>Result privacy</strong><p>Student scores should only be shown to authorized staff and the learner attached to the attempt.</p></div><footer className="student-footer"><span>No score was calculated, exported, or published.</span><Link href="/admin/exams/preview">Back to exam details</Link></footer></AdminWorkspaceShell>;
}
