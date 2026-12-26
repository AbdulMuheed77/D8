import SignInForm from "@/app/sign-in/sign-in-form";
import { hasSupabaseConfig } from "@/lib/supabase/config";

export const instant = false;

export default async function StaffSignInPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <main className="auth-page"><section className="auth-card solid-panel">
    <span className="bookmark-ribbon" aria-hidden="true" /><p className="eyebrow">Staff portal</p>
    <h1 className="section-title">Invited staff sign-in</h1>
    <p className="text-muted">Use the exact email address that received your invitation.</p>
    <SignInForm configured={hasSupabaseConfig()} staffMode initialMessage={error === "invite" ? "That email does not match an active staff invitation." : error === "session" ? "A secure staff session could not be started. Check the account setup and try again." : ""} />
  </section></main>;
}
