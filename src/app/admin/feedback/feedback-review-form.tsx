"use client";

import { useActionState } from "react";
import { reviewFeedbackAction, type FeedbackReviewState } from "./actions";

const initialState: FeedbackReviewState = { status: "idle", message: "" };

export function FeedbackReviewForm({ id, status, response }: { id: string; status: "pending" | "approved" | "rejected"; response: string }) {
  const [state, formAction, pending] = useActionState(reviewFeedbackAction, initialState);
  return <form className="feedback-review-form" action={formAction}>
    <input type="hidden" name="id" value={id}/>
    <label>Review status<select name="status" defaultValue={status === "pending" ? "approved" : status}><option value="approved">Approve</option><option value="rejected">Reject</option></select></label>
    <label>Response for student<textarea name="response" rows={3} maxLength={2000} defaultValue={response} placeholder="Optional explanation shown to the student"/></label>
    <button className="home-button primary" type="submit" disabled={pending}>{pending ? "Saving…" : "Save review"}</button>
    {state.message && <span className={`feedback-action-result ${state.status}`} role="status">{state.message}</span>}
  </form>;
}
