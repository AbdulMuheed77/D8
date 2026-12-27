import Link from "next/link";
import { AdminWorkspaceShell } from "@/components/admin-workspace-shell";
import { requireActiveAdmin } from "@/lib/auth/guards";
import { LeadUpdateForm } from "./lead-update-form";

export const instant = false;
export const metadata = { title: "Leads | D8 Institute", description: "Review and follow up on public academy enquiries." };

export default async function AdminLeadsPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (!configured) return <AdminWorkspaceShell active="leads" title="Leads"><section className="admin-setting-card"><h1>Supabase connection needed</h1><p>The lead inbox is available when the hosted database URL and publishable key are configured.</p></section></AdminWorkspaceShell>;
  const { supabase } = await requireActiveAdmin();
  const { data: leads, error } = await supabase.from("leads")
    .select("id, name, email, topic, message, status, admin_notes, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  const rows = leads ?? [];
  const counts = {
    new: rows.filter((lead) => lead.status === "new").length,
    inProgress: rows.filter((lead) => lead.status === "in_progress").length,
    closed: rows.filter((lead) => lead.status === "closed").length,
  };

  return <AdminWorkspaceShell active="leads" title="Leads">
    <section className="admin-section-hero"><div><p className="home-eyebrow">ACADEMY OPERATIONS</p><h1>Lead inbox</h1><p>Review public questions and keep follow-up notes with the request.</p></div></section>
    <section className="admin-settings-summary" aria-label="Lead counts"><div><span>New</span><strong>{counts.new}</strong></div><div><span>In progress</span><strong>{counts.inProgress}</strong></div><div><span>Closed</span><strong>{counts.closed}</strong></div></section>
    {error ? <section className="admin-setting-card" role="alert"><h2>Inbox could not load</h2><p>Refresh the page to retry. If it continues, ask the owner to check the Supabase connection.</p></section> : rows.length === 0 ? <section className="admin-setting-card"><h2>No enquiries yet</h2><p>New requests sent through the public contact form will appear here.</p></section> : <section className="lead-inbox-list" aria-label="Contact enquiries">{rows.map((lead) => <article className="lead-inbox-card" key={lead.id}>
      <div className="lead-inbox-heading"><div><p className="home-eyebrow">{lead.topic}</p><h2>{lead.name}</h2><a href={`mailto:${encodeURIComponent(lead.email)}`}>{lead.email}</a></div><time dateTime={lead.created_at}>{new Date(lead.created_at).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" })} PKT</time></div>
      <p className="lead-inbox-message">{lead.message}</p>
      <LeadUpdateForm id={lead.id} status={lead.status} adminNotes={lead.admin_notes}/>
    </article>)}</section>}
    <footer className="student-footer"><span>Only admins and the owner can access this inbox.</span><Link href="/admin">Back to overview</Link></footer>
  </AdminWorkspaceShell>;
}
