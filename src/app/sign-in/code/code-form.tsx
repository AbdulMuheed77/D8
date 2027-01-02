"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

export default function CodeForm({ email, configured, staffMode = false }: { email: string; configured: boolean; staffMode?: boolean }) {
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [resendWait, setResendWait] = useState(30);
  const router = useRouter();
  useEffect(() => {
    if (resendWait <= 0) return;
    const timer = window.setTimeout(() => setResendWait((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [resendWait]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.auth.verifyOtp({ email, token: code, type: "email" });
      if (error) throw new Error("That code is invalid or expired. Request the newest code and try again.");
      if (staffMode) {
        const { data: role, error: inviteError } = await supabase.rpc("claim_staff_invite");
        if (inviteError || !role) {
          await supabase.auth.signOut({ scope: "local" });
          throw new Error("Your email was verified, but this account has no active staff access. Use the exact invited email or ask the owner to check your access.");
        }
        const registered = await registerSession();
        if (registered === "device_limit") { router.replace("/device-reset"); return; }
        router.replace(role === "teacher" ? "/teacher" : "/admin");
      } else {
        const registered = await registerSession();
        if (registered === "device_limit") { router.replace("/device-reset"); return; }
        router.replace(registered.destination);
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "That code could not be verified. Request a fresh code and try again.");
    } finally { setBusy(false); }
  }
  async function resend() {
    if (!configured || !email) return;
    setBusy(true); setMessage("");
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
      if (error) throw error;
      setResendWait(30);
      setMessage("A new code was sent. Check your inbox.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "A new code could not be sent."); }
    finally { setBusy(false); }
  }
  async function registerSession() {
    const response = await fetch("/api/session/register", { method: "POST", credentials: "same-origin", cache: "no-store" });
    const result = await response.json() as { error?: string; destination?: string };
    if (response.status === 409 && result.error === "device_limit") return "device_limit" as const;
    if (!response.ok) throw new Error(result.error ?? "A secure session could not be started.");
    if (!result.destination) throw new Error("A secure session started, but the account destination could not be loaded.");
    return { destination: result.destination } as const;
  }
  return <div className="auth-form-wrap">
    {!configured && <div className="setup-notice" role="status">Supabase email sign-in is unavailable until project settings are added.</div>}
    <form onSubmit={submit} className="auth-form">
      <label className="field-label" htmlFor="code">Verification code</label>
      <input className="text-field code-field" id="code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" minLength={6} maxLength={6} required value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} disabled={!configured || busy} />
      <button className="button-primary" type="submit" disabled={!configured || busy || code.length !== 6}>{busy ? "Checking…" : "Verify and continue"}</button>
    </form>
    <button className="button-secondary mt-3 w-full" type="button" onClick={resend} disabled={!configured || busy || !email || resendWait > 0}>{resendWait > 0 ? `Request another code in ${resendWait}s` : "Request another code"}</button>
    {message && <p className="form-message" role="status">{message}</p>}
  </div>;
}
