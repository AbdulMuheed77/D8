import Link from "next/link";
import { PortalIcon } from "@/components/portal-icon";
import { TeacherWorkspaceShell } from "@/components/teacher-workspace-shell";
import { TeacherActionPreview } from "@/components/teacher-action-preview";
import { requireActiveTeacher } from "@/lib/auth/guards";

export const instant = false;

export default async function NewTeacherLecturePage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (configured) await requireActiveTeacher();

  return <TeacherWorkspaceShell active="upload" title="Upload lecture"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - lecture files and course assignments are not connected. This form cannot upload or save content.</p></div><section className="teacher-section-hero"><div><p className="home-eyebrow">COURSE MATERIALS</p><h1>Prepare a lecture.</h1><p>Draft the lesson details before adding it to a connected course workspace.</p></div><span className="teacher-welcome-mark"><PortalIcon name="courses"/></span></section><div className="teacher-editor-layout"><section className="teacher-editor-card"><div className="teacher-section-heading"><div><p className="home-eyebrow">LECTURE DETAILS</p><h2>New learning material</h2></div><span className="teacher-unavailable-pill">Preview only</span></div><TeacherActionPreview kind="lecture"/></section><aside className="teacher-editor-side"><span className="teacher-editor-side-icon"><PortalIcon name="announcements"/></span><p className="home-eyebrow">BEFORE UPLOADING</p><h2>Make the lesson easy to follow.</h2><ul><li>Use a clear, specific title.</li><li>Choose the course and chapter.</li><li>Include accessible learning resources.</li></ul><p className="teacher-editor-note">Actual uploads will be available after course assignment and file storage are connected.</p></aside></div><footer className="student-footer"><span>No lecture content was uploaded or saved.</span><Link href="/teacher/courses">Back to my courses</Link></footer></TeacherWorkspaceShell>;
}
