import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PortalIcon } from "@/components/portal-icon";
import { AdminWorkspaceShell } from "@/components/admin-workspace-shell";
import { requireActiveAdmin } from "@/lib/auth/guards";
import { UpdateExamForm } from "@/app/admin/exams/exam-forms";

export const instant = false;

export default function AdminExamDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div className="admin-section-loading">Loading exam details...</div>}><AdminExamDetailsContent params={params}/></Suspense>;
}

async function AdminExamDetailsContent({ params }: { params: Promise<{ id: string }> }) {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const { id } = await params;
  if (configured && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    const { supabase } = await requireActiveAdmin();
    const { data: exam, error } = await supabase.from("academy_exams").select("id, title, description, instructions, schedule_note, total_marks, status, updated_at").eq("id", id).maybeSingle();
    if (error || !exam) notFound();
    const { count } = await supabase.from("academy_exam_results").select("id", { count: "exact", head: true }).eq("exam_id", id);
    return <AdminWorkspaceShell active="exams" title="Exam details"><div className="admin-detail-breadcrumb"><Link href="/admin/exams">Exams</Link><span>/</span>{exam.title}</div><section className="admin-section-hero"><div><p className="home-eyebrow">ASSESSMENT RECORD</p><h1>{exam.title}</h1><p>{exam.description || "Admin-managed assessment notice and score total."}</p></div><span className="admin-welcome-mark"><PortalIcon name="exams"/></span></section>
      <section className="admin-section-status-grid" aria-label="Exam status"><article><span>Publication</span><strong>{exam.status}</strong></article><article><span>Maximum marks</span><strong>{exam.total_marks}</strong></article><article><span>Recorded results</span><strong>{count ?? 0}</strong></article></section>
      <section className="admin-detail-panel admin-exam-detail-panel"><div className="teacher-section-heading"><div><p className="home-eyebrow">EXAM SETUP</p><h2>Exam details</h2></div><div className="admin-exam-related-links"><Link href={`/admin/exams/${exam.id}/import`}>Question bank <span aria-hidden="true">&gt;</span></Link><Link href={`/admin/exams/${exam.id}/results`}>Manage results <span aria-hidden="true">&gt;</span></Link></div></div><UpdateExamForm exam={exam}/></section>
      <section className="admin-detail-panel admin-exam-detail-panel"><p className="home-eyebrow">STUDENT-FACING INFORMATION</p><h2>Schedule</h2><p>{exam.schedule_note || "No schedule information has been added."}</p><h2>Instructions</h2><p className="admin-exam-instructions">{exam.instructions || "No exam instructions have been added."}</p></section>
      <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Assessment delivery</strong> - this record publishes instructions and results. It does not launch a timed attempt or collect answers.</p></div><footer className="student-footer"><span>Updates are recorded in the admin activity log.</span><Link href="/admin/exams">Back to exams</Link></footer>
    </AdminWorkspaceShell>;
  }
  if (configured && id !== "preview") notFound();
  if (configured) await requireActiveAdmin();

  return <AdminWorkspaceShell active="exams" title="Exam details"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - no connected admin exam record matches this page.</p></div><section className="admin-section-hero"><div><p className="home-eyebrow">ASSESSMENT WORKSPACE</p><h1>Exam details</h1><p>Review exam setup, question bank, schedule, and result status.</p></div><span className="admin-welcome-mark"><PortalIcon name="exams"/></span></section><section className="admin-exam-status-row"><span className="admin-record-status">NO EXAM RECORD</span><span>Schedule unavailable</span><span>Questions unavailable</span><span>Results unavailable</span></section><section className="admin-exam-detail-empty"><span className="admin-record-empty-icon"><PortalIcon name="exams"/></span><div><h2>Exam setup is not connected.</h2><p>Exam title, course assignment, timing, and publication status will appear after an admin assessment record is available.</p><div className="admin-exam-action-links"><Link href="/admin/exams/preview/import"><PortalIcon name="courses"/>Import questions <span aria-hidden="true">&gt;</span></Link><Link href="/admin/exams/preview/results"><PortalIcon name="certificates"/>Review results <span aria-hidden="true">&gt;</span></Link></div></div></section><div className="admin-exam-side-cards"><article><strong>Exam instructions</strong><p>Student rules and attempt settings are not connected.</p></article><article><strong>Question bank</strong><p>No imported or authored questions are available.</p></article><article><strong>Publication</strong><p>Nothing has been scheduled or published.</p></article></div><footer className="student-footer"><span>No exam record was created or changed.</span><Link href="/admin/exams">Back to exams</Link></footer></AdminWorkspaceShell>;
}
