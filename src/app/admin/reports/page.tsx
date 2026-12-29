import Link from "next/link";
import { AdminWorkspaceShell } from "@/components/admin-workspace-shell";
import { PortalIcon } from "@/components/portal-icon";
import { requireActiveAdmin } from "@/lib/auth/guards";

export const instant = false;

export default async function AdminReportsPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (!configured) return <AdminWorkspaceShell active="reports" title="Reports"><ReportsPreview/></AdminWorkspaceShell>;

  const admin = await requireActiveAdmin();
  const now = new Date().toISOString();
  const [students, activeStudents, leads, newLeads, publishedAnnouncements, pendingFeedback, openInvites, auditEvents] = await Promise.all([
    admin.supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "student"),
    admin.supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "student").eq("status", "active"),
    admin.supabase.from("leads").select("id", { count: "exact", head: true }),
    admin.supabase.from("leads").select("id", { count: "exact", head: true }).eq("status", "new"),
    admin.supabase.from("announcements").select("id", { count: "exact", head: true }).eq("status", "published"),
    admin.supabase.from("feedback").select("id", { count: "exact", head: true }).eq("status", "pending"),
    admin.supabase.from("staff_invites").select("id", { count: "exact", head: true }).is("accepted_at", null).is("revoked_at", null).gt("expires_at", now),
    admin.supabase.from("audit_log").select("id", { count: "exact", head: true }),
  ]);
  const metrics = [
    { label: "Student accounts", result: students, note: "All student roles, regardless of access status" },
    { label: "Active students", result: activeStudents, note: "Approved active student accounts" },
    { label: "Contact enquiries", result: leads, note: "All saved public enquiries" },
    { label: "New enquiries", result: newLeads, note: "Waiting for first admin follow-up" },
    { label: "Published announcements", result: publishedAnnouncements, note: "Announcement records marked published" },
    { label: "Feedback awaiting review", result: pendingFeedback, note: "Private submissions not yet moderated" },
    { label: "Open staff invitations", result: openInvites, note: "Unaccepted, unrevoked, and unexpired" },
    { label: "Audit events", result: auditEvents, note: "Recorded administrative changes" },
  ];
  const failedCount = metrics.filter(({ result }) => result.error).length;

  return <AdminWorkspaceShell active="reports" title="Reports">
    <section className="admin-section-hero"><div><p className="home-eyebrow">ACADEMY INSIGHTS</p><h1>Connected records</h1><p>Live totals from protected D8 Institute records. Counts are point-in-time and include no fabricated course, exam, or payment figures.</p></div><span className="admin-welcome-mark"><PortalIcon name="certificates"/></span></section>
    {failedCount > 0 && <section className="admin-records-note" role="alert"><span aria-hidden="true">!</span><p>{failedCount} protected count{failedCount === 1 ? "" : "s"} could not be loaded. Those values are marked unavailable. Reload to retry.</p></section>}
    <section className="admin-report-metrics admin-connected-report-grid" aria-label="Live report totals">{metrics.map(({ label, result, note }) => <article key={label}><span>{label}</span><strong>{result.error ? "Unavailable" : result.count ?? 0}</strong><small>{result.error ? "Protected query failed" : note}</small></article>)}</section>
    <section className="admin-connected-report-sources"><div className="teacher-section-heading"><div><p className="home-eyebrow">REPORT SOURCES</p><h2>Available workflows</h2></div><span className="teacher-unavailable-pill">Updated on page load</span></div><div className="admin-connected-report-list"><Link href="/admin/students"><span><PortalIcon name="profile"/>Student directory</span><b>{students.error ? "Unavailable" : `${students.count ?? 0} records`}</b></Link><Link href="/admin/leads"><span><PortalIcon name="profile"/>Contact enquiries</span><b>{leads.error ? "Unavailable" : `${leads.count ?? 0} records`}</b></Link><Link href="/admin/announcements"><span><PortalIcon name="announcements"/>Announcements</span><b>{publishedAnnouncements.error ? "Unavailable" : `${publishedAnnouncements.count ?? 0} published`}</b></Link><Link href="/admin/feedback"><span><PortalIcon name="feedback"/>Feedback moderation</span><b>{pendingFeedback.error ? "Unavailable" : `${pendingFeedback.count ?? 0} pending`}</b></Link><Link href="/admin/activity"><span><PortalIcon name="overview"/>Activity log</span><b>{auditEvents.error ? "Unavailable" : `${auditEvents.count ?? 0} events`}</b></Link></div></section>
    <section className="admin-report-note"><span aria-hidden="true">i</span><p>Course enrolments, exam outcomes, and verified payment totals have no connected production records yet. This report omits them instead of estimating or inventing figures.</p></section>
    <footer className="student-footer"><span>These totals reflect the current protected database response.</span><Link href="/admin">Back to admin overview</Link></footer>
  </AdminWorkspaceShell>;
}

function ReportsPreview() {
  return <><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Preview mode</strong> - connect Supabase to calculate live academy totals.</p></div><section className="admin-section-hero"><div><p className="home-eyebrow">ACADEMY INSIGHTS</p><h1>Reports</h1><p>Live record counts will appear after the protected database is configured.</p></div><span className="admin-welcome-mark"><PortalIcon name="certificates"/></span></section><section className="admin-record-empty"><span className="admin-record-empty-icon"><PortalIcon name="certificates"/></span><div><span className="admin-record-status">NOT CONNECTED</span><h2>No report data is shown in preview mode.</h2><p>Preview mode does not estimate student, enquiry, announcement, payment, or exam figures.</p></div></section></>;
}
