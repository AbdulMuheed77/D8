"use client";

import { useState, type FormEvent } from "react";

const suggestions = [
  "Help me plan a study session",
  "Explain how to approach a difficult lesson",
  "How can I prepare for an exam?",
];

export function AssistantPanel() {
  const [message, setMessage] = useState("");
  const [draft, setDraft] = useState("");

  function prepareDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!message.trim()) return;
    setDraft(message.trim());
  }

  return <section className="assistant-chat-card" aria-label="Assistant message preview">
    <div className="assistant-chat-top"><div><span className="assistant-live-mark"><i/>Preview mode</span><h2>Learning chat</h2></div><span className="assistant-chat-avatar" aria-hidden="true">Q</span></div>
    <div className="assistant-conversation">
      <div className="assistant-welcome-message"><span className="assistant-message-mark" aria-hidden="true">Q</span><div><strong>Hi there. What are you working on?</strong><p>Ask about your study routine, course topics, or exam preparation.</p></div></div>
      {draft && <div className="assistant-draft-message"><span className="assistant-draft-label">YOUR DRAFT</span><p>{draft}</p><span className="assistant-unsent-note">Not sent: the learning assistant is not connected.</span></div>}
      <div className="assistant-suggestions" aria-label="Suggested prompts">{suggestions.map((suggestion) => <button type="button" key={suggestion} onClick={() => { setMessage(suggestion); setDraft(""); }}>{suggestion}<span aria-hidden="true">+</span></button>)}</div>
    </div>
    <form className="assistant-composer" onSubmit={prepareDraft}><label className="sr-only" htmlFor="assistant-message">Write a message</label><textarea id="assistant-message" rows={2} maxLength={500} value={message} onChange={(event) => { setMessage(event.target.value); setDraft(""); }} placeholder="Write a question about your learning..."/><div className="assistant-composer-footer"><span>{message.length}/500</span><button type="submit" disabled={!message.trim()}>Preview draft <span aria-hidden="true">&gt;</span></button></div></form>
  </section>;
}
