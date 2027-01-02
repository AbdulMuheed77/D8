import Link from "next/link";
import { requireActiveStudent } from "@/lib/auth/guards";
import { PortalIcon } from "@/components/portal-icon";
import { StudentAccountBadge } from "@/components/student-account-badge";
import { WorkspaceMotionContent } from "@/components/motion/primitives";

const modules = [
  { name: "Announcements", short: "Updates", icon: "announcements", href: "/app/announcements" },
  { name: "My courses", short: "Courses", icon: "courses", href: "/app/courses" },
  { name: "Exams", short: "Exams", icon: "exams", href: "/app/exams" },
  { name: "Certificates", short: "Awards", icon: "certificates", href: "/app/certificates" },
  { name: "Payments", short: "Payments", icon: "payments", href: "/app/payments" },
  { name: "Profile", short: "Profile", icon: "profile", href: "/app/profile" },
  { name: "Feedback", short: "Feedback", icon: "feedback", href: "/app/feedback" },
  { name: "Learning assistant", short: "Assistant", icon: "assistant", href: "/app/assistant" },
];

export const instant = false;

function displayDate(value: string) {
  return new Intl.DateTimeFormat("en-PK", { timeZone: "Asia/Karachi", dateStyle: "medium" }).format(new Date(value));
}

export default async function StudentDashboardPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const context = configured ? await requireActiveStudent() : null;
  const [{ data: announcementRows, error: announcementError }, { data: readRows, error: readError }, { data: receiptRows, error: receiptError }, { data: assignmentRows, error: assignmentError }] = context ? await Promise.all([
    context.supabase.from("announcements").select("id, title, category, created_at, is_pinned").order("is_pinned", { ascending: false }).order("created_at", { ascending: false }).limit(5),
    context.supabase.from("announcement_reads").select("announcement_id").eq("user_id", context.user.id),
    context.supabase.from("payment_receipts").select("id, amount, currency, received_on").eq("student_id", context.user.id).order("received_on", { ascending: false }).limit(100),
    context.supabase.from("academy_exam_assignments").select("exam_id").eq("student_id", context.user.id).limit(100),
  ]) : [{ data: [], error: null }, { data: [], error: null }, { data: [], error: null }, { data: [], error: null }];
  const examIds = [...new Set((assignmentRows ?? []).map((assignment) => assignment.exam_id))];
  const { data: examRows, error: examError } = context && examIds.length
    ? await context.supabase.from("academy_exams").select("id, title, schedule_note, opens_at, closes_at, total_marks, status").in("id", examIds).eq("status", "scheduled").order("opens_at", { ascending: true }).limit(5)
    : { data: [], error: null };
  const readIds = new Set((readRows ?? []).map((row) => row.announcement_id));
  const unreadCount = (announcementRows ?? []).filter((announcement) => !readIds.has(announcement.id)).length;
  const currencyTotals = new Map<string, number>();
  for (const receipt of receiptRows ?? []) currencyTotals.set(receipt.currency, (currencyTotals.get(receipt.currency) ?? 0) + Math.round(Number(receipt.amount) * 100));
  const dataError = announcementError || readError || receiptError || assignmentError || examError;

  return <main className="student-dashboard">
    <aside className="student-sidebar">
      <Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Student portal</small></span></Link>
      <p className="student-nav-label">LEARNING SPACE</p>
      <nav aria-label="Student navigation"><Link className="student-nav-active" href="/app"><PortalIcon name="overview"/>Overview</Link>{modules.map((item) => <Link className="student-nav-link" href={item.href} key={item.name}><PortalIcon name={item.icon as "announcements" | "courses" | "exams" | "certificates" | "payments" | "profile" | "feedback" | "assistant"}/>{item.name}</Link>)}</nav>
      <StudentAccountBadge fullName={context?.profile.full_name} connected={Boolean(context)}/>
    </aside>
    <section className="student-main">
      <header className="student-topbar"><div className="student-breadcrumb">Student portal <span>/</span> Overview</div><Link className="student-public-link" href="/courses">Browse courses <span aria-hidden="true">&gt;</span></Link></header>
      <div className="student-content">
        <WorkspaceMotionContent>
        {!configured ? <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Supabase connection needed</strong> - connect the project to load account-specific announcements, exams, and receipts.</p></div> : dataError ? <div className="student-preview-banner" role="alert"><span aria-hidden="true">!</span><p><strong>Some dashboard records could not load.</strong> Refresh the page to try again. Each section below also links to its full record page.</p></div> : <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Your live student workspace</strong> - announcements, assigned exam schedules, and verified receipt totals are loaded from your account.</p></div>}
        <section className="student-welcome"><div><p className="home-eyebrow">YOUR LEARNING SPACE</p><h1>{context?.profile.full_name ? `Welcome, ${context.profile.full_name}.` : "Welcome back."}</h1><p>Your account overview shows records currently available to you.</p></div><div className="welcome-bookmark" aria-hidden="true"/></section>
        <section className="student-quick-grid" aria-label="Student portal sections">{modules.map((item) => <article className="student-quick-card" key={item.name}><span className="quick-icon"><PortalIcon name={item.icon as "announcements" | "courses" | "exams" | "certificates" | "payments" | "profile" | "feedback" | "assistant"}/></span><div><h2>{item.name}</h2><p>Open your {item.short.toLowerCase()} workspace.</p></div><Link className="coming-badge" href={item.href}>Open {item.short.toLowerCase()} &gt;</Link></article>)}</section>
        <section className="student-dashboard-grid">
          <article className="student-current-course"><div className="student-section-head"><div><p className="home-eyebrow">YOUR ASSESSMENTS</p><h2>Upcoming exams</h2></div><span className="preview-tag">{configured ? `${examRows?.length ?? 0} assigned` : "Live data"}</span></div>
            {examError ? <p className="admin-payment-empty" role="alert">Exam assignments could not load. Open the exams page to retry.</p> : examRows?.length ? <div className="student-upcoming-exam-list">{examRows.map((exam) => <Link className="live-exam-card" href={`/app/exams/${exam.id}`} key={exam.id}><span className="live-exam-status">Scheduled</span><h3>{exam.title}</h3><p>{exam.schedule_note || "Open the exam notice for the time window."}</p><span className="live-exam-open">Open exam notice <span aria-hidden="true">&gt;</span></span></Link>)}</div> : <div className="exam-empty compact"><div className="empty-exam-icon"><PortalIcon name="exams"/></div><h3>No assigned upcoming exams</h3><p>When an exam is assigned to your account, its schedule and instructions will appear here.</p><Link href="/app/exams">Open exams <span aria-hidden="true">&gt;</span></Link></div>}
          </article>
          <aside className="student-next-card"><p className="home-eyebrow">COURSE ENROLMENT</p><div className="next-illustration" aria-hidden="true"><span>*</span><i/><b/></div><h2>Your learning path</h2><p>Course progress appears here after an enrolment and lesson outline are available for your account.</p><Link href="/app/courses">View my courses <span aria-hidden="true">&gt;</span></Link></aside>
        </section>
        <section className="student-lower-grid">
          <article className="student-week-card"><div className="student-section-head"><div><p className="home-eyebrow">ACADEMY UPDATES</p><h2>Recent announcements</h2></div><span className="student-calendar">{configured ? `${unreadCount} unread` : "Live feed"}</span></div>
            {announcementError || readError ? <p className="admin-payment-empty" role="alert">Announcements could not load. Open the announcements page to retry.</p> : announcementRows?.length ? <div className="student-dashboard-announcements">{announcementRows.slice(0, 3).map((announcement) => <Link href="/app/announcements" key={announcement.id}><span>{announcement.is_pinned ? "Pinned" : announcement.category}</span><strong>{announcement.title}</strong><time dateTime={announcement.created_at}>{displayDate(announcement.created_at)}</time></Link>)}</div> : <div className="week-placeholder"><span className="week-mark">i</span><div><strong>No current announcements</strong><p>Published academy notices for your account will appear here.</p></div></div>}
            <Link className="student-continue" href="/app/announcements">Open announcements <span aria-hidden="true">&gt;</span></Link>
          </article>
          <article className="student-assistant-card"><span className="assistant-mark" aria-hidden="true">₨</span><p className="home-eyebrow">VERIFIED PAYMENTS</p><h2>{receiptError ? "Receipt totals unavailable" : `${receiptRows?.length ?? 0} receipt${receiptRows?.length === 1 ? "" : "s"}`}</h2><p>Only payments recorded by the academy as received and verified are included.</p>{currencyTotals.size > 0 ? <ul>{Array.from(currencyTotals.entries()).map(([currency, cents]) => <li key={currency}>{currency} {(cents / 100).toFixed(2)}</li>)}</ul> : <p>No verified payment receipts are recorded yet.</p>}<Link className="student-continue" href="/app/payments">Review payment history <span aria-hidden="true">&gt;</span></Link></article>
        </section>
        <footer className="student-footer"><span>Dashboard totals reflect records linked to your signed-in student account.</span><Link href="/contact">Need help?</Link></footer>
        </WorkspaceMotionContent>
      </div>
    </section>
    <nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Updates</Link><Link href="/app/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile"><PortalIcon name="profile"/>Profile</Link></nav>
  </main>;
}
