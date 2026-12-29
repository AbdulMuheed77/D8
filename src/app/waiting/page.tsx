import { redirect } from "next/navigation";
import { connection } from "next/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";
import { requireProfile } from "@/lib/auth/guards";

export const instant = false;

export default async function WaitingPage() {
  await connection();
  if (!hasSupabaseConfig()) return <main className="auth-page"><section className="auth-card solid-panel"><p className="eyebrow">Account approval</p><h1 className="section-title">Approval status needs a connected account</h1><p className="text-muted">Connect D8 Institute Supabase to read the current account status.</p></section></main>;
  const { profile } = await requireProfile();
  if (profile.role !== "student") redirect(profile.role === "teacher" ? "/teacher" : "/admin");
  if (!profile.is_onboarded) redirect("/onboarding");
  if (profile.status === "active") redirect("/app");
  if (profile.status === "paused") redirect("/paused");
  if (["blocked", "rejected"].includes(profile.status)) redirect("/paused");
  return <main className="auth-page"><section className="auth-card solid-panel">
    <span className="bookmark-ribbon" aria-hidden="true" /><p className="eyebrow">Request received</p>
    <h1 className="section-title">Your account is waiting for review</h1>
    <p className="text-muted">Your profile details were saved. The academy team will review your access request. You can browse public courses while you wait.</p>
    <p className="auth-footnote">Your access state will be checked again when you sign in. If you need help, contact the academy desk.</p>
  </section></main>;
}
