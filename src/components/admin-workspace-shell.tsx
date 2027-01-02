import type { ReactNode } from "react";
import Link from "next/link";
import { PortalIcon } from "@/components/portal-icon";
import { WorkspaceMotionContent } from "@/components/motion/primitives";

const nav = [
  { key: "overview", label: "Overview", href: "/admin", icon: "overview" as const },
  { key: "courses", label: "Courses", href: "/admin/courses", icon: "courses" as const },
  { key: "students", label: "Students", href: "/admin/students", icon: "profile" as const },
  { key: "device-resets", label: "Device resets", href: "/admin/device-resets", icon: "profile" as const },
  { key: "announcements", label: "Announcements", href: "/admin/announcements", icon: "announcements" as const },
  { key: "feedback", label: "Feedback", href: "/admin/feedback", icon: "feedback" as const },
  { key: "leads", label: "Leads", href: "/admin/leads", icon: "profile" as const },
  { key: "payments", label: "Payments", href: "/admin/payments", icon: "payments" as const },
  { key: "receipts", label: "Receipts", href: "/admin/receipts", icon: "certificates" as const },
  { key: "exams", label: "Exams", href: "/admin/exams", icon: "exams" as const },
  { key: "assistant", label: "Assistant", href: "/admin/assistant", icon: "assistant" as const },
  { key: "website", label: "Website", href: "/admin/website", icon: "overview" as const },
  { key: "reports", label: "Reports", href: "/admin/reports", icon: "certificates" as const },
  { key: "activity", label: "Activity log", href: "/admin/activity", icon: "overview" as const },
  { key: "settings", label: "Settings", href: "/admin/settings", icon: "payments" as const },
];

export function AdminWorkspaceShell({ active, title, children }: { active: string; title: string; children: ReactNode }) {
  return <main className="admin-dashboard teacher-dashboard"><aside className="teacher-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D8</span><span>D8 Institute<small>Administration</small></span></Link><p className="student-nav-label">ADMINISTRATION</p><nav aria-label="Admin navigation">{nav.map((item) => <Link className={item.key === active ? "student-nav-active" : ""} href={item.href} key={item.key}><PortalIcon name={item.icon}/>{item.label}</Link>)}</nav><div className="sidebar-profile"><span className="student-avatar">A</span><span><strong>Management account</strong><small>Admin workspace</small></span></div></aside><section className="teacher-main"><header className="student-topbar"><div className="student-breadcrumb"><Link href="/admin">Admin workspace</Link><span>/</span>{title}</div><Link className="student-public-link" href="/courses">Public catalogue <span aria-hidden="true">&gt;</span></Link></header><div className="admin-content"><WorkspaceMotionContent>{children}</WorkspaceMotionContent></div></section><nav className="mobile-student-nav" aria-label="Admin shortcuts"><Link href="/admin"><PortalIcon name="overview"/>Overview</Link><Link href="/admin/students"><PortalIcon name="profile"/>Students</Link><Link href="/admin/announcements"><PortalIcon name="announcements"/>Updates</Link><Link href="/admin/leads"><PortalIcon name="profile"/>Leads</Link><Link href="/admin/feedback"><PortalIcon name="feedback"/>Feedback</Link></nav></main>;
}
