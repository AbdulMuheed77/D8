import Link from "next/link";
import { Suspense } from "react";
import { PortalIcon } from "@/components/portal-icon";
import { AdminWorkspaceShell } from "@/components/admin-workspace-shell";
import { requireActiveAdmin } from "@/lib/auth/guards";

export const instant = false;

export default function AdminExamDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div className="admin-section-loading">Loading exam details...</div>}><AdminExamDetailsContent params={params}/></Suspense>;
}

async function AdminExamDetailsContent({ params }: { params: Promise<{ id: string }> }) {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (configured) await requireActiveAdmin();
  const { id } = await params;
  void id;

  return <AdminWorkspaceShell active="exams" title="Exam details"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - no connected admin exam record matches this page.</p></div><section className="admin-section-hero"><div><p className="home-eyebrow">ASSESSMENT WORKSPACE</p><h1>Exam details</h1><p>Review exam setup, question bank, schedule, and result status.</p></div><span className="admin-welcome-mark"><PortalIcon name="exams"/></span></section><section className="admin-exam-status-row"><span className="admin-record-status">NO EXAM RECORD</span><span>Schedule unavailable</span><span>Questions unavailable</span><span>Results unavailable</span></section><section className="admin-exam-detail-empty"><span className="admin-record-empty-icon"><PortalIcon name="exams"/></span><div><h2>Exam setup is not connected.</h2><p>Exam title, course assignment, timing, and publication status will appear after an admin assessment record is available.</p><div className="admin-exam-action-links"><Link href="/admin/exams/preview/import"><PortalIcon name="courses"/>Import questions <span aria-hidden="true">&gt;</span></Link><Link href="/admin/exams/preview/results"><PortalIcon name="certificates"/>Review results <span aria-hidden="true">&gt;</span></Link></div></div></section><div className="admin-exam-side-cards"><article><strong>Exam instructions</strong><p>Student rules and attempt settings are not connected.</p></article><article><strong>Question bank</strong><p>No imported or authored questions are available.</p></article><article><strong>Publication</strong><p>Nothing has been scheduled or published.</p></article></div><footer className="student-footer"><span>No exam record was created or changed.</span><Link href="/admin/exams">Back to exams</Link></footer></AdminWorkspaceShell>;
}
