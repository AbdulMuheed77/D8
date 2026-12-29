"use client";

import { useCallback, useRef, useState } from "react";

type Message = { tone: "info" | "success" | "error"; text: string };
type UploadReservation = { uploadUrl: string; name: string; size: number; lastModified: number };

const TUS_CHUNK_SIZE = 50 * 1024 * 1024;
const TUS_RETRY_DELAYS = [0, 1500, 3500, 7000, 12000];

function wait(milliseconds: number) {
  return new Promise((resolve) => window.setTimeout(resolve, milliseconds));
}

async function getTusOffset(uploadUrl: string) {
  const response = await fetch(uploadUrl, { method: "HEAD", headers: { "Tus-Resumable": "1.0.0" }, cache: "no-store" });
  const rawOffset = response.headers.get("Upload-Offset");
  const offset = rawOffset === null ? Number.NaN : Number(rawOffset);
  if (!response.ok || !Number.isSafeInteger(offset) || offset < 0) throw new Error("Upload could not resume. Request a fresh upload link and retry.");
  return offset;
}

async function uploadWithTus(uploadUrl: string, file: File, onProgress: (percent: number) => void) {
  let offset = await getTusOffset(uploadUrl);
  if (offset > file.size) throw new Error("This upload link belongs to a different file. Request a fresh upload link and retry.");
  onProgress(Math.min(100, Math.round((offset / file.size) * 100)));
  while (offset < file.size) {
    const end = Math.min(offset + TUS_CHUNK_SIZE, file.size);
    let uploaded = false;
    let lastError: unknown;
    for (let attempt = 0; attempt < TUS_RETRY_DELAYS.length; attempt += 1) {
      if (TUS_RETRY_DELAYS[attempt] > 0) await wait(TUS_RETRY_DELAYS[attempt]);
      try {
        const response = await fetch(uploadUrl, {
          method: "PATCH",
          headers: {
            "Tus-Resumable": "1.0.0",
            "Upload-Offset": String(offset),
            "Content-Type": "application/offset+octet-stream",
          },
          body: file.slice(offset, end),
          cache: "no-store",
        });
        if (response.status === 204) {
          const responseOffset = Number(response.headers.get("Upload-Offset"));
          offset = Number.isSafeInteger(responseOffset) && responseOffset >= end ? responseOffset : end;
          onProgress(Math.min(100, Math.round((offset / file.size) * 100)));
          uploaded = true;
          break;
        }
        if (response.status >= 400 && response.status < 500) throw new Error("The video provider rejected this upload. Request a fresh link and try again.");
        throw new Error("The video provider is temporarily unavailable.");
      } catch (error) {
        lastError = error;
        if (error instanceof Error && error.message.startsWith("The video provider rejected")) throw error;
        if (attempt === TUS_RETRY_DELAYS.length - 1) break;
        offset = await getTusOffset(uploadUrl);
        if (offset >= file.size) {
          onProgress(100);
          return;
        }
      }
    }
    if (!uploaded && offset < file.size) throw lastError instanceof Error ? lastError : new Error("Video upload could not be resumed.");
  }
}

export function AcademyVideoUpload({ lectureId, initialStatus }: { lectureId: string; initialStatus: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(initialStatus);
  const [message, setMessage] = useState<Message | null>(null);
  const [progress, setProgress] = useState<number | null>(null);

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
    setBusy(true);
    setProgress(0);
    setMessage({ tone: "info", text: "Preparing a resumable private upload link…" });
    try {
      const reservationKey = `d8-stream-upload:${lectureId}`;
      let reservation: UploadReservation | null = null;
      try {
        const saved = sessionStorage.getItem(reservationKey);
        if (saved) {
          const candidate = JSON.parse(saved) as Partial<UploadReservation>;
          if (typeof candidate.uploadUrl === "string" && candidate.name === file.name && candidate.size === file.size && candidate.lastModified === file.lastModified) {
            reservation = candidate as UploadReservation;
          }
        }
      } catch { reservation = null; }
      if (!reservation) {
        const linkResponse = await fetch(`/api/admin/lectures/${lectureId}/upload-url`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fileSize: file.size }),
          cache: "no-store",
        });
        const linkPayload = await linkResponse.json().catch(() => ({})) as { uploadUrl?: string; error?: string };
        if (!linkResponse.ok || !linkPayload.uploadUrl) throw new Error(linkPayload.error || "Upload service could not prepare the video.");
        reservation = { uploadUrl: linkPayload.uploadUrl, name: file.name, size: file.size, lastModified: file.lastModified };
        try { sessionStorage.setItem(reservationKey, JSON.stringify(reservation)); } catch { /* The in-memory link can still upload this file. */ }
      }
      setStatus("uploading");
      setMessage({ tone: "info", text: "Uploading in resumable chunks. This tab can retry interrupted chunks." });
      await uploadWithTus(reservation.uploadUrl, file, setProgress);
      try { sessionStorage.removeItem(reservationKey); } catch { /* Ignore browser storage restrictions. */ }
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
    <label>Video file<input ref={inputRef} type="file" accept="video/*" disabled={busy}/></label>
    {progress !== null && <div className="academy-video-progress"><progress max={100} value={progress}/><span>{progress}%</span></div>}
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
