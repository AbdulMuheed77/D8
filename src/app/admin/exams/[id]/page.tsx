import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PortalIcon } from "@/components/portal-icon";
import { AdminWorkspaceShell } from "@/components/admin-workspace-shell";
import { requireActiveAdmin } from "@/lib/auth/guards";
import { ExamAssignmentForm, UpdateExamForm } from "@/app/admin/exams/exam-forms";

export const instant = false;

export default function AdminExamDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div className="admin-section-loading">Loading exam details...</div>}><AdminExamDetailsContent params={params}/></Suspense>;
}

async function AdminExamDetailsContent({ params }: { params: Promise<{ id: string }> }) {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const { id } = await params;
  if (configured && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    const { supabase } = await requireActiveAdmin();
    const { data: exam, error } = await supabase.from("academy_exams").select("id, title, description, instructions, schedule_note, total_marks, status, updated_at, opens_at, closes_at, attempts_allowed, cooldown_seconds, pass_mark, shuffle_questions, shuffle_options, tab_switch_limit").eq("id", id).maybeSingle();
    if (error || !exam) notFound();
    const [{ count }, { data: assignments }, { data: attemptRows, count: attemptCount }, { data: studentRows }] = await Promise.all([
      supabase.from("academy_exam_results").select("id", { count: "exact", head: true }).eq("exam_id", id),
      supabase.from("academy_exam_assignments").select("id, student_id, extra_time_seconds, created_at").eq("exam_id", id).order("created_at", { ascending: false }).limit(200),
      supabase.from("academy_exam_attempts").select("id, status, score, passed, started_at, submitted_at", { count: "exact" }).eq("exam_id", id).order("started_at", { ascending: false }).limit(100),
      supabase.from("profiles").select("id, full_name, student_number").eq("role", "student").eq("status", "active").eq("is_onboarded", true).order("full_name").limit(500),
    ]);
    const assignedIds = new Set((assignments ?? []).map((assignment) => assignment.student_id));
    const unassignedStudents = (studentRows ?? []).filter((student) => !assignedIds.has(student.id));
    const assignedProfiles = (studentRows ?? []).filter((student) => assignedIds.has(student.id));
    const profileById = new Map(assignedProfiles.map((student) => [student.id, student]));
    return <AdminWorkspaceShell active="exams" title="Exam details"><div className="admin-detail-breadcrumb"><Link href="/admin/exams">Exams</Link><span>/</span>{exam.title}</div><section className="admin-section-hero"><div><p className="home-eyebrow">ASSESSMENT RECORD</p><h1>{exam.title}</h1><p>{exam.description || "Admin-managed assessment notice and score total."}</p></div><span className="admin-welcome-mark"><PortalIcon name="exams"/></span></section>
      <section className="admin-section-status-grid" aria-label="Exam status"><article><span>Publication</span><strong>{exam.status}</strong></article><article><span>Maximum marks</span><strong>{exam.total_marks}</strong></article><article><span>Assignments</span><strong>{assignments?.length ?? 0}</strong></article><article><span>Timed attempts</span><strong>{attemptCount ?? attemptRows?.length ?? 0}</strong></article><article><span>Manual results</span><strong>{count ?? 0}</strong></article></section>
      <section className="admin-detail-panel admin-exam-detail-panel"><div className="teacher-section-heading"><div><p className="home-eyebrow">EXAM SETUP</p><h2>Exam details</h2></div><div className="admin-exam-related-links"><Link href={`/admin/exams/${exam.id}/import`}>Question bank <span aria-hidden="true">&gt;</span></Link><Link href={`/admin/exams/${exam.id}/results`}>Manage results <span aria-hidden="true">&gt;</span></Link></div></div><UpdateExamForm exam={exam}/></section>
      <section className="admin-detail-panel admin-exam-detail-panel"><p className="home-eyebrow">STUDENT ACCESS</p><h2>Assign the exam</h2><p>Only active, onboarded students assigned here can start a scheduled attempt.</p>{exam.status === "draft" || exam.status === "scheduled" ? <ExamAssignmentForm examId={exam.id} students={unassignedStudents}/> : <p>Assignments are closed while this exam is {exam.status}.</p>}
        {assignments?.length ? <div className="admin-exam-assignment-list"><h3>Assigned students</h3>{assignments.map((assignment) => <p key={assignment.id}><strong>{profileById.get(assignment.student_id)?.full_name || "Student account"}</strong>{profileById.get(assignment.student_id)?.student_number ? ` · ${profileById.get(assignment.student_id)?.student_number}` : ""}<span>{assignment.extra_time_seconds}s extra per question</span></p>)}</div> : <p>No students are assigned yet.</p>}
      </section>
      <section className="admin-detail-panel admin-exam-detail-panel"><p className="home-eyebrow">STUDENT-FACING INFORMATION</p><h2>Schedule</h2><p>{exam.schedule_note || "No schedule information has been added."}</p><p>Pakistan time window {exam.opens_at ? new Intl.DateTimeFormat("en-PK", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" }).format(new Date(exam.opens_at)) : "not set"} to {exam.closes_at ? new Intl.DateTimeFormat("en-PK", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" }).format(new Date(exam.closes_at)) : "not set"}</p><h2>Instructions</h2><p className="admin-exam-instructions">{exam.instructions || "No exam instructions have been added."}</p></section>
      <section className="admin-detail-panel admin-exam-detail-panel"><p className="home-eyebrow">LATEST ATTEMPTS</p><h2>Timed attempt summary</h2>{attemptRows?.length ? <div className="admin-exam-attempt-list">{attemptRows.map((attempt) => <p key={attempt.id}><strong>{attempt.status}</strong><span>{attempt.submitted_at ? new Intl.DateTimeFormat("en-PK", { timeZone: "Asia/Karachi", dateStyle: "medium", timeStyle: "short" }).format(new Date(attempt.submitted_at)) : "In progress"}</span>{attempt.score !== null && <span>{attempt.score} marks · {attempt.passed ? "Pass" : "Not passed"}</span>}</p>)}</div> : <p>No timed attempts have been started.</p>}</section>
      <footer className="student-footer"><span>Question content and individual answers remain restricted.</span><Link href="/admin/exams">Back to exams</Link></footer>
    </AdminWorkspaceShell>;
  }
  if (configured && id !== "preview") notFound();
  if (configured) await requireActiveAdmin();

  return <AdminWorkspaceShell active="exams" title="Exam details"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - no connected admin exam record matches this page.</p></div><section className="admin-section-hero"><div><p className="home-eyebrow">ASSESSMENT WORKSPACE</p><h1>Exam details</h1><p>Review exam setup, question bank, schedule, and result status.</p></div><span className="admin-welcome-mark"><PortalIcon name="exams"/></span></section><section className="admin-exam-status-row"><span className="admin-record-status">NO EXAM RECORD</span><span>Schedule unavailable</span><span>Questions unavailable</span><span>Results unavailable</span></section><section className="admin-exam-detail-empty"><span className="admin-record-empty-icon"><PortalIcon name="exams"/></span><div><h2>Exam setup is not connected.</h2><p>Exam title, course assignment, timing, and publication status will appear after an admin assessment record is available.</p><div className="admin-exam-action-links"><Link href="/admin/exams/preview/import"><PortalIcon name="courses"/>Import questions <span aria-hidden="true">&gt;</span></Link><Link href="/admin/exams/preview/results"><PortalIcon name="certificates"/>Review results <span aria-hidden="true">&gt;</span></Link></div></div></section><div className="admin-exam-side-cards"><article><strong>Exam instructions</strong><p>Student rules and attempt settings are not connected.</p></article><article><strong>Question bank</strong><p>No imported or authored questions are available.</p></article><article><strong>Publication</strong><p>Nothing has been scheduled or published.</p></article></div><footer className="student-footer"><span>No exam record was created or changed.</span><Link href="/admin/exams">Back to exams</Link></footer></AdminWorkspaceShell>;
}
