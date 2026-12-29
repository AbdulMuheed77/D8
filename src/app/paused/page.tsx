import { redirect } from "next/navigation";
import { connection } from "next/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";
import { requireProfile } from "@/lib/auth/guards";

export const instant = false;

export default async function PausedPage() {
  await connection();
  if (!hasSupabaseConfig()) return <main className="auth-page"><section className="auth-card solid-panel"><h1 className="section-title">Account status unavailable</h1><p className="text-muted">Connect the D8 Institute Supabase project to check access.</p></section></main>;
  const { profile } = await requireProfile();
  if (profile.status === "active") redirect("/app");
  const paused = profile.status === "paused";
  return <main className="auth-page"><section className="auth-card solid-panel">
    <span className="bookmark-ribbon" aria-hidden="true" /><p className="eyebrow">Account access</p>
    <h1 className="section-title">{paused ? "Your account is paused" : "Your account is not active"}</h1>
    <p className="text-muted">{paused ? "Lecture and exam access is paused. You can still review announcements and contact the academy." : "The academy has restricted this account. Contact the academy desk for the current status and next steps."}</p>
    {profile.status_reason && <div className="state-example mt-4"><strong>Academy note</strong><span>{profile.status_reason}</span></div>}
    <a className="button-secondary inline-flex items-center no-underline" href="/sign-in">Return to sign-in</a>
  </section></main>;
}
