import Link from "next/link";
import { AdminWorkspaceShell } from "@/components/admin-workspace-shell";
import { requireActiveAdmin } from "@/lib/auth/guards";
import { FeedbackReviewForm } from "./feedback-review-form";

export const instant = false;
export const metadata = { title: "Feedback moderation | D8 Institute", description: "Review student feedback and publication consent." };

export default async function AdminFeedbackPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (!configured) return <AdminWorkspaceShell active="feedback" title="Feedback"><section className="admin-setting-card"><h1>Supabase connection needed</h1><p>Connect the database before reviewing student feedback.</p></section></AdminWorkspaceShell>;
  const { supabase } = await requireActiveAdmin();
  const { data, error } = await supabase.from("feedback").select("id, user_id, topic, rating, message, consent_to_publish, status, admin_response, created_at").order("created_at", { ascending: false }).limit(200);
  const rows = data ?? [];
  const profileIds = [...new Set(rows.map((row) => row.user_id))];
  const { data: profiles } = profileIds.length ? await supabase.from("profiles").select("id, full_name, student_number").in("id", profileIds) : { data: [] };
  const profileMap = new Map((profiles ?? []).map((profile) => [profile.id, profile]));

  return <AdminWorkspaceShell active="feedback" title="Feedback"><section className="admin-section-hero"><div><p className="home-eyebrow">STUDENT VOICE</p><h1>Feedback moderation</h1><p>Review private feedback and record a response. Publication consent is stored with each item.</p></div></section>
    {error ? <div className="announcement-empty" role="alert"><h2>Feedback could not load</h2><p>Refresh to retry.</p></div> : rows.length === 0 ? <div className="announcement-empty"><h2>No feedback yet</h2><p>Student submissions will appear here for review.</p></div> : <section className="feedback-history-list">{rows.map((item) => { const profile = profileMap.get(item.user_id); return <article className="feedback-history-card admin-feedback-card" key={item.id}><header><div><span className={`feedback-status ${item.status}`}>{item.status}</span><span className="feedback-history-topic">{item.topic.replaceAll("_", " ")} · {item.rating}/5</span><span className="feedback-history-topic">{profile?.full_name || "Student"}{profile?.student_number ? ` · ${profile.student_number}` : ""}</span></div><time dateTime={item.created_at}>{new Date(item.created_at).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" })} PKT</time></header><p>{item.message}</p><p className="feedback-consent-state">Publication consent {item.consent_to_publish ? "given" : "not given"}</p><FeedbackReviewForm id={item.id} status={item.status} response={item.admin_response}/></article>; })}</section>}
    <footer className="student-footer"><span>Only admins and the owner can review student feedback.</span><Link href="/admin">Back to overview</Link></footer>
  </AdminWorkspaceShell>;
}
