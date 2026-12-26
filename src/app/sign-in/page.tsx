import SignInForm from "./sign-in-form";
import { hasSupabaseConfig } from "@/lib/supabase/config";

export const instant = false;

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const initialMessage = error === "invite" ? "That email does not match an active staff invitation." : error === "profile" ? "Your profile could not be loaded. Contact the academy desk." : error === "session" ? "A secure learning session could not be started. Check the account setup and try again." : error === "auth_callback" ? "Sign-in could not be completed. Please request a new code." : "";
  return <main className="auth-page"><section className="auth-card solid-panel">
    <span className="bookmark-ribbon" aria-hidden="true" />
    <p className="eyebrow">QalamGah Academy</p>
    <h1 className="section-title">Welcome back</h1>
    <p className="text-muted">Sign in with your email code or Google account.</p>
    <SignInForm configured={hasSupabaseConfig()} initialMessage={initialMessage} />
  </section></main>;
}
