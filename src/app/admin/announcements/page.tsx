import Link from "next/link";
import { AdminWorkspaceShell } from "@/components/admin-workspace-shell";
import { requireActiveAdmin } from "@/lib/auth/guards";
import { AnnouncementCreateForm, AnnouncementStatusForm } from "./announcement-forms";

export const instant = false;
export const metadata = { title: "Announcements | D8 Institute", description: "Create and manage academy announcements." };

export default async function AdminAnnouncementsPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (!configured) return <AdminWorkspaceShell active="announcements" title="Announcements"><section className="admin-setting-card"><h1>Supabase connection needed</h1><p>Connect the database before managing announcements.</p></section></AdminWorkspaceShell>;
  const { supabase } = await requireActiveAdmin();
  const { data, error } = await supabase.from("announcements").select("id, title, body, category, audience, status, is_pinned, created_at").order("created_at", { ascending: false }).limit(200);
  const items = data ?? [];

  return <AdminWorkspaceShell active="announcements" title="Announcements"><section className="admin-section-hero"><div><p className="home-eyebrow">ACADEMY OPERATIONS</p><h1>Announcements</h1><p>Draft or publish plain-text updates for the selected audience.</p></div></section>
    <div className="announcement-admin-layout"><section className="announcement-admin-create"><p className="home-eyebrow">NEW UPDATE</p><h2>Write an announcement</h2><AnnouncementCreateForm/></section><section className="announcement-admin-records"><header><div><p className="home-eyebrow">PUBLISHING QUEUE</p><h2>Recent announcements</h2></div><Link href="/app/announcements">Student feed <span aria-hidden="true">&gt;</span></Link></header>
      {error ? <div className="announcement-empty" role="alert"><h3>Announcements could not load</h3><p>Refresh to retry.</p></div> : items.length === 0 ? <div className="announcement-empty"><h3>No announcements yet</h3><p>New drafts and published updates will appear here.</p></div> : <div className="announcement-admin-list">{items.map((item) => <article className="announcement-admin-card" key={item.id}><div className="announcement-admin-copy"><div className="announcement-meta"><span>{item.category}</span><span>{item.audience}</span><span>{item.is_pinned ? "Pinned" : ""}</span></div><h3>{item.title}</h3><p>{item.body}</p><time dateTime={item.created_at}>{new Date(item.created_at).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" })} PKT</time></div><AnnouncementStatusForm id={item.id} status={item.status}/></article>)}</div>}</section></div>
    <footer className="student-footer"><span>Publishing changes are stored and audience rules apply in the student feed.</span><Link href="/admin">Back to overview</Link></footer>
  </AdminWorkspaceShell>;
}
