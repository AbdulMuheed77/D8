import Link from "next/link";
import { PortalIcon } from "@/components/portal-icon";
import { requireActiveAdmin } from "@/lib/auth/guards";

const areas = [
  { icon: "courses" as const, title: "Course catalogue", detail: "Review and maintain course information.", status: "Static preview", href: "/admin/courses" },
  { icon: "profile" as const, title: "Students and access", detail: "Review student accounts and access status.", status: "Live directory", href: "/admin/students" },
  { icon: "profile" as const, title: "Device reset requests", detail: "Review device access resets for students and staff.", status: "Live review", href: "/admin/device-resets" },
  { icon: "profile" as const, title: "Contact enquiries", detail: "Review and follow up on public questions.", status: "Live inbox", href: "/admin/leads" },
  { icon: "announcements" as const, title: "Announcements", detail: "Publish updates for students and staff.", status: "Live publishing", href: "/admin/announcements" },
  { icon: "feedback" as const, title: "Feedback moderation", detail: "Review student comments and publication consent.", status: "Live moderation", href: "/admin/feedback" },
  { icon: "payments" as const, title: "Payments and receipts", detail: "Record payments already received and issue student receipts.", status: "Manual receipts connected", href: "/admin/payments" },
  { icon: "exams" as const, title: "Assessments and results", detail: "Manage exam schedules, assignments, timed attempts, and results.", status: "Timed exams connected", href: "/admin/exams" },
  { icon: "assistant" as const, title: "Learning assistant", detail: "Review assistant knowledge and conversations.", status: "Service not connected", href: "/admin/assistant" },
  { icon: "overview" as const, title: "Website content", detail: "Review public sections and message previews.", status: "Publishing not connected", href: "/admin/website" },
  { icon: "certificates" as const, title: "Reports", detail: "Review academy activity and export summaries.", status: "Live data not connected", href: "/admin/reports" },
  { icon: "payments" as const, title: "Settings", detail: "Manage staff invitations and review academy policies.", status: "Staff invites connected", href: "/admin/settings" },
];

export const instant = false;

export default async function AdminDashboardPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const admin = configured ? await requireActiveAdmin() : null;
  const [studentCount, leadCount, receiptCount, examCount, attemptCount] = admin ? await Promise.all([
    admin.supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "student"),
    admin.supabase.from("leads").select("id", { count: "exact", head: true }),
    admin.supabase.from("payment_receipts").select("id", { count: "exact", head: true }),
    admin.supabase.from("academy_exams").select("id", { count: "exact", head: true }),
    admin.supabase.from("academy_exam_attempts").select("id", { count: "exact", head: true }),
  ]) : [{ count: null }, { count: null }, { count: null }, { count: null }, { count: null }];

  return <main className="admin-dashboard teacher-dashboard">
    <aside className="teacher-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Administration</small></span></Link><p className="student-nav-label">ADMINISTRATION</p><nav aria-label="Admin navigation"><Link className="student-nav-active" href="/admin"><PortalIcon name="overview"/>Overview</Link><Link href="/admin/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/admin/students"><PortalIcon name="profile"/>Students</Link><Link href="/admin/payments"><PortalIcon name="payments"/>Payments</Link><Link href="/admin/receipts"><PortalIcon name="certificates"/>Receipts</Link><Link href="/admin/exams"><PortalIcon name="exams"/>Exams</Link></nav><div className="sidebar-profile"><span className="student-avatar">{admin?.profile.full_name?.slice(0, 1).toUpperCase() || "A"}</span><span><strong>{admin?.profile.full_name || (configured ? "Owner / admin" : "Admin preview")}</strong><small>{configured ? "Connected workspace" : "Demo workspace"}</small></span></div></aside>
    <section className="teacher-main"><header className="student-topbar"><div className="student-breadcrumb">Admin workspace <span>/</span> Overview</div><Link className="student-public-link" href="/courses">View public catalogue <span aria-hidden="true">&gt;</span></Link></header><div className="admin-content">
      <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Live administration</strong> - student accounts, contact enquiries, announcements, feedback, manually verified payment receipts, and timed assessments are connected. Course enrolments and assistant services remain pending.</p></div>
      <section className="admin-welcome"><div><p className="home-eyebrow">ACADEMY OPERATIONS</p><h1>Administration overview.</h1><p>Manage academy records and review platform activity from one workspace.</p></div><span className="admin-welcome-mark"><PortalIcon name="overview"/></span></section>
      <section className="admin-metric-grid" aria-label="Administration status"><article><span className="teacher-metric-icon"><PortalIcon name="profile"/></span><div><span>Student records</span><strong>{studentCount.count ?? "—"}</strong><small>Live student directory</small></div></article><article><span className="teacher-metric-icon"><PortalIcon name="profile"/></span><div><span>Contact enquiries</span><strong>{leadCount.count ?? "—"}</strong><small>Protected admin inbox</small></div></article><article><span className="teacher-metric-icon"><PortalIcon name="payments"/></span><div><span>Verified receipts</span><strong>{receiptCount.count ?? "—"}</strong><small>No online charges are enabled</small></div></article><article><span className="teacher-metric-icon"><PortalIcon name="exams"/></span><div><span>Exam records</span><strong>{examCount.count ?? "—"}</strong><small>{attemptCount.count ?? "—"} timed attempts</small></div></article></section>
      <section className="admin-area-section"><div className="admin-area-heading"><div><p className="home-eyebrow">WORKSPACES</p><h2>Administration areas</h2></div><span>{areas.length} areas</span></div><div className="admin-area-grid">{areas.map((area) => <Link className="admin-area-card" href={area.href} key={area.title}><span className="admin-area-icon"><PortalIcon name={area.icon}/></span><div><h3>{area.title}</h3><p>{area.detail}</p><span className="admin-area-status">{area.status}</span></div><span className="admin-area-arrow" aria-hidden="true">&gt;</span></Link>)}</div></section>
      <section className="admin-ready-card"><span className="admin-ready-icon"><PortalIcon name="announcements"/></span><div><p className="home-eyebrow">PLATFORM READINESS</p><h2>Review confirmed information before enabling operations.</h2><p>Fees, refund terms, and academy contact details still need owner confirmation. Public previews are available for review.</p><div className="admin-review-links"><Link href="/courses">Course catalogue <span aria-hidden="true">&gt;</span></Link><Link href="/terms">Terms and fees <span aria-hidden="true">&gt;</span></Link><Link href="/refund-policy">Refund policy <span aria-hidden="true">&gt;</span></Link></div></div></section>
      <footer className="student-footer"><span>Payments can only be entered after the academy has received and verified them.</span><Link href="/admin/payments">Open payment records</Link></footer>
    </div></section>
    <nav className="mobile-student-nav" aria-label="Admin shortcuts"><Link href="/admin"><PortalIcon name="overview"/>Overview</Link><Link href="/admin/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/admin/students"><PortalIcon name="profile"/>Students</Link><Link href="/admin/activity"><PortalIcon name="overview"/>Activity</Link><Link href="/admin/settings"><PortalIcon name="payments"/>Settings</Link></nav>
  </main>;
}
