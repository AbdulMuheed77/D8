"use client";

import { useActionState, useState } from "react";
import { saveFeedbackAction, type FeedbackActionState } from "./actions";

const topics = [
  ["courses", "Courses"],
  ["exams", "Exams"],
  ["student_portal", "Student portal"],
  ["academy_support", "Academy support"],
] as const;
const initialState: FeedbackActionState = { status: "idle", message: "" };
export type FeedbackEntry = { id: string; topic: (typeof topics)[number][0]; rating: number; message: string; consent_to_publish: boolean; status: "pending" | "approved" | "rejected"; admin_response: string; created_at: string };

export function FeedbackForm({ entry }: { entry?: FeedbackEntry }) {
  const [state, formAction, pending] = useActionState(saveFeedbackAction, initialState);
  const [rating, setRating] = useState(entry?.rating ?? 0);
  const [message, setMessage] = useState(entry?.message ?? "");
  const formId = `feedback-${entry?.id ?? "new"}`;

  return <form className="feedback-form" action={formAction} id={formId}>
    {entry && <input type="hidden" name="id" value={entry.id}/>}
    <label className="feedback-label" htmlFor={`${formId}-topic`}>What is your feedback about?</label>
    <select id={`${formId}-topic`} name="topic" defaultValue={entry?.topic ?? topics[0][0]}>
      {topics.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
    </select>
    <fieldset className="feedback-rating"><legend>How was your experience?</legend><input type="hidden" name="rating" value={rating}/><div>{[1, 2, 3, 4, 5].map((value) => <button type="button" key={value} aria-pressed={rating === value} aria-label={`${value} out of 5`} onClick={() => setRating(value)}><span aria-hidden="true">{value <= rating ? "★" : "☆"}</span><span className="feedback-rating-label">{value}</span></button>)}</div><p>Choose a rating from 1 to 5.</p></fieldset>
    <label className="feedback-label" htmlFor={`${formId}-message`}>Tell us more</label>
    <textarea id={`${formId}-message`} name="message" rows={5} minLength={10} maxLength={600} required value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Share a suggestion or describe what could be better." />
    <label className="feedback-consent"><input type="checkbox" name="consentToPublish" defaultChecked={entry?.consent_to_publish ?? false}/><span>Allow the academy to publish an approved, anonymized excerpt of this feedback.</span></label>
    <div className="feedback-form-footer"><span>{message.length}/600 characters</span><button type="submit" className="home-button primary" disabled={pending || rating === 0 || message.trim().length < 10}>{pending ? "Saving…" : entry ? "Save changes" : "Send feedback"} <span aria-hidden="true">&gt;</span></button></div>
    {state.message && <div className={`feedback-action-result ${state.status}`} role="status">{state.message}</div>}
  </form>;
}
