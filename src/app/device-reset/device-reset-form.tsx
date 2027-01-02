"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";

type ResetRequest = {
  id: string;
  requested_kind: "phone" | "laptop";
  status: "open" | "approved" | "rejected";
  review_note: string | null;
  created_at: string;
};

async function getLatestRequest(userId: string) {
  const supabase = createBrowserSupabaseClient();
  return supabase.from("device_reset_requests")
    .select("id, requested_kind, status, review_note, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
}

export default function DeviceResetForm({ userId }: { userId: string }) {
  const [kind, setKind] = useState<"phone" | "laptop">("phone");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");
  const [request, setRequest] = useState<ResetRequest | null>(null);
  const [checkingRequest, setCheckingRequest] = useState(true);
  const [busy, setBusy] = useState(false);
  const [requestAgain, setRequestAgain] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let mounted = true;
    void getLatestRequest(userId).then(({ data, error }) => {
      if (!mounted) return;
      if (error) setMessage("Could not check the latest reset request. Refresh this page and try again.");
      else if (data) {
        const latest = data as ResetRequest;
        setRequest(latest);
        setKind(latest.requested_kind);
      }
      setCheckingRequest(false);
    }).catch(() => {
      if (mounted) {
        setMessage("Could not check the latest reset request. Refresh this page and try again.");
        setCheckingRequest(false);
      }
    });
    return () => { mounted = false; };
  }, [userId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    if (reason.trim().length < 8) {
      setMessage("Please explain the reset request in at least 8 characters.");
      setBusy(false);
      return;
    }

    try {
      const supabase = createBrowserSupabaseClient();
      const { data, error } = await supabase.from("device_reset_requests")
        .insert({ user_id: userId, requested_kind: kind, reason: reason.trim() })
        .select("id, requested_kind, status, review_note, created_at")
        .single();
      if (error) {
        if (error.code === "23505") {
          const latest = await getLatestRequest(userId);
          if (latest.data) setRequest(latest.data as ResetRequest);
          setMessage("A reset request is already waiting for academy review. You cannot submit a second one yet.");
        } else {
          setMessage(error.message || "Your request was not saved. Please retry.");
        }
        return;
      }
      setRequest(data as ResetRequest);
      setMessage("Your reset request was saved for academy review.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Your request was not saved. Please retry.");
    } finally {
      setBusy(false);
    }
  }

  async function retry() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/session/register", { method: "POST", credentials: "same-origin", cache: "no-store" });
      const result = await response.json() as { error?: string; destination?: string };
      if (!response.ok && result.error === "device_limit") {
        setRequestAgain(true);
        const slotLabel = request?.requested_kind === "laptop" ? "laptop" : "phone or tablet";
        setMessage(`This approved reset has already been used and another ${slotLabel} now holds the slot. Send a new request for academy review to use this browser.`);
        return;
      }
      if (!response.ok) throw new Error(result.error ?? "A secure session could not be started.");
      if (!result.destination) throw new Error("A secure session started, but the account destination could not be loaded.");
      router.replace(result.destination);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "The device could not be registered yet.");
    } finally {
      setBusy(false);
    }
  }

  if (checkingRequest) return <p className="form-message" role="status">Checking your latest reset request…</p>;

  if (request?.status === "open") return <div className="auth-form-wrap">
    <p className="form-message" role="status">A {request.requested_kind === "laptop" ? "laptop" : "phone or tablet"} reset request is already waiting for academy review. You can retry after it is approved.</p>
    {message && <p className="form-message" role="status">{message}</p>}
  </div>;

  if (request?.status === "approved" && !requestAgain) return <div className="auth-form-wrap">
    <p className="form-success" role="status">Your {request.requested_kind === "laptop" ? "laptop" : "phone or tablet"} reset was approved. Retry this device to continue.</p>
    <button className="button-secondary mt-3 w-full" type="button" onClick={retry} disabled={busy}>{busy ? "Checking…" : "Retry this device"}</button>
    {message && <p className="form-message" role="status">{message}</p>}
  </div>;

  return <div className="auth-form-wrap">
    {request?.status === "rejected" && <p className="form-message" role="status">The last reset request was not approved{request.review_note ? `: ${request.review_note}` : ". You can submit a new request below."}</p>}
    {request?.status === "approved" && requestAgain && <p className="form-message" role="status">The previous approval has already freed a slot once. Submit a new request if you need to register a different browser or laptop.</p>}
    <form className="auth-form" onSubmit={submit}>
      <label className="field-label" htmlFor="device-kind">Device slot</label>
      <select className="text-field" id="device-kind" value={kind} onChange={(event) => setKind(event.target.value as "phone" | "laptop")}><option value="phone">Phone or tablet</option><option value="laptop">Laptop</option></select>
      <label className="field-label" htmlFor="reset-reason">Why do you need a reset?</label>
      <textarea className="text-field reset-reason" id="reset-reason" minLength={8} maxLength={1000} required value={reason} onChange={(event) => setReason(event.target.value)} />
      <button className="button-primary" type="submit" disabled={busy}>{busy ? "Sending…" : "Send reset request"}</button>
    </form>
    {message && <p className="form-message" role="status">{message}</p>}
  </div>;
}
