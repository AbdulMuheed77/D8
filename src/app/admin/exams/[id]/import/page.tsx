import Link from "next/link";
import { Suspense } from "react";
import { AdminWorkspaceShell } from "@/components/admin-workspace-shell";
import { AdminQuestionImportPreview } from "@/components/admin-question-import-preview";
import { requireActiveAdmin } from "@/lib/auth/guards";

export const instant = false;

export default function AdminExamImportPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div className="admin-section-loading">Loading question import...</div>}><AdminExamImportContent params={params}/></Suspense>;
}

async function AdminExamImportContent({ params }: { params: Promise<{ id: string }> }) {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (configured) await requireActiveAdmin();
  const { id } = await params;
  void id;

  return <AdminWorkspaceShell active="exams" title="Import questions"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Preview only</strong> - question files cannot be uploaded or imported because exam records are not connected.</p></div><div className="admin-detail-breadcrumb"><Link href="/admin/exams">Exams</Link><span>/</span><Link href="/admin/exams/preview">Exam details</Link><span>/</span>Import questions</div><section className="admin-section-hero"><div><p className="home-eyebrow">QUESTION BANK</p><h1>Import questions</h1><p>Choose a structured question file to preview the import workflow.</p></div><span className="admin-welcome-mark"><span className="admin-file-symbol">CSV</span></span></section><div className="admin-import-layout"><section className="admin-import-card"><div className="teacher-section-heading"><div><p className="home-eyebrow">UPLOAD SOURCE</p><h2>Select a question file</h2></div><span className="teacher-unavailable-pill">Not connected</span></div><AdminQuestionImportPreview/></section><aside className="admin-import-guide"><p className="home-eyebrow">IMPORT CHECKLIST</p><h2>Review before adding questions.</h2><ol><li><span>01</span>Use one question per row.</li><li><span>02</span>Include the prompt, answer choices, and correct answer.</li><li><span>03</span>Check the course and exam before publishing.</li></ol><p>Column mapping and validation are unavailable in this preview.</p></aside></div><footer className="student-footer"><span>The selected file stays in your browser and is not sent.</span><Link href="/admin/exams/preview">Back to exam details</Link></footer></AdminWorkspaceShell>;
}
