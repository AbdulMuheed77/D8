"use client";

import { useActionState } from "react";
import { updateLeadAction, type LeadUpdateState } from "./actions";

const initialState: LeadUpdateState = { status: "idle", message: "" };

export function LeadUpdateForm({ id, status, adminNotes }: { id: string; status: "new" | "in_progress" | "closed"; adminNotes: string }) {
  const [state, formAction, pending] = useActionState(updateLeadAction, initialState);
  return <form className="lead-update-form" action={formAction}>
    <input type="hidden" name="id" value={id}/>
    <label>Status<select name="status" defaultValue={status}><option value="new">New</option><option value="in_progress">In progress</option><option value="closed">Closed</option></select></label>
    <label>Private admin notes<textarea name="adminNotes" defaultValue={adminNotes} rows={3} maxLength={4000} placeholder="Follow-up details for staff only"/></label>
    <button className="home-button primary" type="submit" disabled={pending}>{pending ? "Saving…" : "Save update"}</button>
    {state.message && <p className={`lead-save-state ${state.status}`} role="status">{state.message}</p>}
  </form>;
}
