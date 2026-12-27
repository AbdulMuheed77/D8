import Link from "next/link";
import { Suspense } from "react";
import { PortalIcon } from "@/components/portal-icon";
import { AdminWorkspaceShell } from "@/components/admin-workspace-shell";
import { requireActiveAdmin } from "@/lib/auth/guards";

export const instant = false;

export default function AdminStudentDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div className="admin-section-loading">Loading student details...</div>}><AdminStudentDetailsContent params={params}/></Suspense>;
}

async function AdminStudentDetailsContent({ params }: { params: Promise<{ id: string }> }) {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (configured) await requireActiveAdmin();
  const { id } = await params;
  void id;

  return <AdminWorkspaceShell active="students" title="Student details"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - student profile and course access records are not connected.</p></div><div className="admin-detail-breadcrumb"><Link href="/admin/students">Students</Link><span>/</span>Student detail</div><section className="admin-student-detail-hero"><span className="admin-student-avatar"><PortalIcon name="profile"/></span><div><p className="home-eyebrow">STUDENT RECORD</p><h1>Student details unavailable.</h1><p>No connected student profile matches this preview. Personal information and access status are not shown.</p></div><span className="admin-record-status">NO RECORD</span></section><div className="admin-student-detail-grid"><section className="admin-detail-panel"><div className="teacher-section-heading"><div><p className="home-eyebrow">ACCOUNT INFORMATION</p><h2>Profile details</h2></div><span className="teacher-unavailable-pill">Unavailable</span></div><dl className="admin-student-detail-list"><div><dt>Student name</dt><dd>Not connected</dd></div><div><dt>Email address</dt><dd>Not connected</dd></div><div><dt>Account status</dt><dd>Not connected</dd></div><div><dt>Registered devices</dt><dd>Not connected</dd></div></dl></section><section className="admin-detail-panel"><div className="teacher-section-heading"><div><p className="home-eyebrow">LEARNING RECORD</p><h2>Course activity</h2></div><span className="teacher-unavailable-pill">Unavailable</span></div><div className="admin-student-learning-empty"><span className="admin-record-empty-icon"><PortalIcon name="courses"/></span><p>Course enrolment, exam attempts, and certificates will appear after verified student records are connected.</p></div></section></div><section className="admin-student-actions"><span>Admin actions are disabled because this is an empty record preview.</span><button type="button" disabled>Update access</button><button type="button" disabled>Review device request</button></section><footer className="student-footer"><span>No student data was accessed or changed.</span><Link href="/admin/students">Back to students</Link></footer></AdminWorkspaceShell>;
}
