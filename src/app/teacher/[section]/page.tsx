import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PortalIcon } from "@/components/portal-icon";
import { TeacherWorkspaceShell } from "@/components/teacher-workspace-shell";
import { requireActiveTeacher } from "@/lib/auth/guards";

const screens = {
  courses: { title: "My courses", eyebrow: "YOUR TEACHING", heading: "Course workspace", description: "Review your assigned learning paths and teaching materials.", icon: "courses" as const, emptyTitle: "No teaching assignments are connected.", emptyText: "Your course assignments, learners, and course resources will appear when teacher data is available." },
  exams: { title: "My exams", eyebrow: "ASSESSMENT WORKSPACE", heading: "Exams and reviews", description: "Prepare assessments and review learner submissions.", icon: "exams" as const, emptyTitle: "No exam records are available.", emptyText: "Scheduled assessments and submitted attempts will appear here after exam data is connected." },
  students: { title: "My students", eyebrow: "LEARNER SUPPORT", heading: "Student roster", description: "Find your learners and follow their course activity.", icon: "profile" as const, emptyTitle: "Your learner list is not connected.", emptyText: "Student names, course assignments, and progress are not available in this preview." },
  feedback: { title: "Feedback", eyebrow: "LEARNER VOICE", heading: "Course feedback", description: "Review learner notes and feedback for your teaching.", icon: "feedback" as const, emptyTitle: "No learner feedback to show.", emptyText: "Feedback records will appear here after the academy connects them to teacher course assignments." },
};

export function generateStaticParams() {
  return Object.keys(screens).map((section) => ({ section }));
}

export const instant = false;

export default function TeacherSectionPage({ params }: { params: Promise<{ section: string }> }) {
  return <Suspense fallback={<div className="teacher-route-loading">Loading teacher workspace...</div>}><TeacherSectionContent params={params}/></Suspense>;
}

async function TeacherSectionContent({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const screen = screens[section as keyof typeof screens];
  if (!screen) notFound();
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (configured) await requireActiveTeacher();

  return <TeacherWorkspaceShell active={section} title={screen.title}><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - assigned courses, learners, and teaching records are not connected.</p></div><section className="teacher-section-hero"><div><p className="home-eyebrow">{screen.eyebrow}</p><h1>{screen.heading}</h1><p>{screen.description}</p></div><span className="teacher-welcome-mark"><PortalIcon name={screen.icon}/></span></section><section className="teacher-section-empty"><span className="teacher-empty-icon"><PortalIcon name={screen.icon}/></span><div><span className="teacher-unavailable-pill">Records unavailable</span><h2>{screen.emptyTitle}</h2><p>{screen.emptyText}</p></div><div className="teacher-section-actions">{section === "courses" && <><Link href="/teacher/lectures/new" className="home-button primary">Upload lecture <span aria-hidden="true">&gt;</span></Link><Link href="/teacher/exams/new" className="teacher-section-link">Create exam <span aria-hidden="true">&gt;</span></Link></>}{section === "exams" && <Link href="/teacher/exams/new" className="home-button primary">Create exam <span aria-hidden="true">&gt;</span></Link>}{section === "students" && <Link href="/teacher/courses" className="teacher-section-link">Review course workspace <span aria-hidden="true">&gt;</span></Link>}{section === "feedback" && <Link href="/teacher/courses" className="teacher-section-link">Go to my courses <span aria-hidden="true">&gt;</span></Link>}</div></section><section className="teacher-section-note"><span>i</span><p>This is a teacher-only workspace preview. No student or assessment information is displayed until role-based records are connected.</p></section><footer className="student-footer"><span>Teaching data is unavailable until assignments and records are connected.</span><Link href="/teacher">Back to teacher overview</Link></footer></TeacherWorkspaceShell>;
}
