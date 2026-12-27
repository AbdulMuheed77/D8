import Link from "next/link";
import { PortalIcon } from "@/components/portal-icon";
import { TeacherWorkspaceShell } from "@/components/teacher-workspace-shell";
import { TeacherActionPreview } from "@/components/teacher-action-preview";
import { requireActiveTeacher } from "@/lib/auth/guards";

export const instant = false;

export default async function NewTeacherExamPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (configured) await requireActiveTeacher();

  return <TeacherWorkspaceShell active="create-exam" title="Create exam"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - assessment records, schedules, and learner submissions are not connected. This draft is not published.</p></div><section className="teacher-section-hero"><div><p className="home-eyebrow">ASSESSMENT BUILDER</p><h1>Create an exam.</h1><p>Outline an assessment for a course and preview its information before setup is connected.</p></div><span className="teacher-welcome-mark"><PortalIcon name="exams"/></span></section><div className="teacher-editor-layout"><section className="teacher-editor-card"><div className="teacher-section-heading"><div><p className="home-eyebrow">EXAM DETAILS</p><h2>New assessment</h2></div><span className="teacher-unavailable-pill">Preview only</span></div><TeacherActionPreview kind="exam"/></section><aside className="teacher-editor-side"><span className="teacher-editor-side-icon"><PortalIcon name="exams"/></span><p className="home-eyebrow">ASSESSMENT CHECKLIST</p><h2>Keep instructions clear.</h2><ul><li>State what learners should prepare.</li><li>Explain the format and time limit.</li><li>Review questions before publishing.</li></ul><p className="teacher-editor-note">Publishing will be available when exam records and student access are connected.</p></aside></div><footer className="student-footer"><span>No exam was created or published.</span><Link href="/teacher/exams">Back to my exams</Link></footer></TeacherWorkspaceShell>;
}
