"use client";

import { useCallback, useRef, useState } from "react";

type Message = { tone: "info" | "success" | "error"; text: string };

export function AcademyVideoUpload({ lectureId, initialStatus }: { lectureId: string; initialStatus: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(initialStatus);
  const [message, setMessage] = useState<Message | null>(null);

  async function refreshStatus() {
    const response = await fetch(`/api/admin/lectures/${lectureId}/refresh`, { method: "POST", cache: "no-store" });
    const payload = await response.json().catch(() => ({})) as { status?: string; error?: string };
    if (!response.ok || !payload.status) throw new Error(payload.error || "Provider status could not be checked.");
    setStatus(payload.status);
    return payload.status;
  }

  async function upload() {
    const file = inputRef.current?.files?.[0];
    if (!file) { setMessage({ tone: "error", text: "Choose a video file first." }); return; }
    if (!file.type.startsWith("video/")) { setMessage({ tone: "error", text: "Choose a video file." }); return; }
    if (file.size > 200 * 1024 * 1024) { setMessage({ tone: "error", text: "This direct upload supports files up to 200 MB. Large or unstable uploads need the resumable upload flow." }); return; }
    setBusy(true);
    setMessage({ tone: "info", text: "Preparing a one-time private upload link…" });
    try {
      const linkResponse = await fetch(`/api/admin/lectures/${lectureId}/upload-url`, { method: "POST", cache: "no-store" });
      const linkPayload = await linkResponse.json().catch(() => ({})) as { uploadUrl?: string; error?: string };
      if (!linkResponse.ok || !linkPayload.uploadUrl) throw new Error(linkPayload.error || "Upload service could not prepare the video.");
      setStatus("uploading");
      setMessage({ tone: "info", text: "Uploading directly to the video provider. Keep this page open until it finishes." });
      const body = new FormData();
      body.set("file", file);
      const uploadResponse = await fetch(linkPayload.uploadUrl, { method: "POST", body });
      if (!uploadResponse.ok) throw new Error("The provider rejected this upload. Check the video format and try again.");
      setMessage({ tone: "info", text: "Upload received. Checking encoding status…" });
      try {
        const nextStatus = await refreshStatus();
        setMessage({ tone: nextStatus === "ready" ? "success" : nextStatus === "failed" ? "error" : "info", text: nextStatus === "ready" ? "Private video is ready for enrolled students." : nextStatus === "failed" ? "The provider reported a video processing error." : "Upload is complete and the provider is processing the video. Check status again in a minute." });
      } catch {
        setStatus("processing");
        setMessage({ tone: "info", text: "Upload is complete. Video processing may take a few minutes. Use Check status to refresh." });
      }
      if (inputRef.current) inputRef.current.value = "";
    } catch (error) {
      setMessage({ tone: "error", text: error instanceof Error ? error.message : "Video upload failed." });
    } finally { setBusy(false); }
  }

  async function checkStatus() {
    setBusy(true);
    try {
      const nextStatus = await refreshStatus();
      setMessage({ tone: nextStatus === "ready" ? "success" : nextStatus === "failed" ? "error" : "info", text: nextStatus === "ready" ? "Private video is ready for enrolled students." : nextStatus === "failed" ? "The provider reported a video processing error." : "Video is still processing. Check again shortly." });
    } catch (error) {
      setMessage({ tone: "error", text: error instanceof Error ? error.message : "Status check failed." });
    } finally { setBusy(false); }
  }

  return <div className="academy-video-upload">
    <div className="academy-video-upload-heading"><span>Video status</span><strong data-status={status}>{status.replaceAll("_", " ")}</strong></div>
    <label>Video file, up to 200 MB<input ref={inputRef} type="file" accept="video/*" disabled={busy}/></label>
    <div className="academy-video-upload-actions"><button type="button" onClick={upload} disabled={busy}>{busy ? "Working…" : status === "not_uploaded" ? "Upload private video" : "Replace video"}</button>{status !== "not_uploaded" && <button className="secondary" type="button" onClick={checkStatus} disabled={busy}>Check status</button>}</div>
    {message && <p className={`academy-video-message ${message.tone}`} role="status">{message.text}</p>}
  </div>;
}

export function AcademyVideoPlayer({ lectureId }: { lectureId: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [message, setMessage] = useState<Message>({ tone: "info", text: "Request secure playback to load this lesson video." });
  const [busy, setBusy] = useState(false);

  const loadPlayback = useCallback(async () => {
    setBusy(true);
    setUrl(null);
    try {
      const response = await fetch(`/api/lessons/${lectureId}/playback`, { method: "POST", cache: "no-store" });
      const payload = await response.json().catch(() => ({})) as { url?: string; error?: string };
      if (!response.ok || !payload.url) throw new Error(payload.error || "The protected lesson video is unavailable.");
      setUrl(payload.url);
      setMessage({ tone: "success", text: "Protected playback is ready. The link expires after one hour." });
    } catch (error) {
      setMessage({ tone: "error", text: error instanceof Error ? error.message : "The protected lesson video is unavailable." });
    } finally { setBusy(false); }
  }, [lectureId]);

  return <div className="academy-video-player">
    {url ? <iframe key={url} src={url} title="Protected D8 Institute lesson video" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture;" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/> : <div className="academy-video-player-state"><span className="academy-video-mark" aria-hidden="true">D8</span><p>{message.text}</p><button type="button" onClick={loadPlayback} disabled={busy}>{busy ? "Checking…" : "Load secure video"}</button></div>}
    {url && <p className={`academy-video-message ${message.tone}`} role="status">{message.text} If the link expires, request a new one to continue.</p>}
  </div>;
}
