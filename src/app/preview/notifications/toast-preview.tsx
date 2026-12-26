"use client";

import { useState } from "react";

const examples = [
  { tone: "success", title: "Saved successfully", detail: "Your changes are ready." },
  { tone: "info", title: "New course update", detail: "A course announcement is available." },
  { tone: "warning", title: "Review needed", detail: "Check the information before continuing." },
  { tone: "error", title: "Could not complete action", detail: "Please try again or contact support." },
] as const;

type Tone = typeof examples[number]["tone"];
type Notice = { id: number; tone: Tone; title: string; detail: string };

export function ToastPreview() {
  const [notices, setNotices] = useState<Notice[]>(examples.map((notice, index) => ({ ...notice, id: index + 1 })));
  const [nextId, setNextId] = useState(5);

  function addNotice(tone: Tone) {
    const example = examples.find((item) => item.tone === tone)!;
    setNotices((current) => [...current, { ...example, id: nextId }]);
    setNextId((id) => id + 1);
  }

  return <div className="toast-preview-demo"><div className="toast-preview-controls"><p className="home-eyebrow">TRIGGER A SAMPLE</p><div>{examples.map((example) => <button type="button" className={`toast-trigger toast-trigger-${example.tone}`} key={example.tone} onClick={() => addNotice(example.tone)}>Show {example.tone}</button>)}</div><button className="toast-clear-button" type="button" onClick={() => setNotices([])}>Clear all notices</button></div><section className="toast-preview-workspace"><div><p>PORTAL ACTIVITY</p><h2>Notifications appear here.</h2><span>Use the buttons to preview each message style. These notices are local and temporary.</span></div><div className="toast-preview-skeleton"><i/><i/><i/></div></section><div className="toast-preview-stack" aria-live="polite" aria-relevant="additions removals">{notices.map((notice) => <article className={`toast-preview-item toast-preview-${notice.tone}`} role={notice.tone === "error" ? "alert" : "status"} key={notice.id}><span className="toast-preview-icon" aria-hidden="true">{notice.tone === "success" ? "✓" : notice.tone === "info" ? "i" : notice.tone === "warning" ? "!" : "×"}</span><div><strong>{notice.title}</strong><p>{notice.detail}</p></div><button type="button" aria-label={`Dismiss ${notice.tone} notice`} onClick={() => setNotices((current) => current.filter((item) => item.id !== notice.id))}>×</button></article>)}</div></div>;
}
