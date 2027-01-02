import type { ReactNode } from "react";
import Link from "next/link";
import { PortalIcon } from "@/components/portal-icon";
import { WorkspaceMotionContent } from "@/components/motion/primitives";

const links = [
  { key: "overview", label: "Overview", href: "/teacher", icon: "overview" as const },
  { key: "courses", label: "My courses", href: "/teacher/courses", icon: "courses" as const },
  { key: "exams", label: "My exams", href: "/teacher/exams", icon: "exams" as const },
  { key: "students", label: "My students", href: "/teacher/students", icon: "profile" as const },
  { key: "feedback", label: "Feedback", href: "/teacher/feedback", icon: "feedback" as const },
];

export function TeacherWorkspaceShell({ active, title, children }: { active: string; title: string; children: ReactNode }) {
  return <main className="teacher-dashboard"><aside className="teacher-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D8</span><span>D8 Institute<small>Teacher workspace</small></span></Link><p className="student-nav-label">TEACHING SPACE</p><nav aria-label="Teacher navigation">{links.map((item) => <Link className={item.key === active ? "student-nav-active" : ""} href={item.href} key={item.key}><PortalIcon name={item.icon}/>{item.label}</Link>)}<Link className={active === "upload" ? "student-nav-active" : ""} href="/teacher/lectures/new"><PortalIcon name="courses"/>Upload lecture</Link><Link className={active === "create-exam" ? "student-nav-active" : ""} href="/teacher/exams/new"><PortalIcon name="exams"/>Create exam</Link></nav><div className="sidebar-profile"><span className="student-avatar">T</span><span><strong>Teacher preview</strong><small>Demo workspace</small></span></div></aside><section className="teacher-main"><header className="student-topbar"><div className="student-breadcrumb"><Link href="/teacher">Teacher workspace</Link><span>/</span>{title}</div><Link className="student-public-link" href="/teachers">Public instructor page <span aria-hidden="true">&gt;</span></Link></header><div className="teacher-content"><WorkspaceMotionContent>{children}</WorkspaceMotionContent></div></section><nav className="mobile-student-nav" aria-label="Teacher shortcuts"><Link href="/teacher"><PortalIcon name="overview"/>Overview</Link><Link href="/teacher/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/teacher/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/teacher/students"><PortalIcon name="profile"/>Students</Link><Link href="/teacher/feedback"><PortalIcon name="feedback"/>Feedback</Link></nav></main>;
}
