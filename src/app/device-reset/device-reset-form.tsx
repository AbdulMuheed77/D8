"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

export default function DeviceResetForm({ userId }: { userId: string }) {
  const [kind, setKind] = useState<"phone" | "laptop">("phone");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    if (reason.trim().length < 8) { setMessage("Please explain the reset request in at least 8 characters."); setBusy(false); return; }
    try {
      const supabase = createBrowserSupabaseClient();
      const { error } = await supabase.from("device_reset_requests").insert({ user_id: userId, requested_kind: kind, reason: reason.trim() });
      if (error) throw error;
      setSubmitted(true); setMessage("Your reset request was saved for academy review.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Your request was not saved. Please retry."); }
    finally { setBusy(false); }
  }
  async function retry() {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/session/register", { method: "POST", credentials: "same-origin", cache: "no-store" });
      const result = await response.json() as { error?: string; destination?: string };
      if (!response.ok) throw new Error(result.error === "device_limit" ? "The registered slot is still in use. Wait for academy review and retry." : result.error ?? "A secure session could not be started.");
      if (!result.destination) throw new Error("A secure session started, but the account destination could not be loaded.");
      router.replace(result.destination); router.refresh();
    } catch (error) { setMessage(error instanceof Error ? error.message : "The device could not be registered yet."); }
    finally { setBusy(false); }
  }
  return <div className="auth-form-wrap"><form className="auth-form" onSubmit={submit}>
    <label className="field-label" htmlFor="device-kind">Device slot</label>
    <select className="text-field" id="device-kind" value={kind} onChange={(event) => setKind(event.target.value as "phone" | "laptop")}><option value="phone">Phone or tablet</option><option value="laptop">Laptop</option></select>
    <label className="field-label" htmlFor="reset-reason">Why do you need a reset?</label>
    <textarea className="text-field reset-reason" id="reset-reason" minLength={8} maxLength={1000} required value={reason} onChange={(event) => setReason(event.target.value)} />
    <button className="button-primary" type="submit" disabled={busy || submitted}>{busy ? "Sending…" : submitted ? "Request submitted" : "Send reset request"}</button>
  </form>
  {submitted && <button className="button-secondary mt-3 w-full" type="button" onClick={retry} disabled={busy}>Retry this device</button>}
  {message && <p className="form-message" role="status">{message}</p>}</div>;
}
