import Link from "next/link";
import { Suspense } from "react";
import { PortalIcon } from "@/components/portal-icon";
import { AdminWorkspaceShell } from "@/components/admin-workspace-shell";
import { requireActiveAdmin } from "@/lib/auth/guards";

export const instant = false;

export default function AdminExamResultsPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div className="admin-section-loading">Loading exam results...</div>}><AdminExamResultsContent params={params}/></Suspense>;
}

async function AdminExamResultsContent({ params }: { params: Promise<{ id: string }> }) {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (configured) await requireActiveAdmin();
  const { id } = await params;
  void id;

  return <AdminWorkspaceShell active="exams" title="Exam results"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - result records and score calculations are not connected.</p></div><div className="admin-detail-breadcrumb"><Link href="/admin/exams">Exams</Link><span>/</span><Link href="/admin/exams/preview">Exam details</Link><span>/</span>Results</div><section className="admin-section-hero"><div><p className="home-eyebrow">RESULTS REVIEW</p><h1>Exam results</h1><p>Review submitted attempts after assessment records are connected.</p></div><span className="admin-welcome-mark"><PortalIcon name="certificates"/></span></section><section className="admin-results-summary"><article><span>Submitted attempts</span><strong>Unavailable</strong></article><article><span>Average score</span><strong>Unavailable</strong></article><article><span>Pending review</span><strong>Unavailable</strong></article></section><section className="admin-results-empty"><span className="admin-record-empty-icon"><PortalIcon name="exams"/></span><div><span className="admin-record-status">NO RESULT RECORDS</span><h2>No learner results to review.</h2><p>Scores, submission times, and review status will appear here after official exam attempts are connected.</p><div className="admin-results-actions"><button type="button" disabled>Export results</button><button type="button" disabled>Publish results</button></div></div></section><div className="admin-results-privacy"><strong>Result privacy</strong><p>Student scores should only be shown to authorized staff and the learner attached to the attempt.</p></div><footer className="student-footer"><span>No score was calculated, exported, or published.</span><Link href="/admin/exams/preview">Back to exam details</Link></footer></AdminWorkspaceShell>;
}
