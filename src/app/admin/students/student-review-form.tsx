"use client";

import { useActionState } from "react";
import { reviewStudentAction, type StudentReviewState } from "./actions";

const initialState: StudentReviewState = { status: "idle", message: "" };

export function StudentReviewForm({ studentId, currentStatus }: { studentId: string; currentStatus: string }) {
  const [state, action, pending] = useActionState(reviewStudentAction, initialState);
  return <form action={action} className="admin-student-review-form">
    <input type="hidden" name="studentId" value={studentId}/>
    <label>New account status<select name="status" defaultValue={currentStatus === "pending" ? "active" : currentStatus}><option value="active">Active</option><option value="paused">Paused</option><option value="blocked">Blocked</option><option value="rejected">Rejected</option></select></label>
    <label>Review reason<textarea name="reason" minLength={3} maxLength={1000} required placeholder="Explain this account decision"/></label>
    <button type="submit" disabled={pending}>{pending ? "Saving…" : "Save account decision"}</button>
    {state.message && <p role={state.status === "error" ? "alert" : "status"} className={state.status === "error" ? "form-error" : "form-success"}>{state.message}</p>}
  </form>;
}
