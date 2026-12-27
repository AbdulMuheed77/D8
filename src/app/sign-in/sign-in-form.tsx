"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

export default function SignInForm({ configured, staffMode = false, initialMessage = "" }: { configured: boolean; staffMode?: boolean; initialMessage?: string }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(initialMessage);
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function requestCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.auth.signInWithOtp({ email: email.trim().toLowerCase(), options: { shouldCreateUser: true } });
      if (error) throw error;
      router.push(`${staffMode ? "/staff/sign-in/code" : "/sign-in/code"}?email=${encodeURIComponent(email.trim().toLowerCase())}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "We could not send a code. Try again.");
    } finally { setBusy(false); }
  }

  async function googleSignIn() {
    setBusy(true); setMessage("");
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth/callback${staffMode ? "?staff=1" : ""}` } });
      if (error) throw error;
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Google sign-in could not start."); setBusy(false);
    }
  }

  return <div className="auth-form-wrap">
    {!configured && <div className="setup-notice" role="status"><strong>Sign-in is not configured yet.</strong><span>Add the D8 Institute Supabase URL and publishable key to `.env.local`, then enable email OTP and Google sign-in in that project.</span></div>}
    <form onSubmit={requestCode} className="auth-form">
      <label className="field-label" htmlFor="email">Email address</label>
      <input className="text-field" id="email" name="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} disabled={!configured || busy} />
      <button className="button-primary" type="submit" disabled={!configured || busy}>{busy ? "Sending…" : "Email me a verification code"}</button>
    </form>
    <div className="auth-divider"><span>or</span></div>
    <button className="button-secondary w-full" type="button" onClick={googleSignIn} disabled={!configured || busy}>Continue with Google</button>
    {message && <p className="form-message" role="alert">{message}</p>}
    <p className="auth-footnote">{staffMode ? <>Staff access is invitation-only. Your role is checked against an active database invitation. <Link className="text-link" href="/sign-in">Student sign-in</Link></> : <>Staff use the <Link className="text-link" href="/staff/sign-in">invitation-only staff sign-in</Link>.</>}</p>
  </div>;
}
