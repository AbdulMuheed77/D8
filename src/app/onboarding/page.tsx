import { redirect } from "next/navigation";
import { connection } from "next/server";
import OnboardingForm from "./onboarding-form";
import { hasSupabaseConfig } from "@/lib/supabase/config";
import { requireProfile } from "@/lib/auth/guards";

export const instant = false;

export default async function OnboardingPage() {
  await connection();
  if (!hasSupabaseConfig()) return <main className="auth-page"><section className="auth-card solid-panel"><p className="eyebrow">First sign-in</p><h1 className="section-title">Set up your learner profile</h1><div className="setup-notice mt-4">Connect a D8 Institute Supabase project to save onboarding details.</div></section></main>;
  const { profile } = await requireProfile();
  if (profile.role !== "student") redirect("/staff/sign-in");
  if (profile.is_onboarded) redirect(profile.status === "active" ? "/app" : "/waiting");
  return <main className="auth-page"><section className="auth-card solid-panel">
    <span className="bookmark-ribbon" aria-hidden="true" /><p className="eyebrow">First sign-in</p>
    <h1 className="section-title">Set up your learner profile</h1>
    <p className="text-muted">Share the details the academy needs to review your access request.</p>
    <OnboardingForm initialName={profile.full_name ?? ""} />
  </section></main>;
}
