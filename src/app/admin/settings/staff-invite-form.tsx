"use client";

import { useActionState } from "react";
import { createStaffInviteAction, type StaffInviteState } from "./staff-invite-actions";

const initialState: StaffInviteState = { status: "idle", message: "" };
const defaultExpiry = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16);

export function StaffInviteForm() {
  const [state, action, pending] = useActionState(createStaffInviteAction, initialState);
  return <form action={action} className="admin-staff-invite-form">
    <label>Staff email<input type="email" name="email" autoComplete="email" required maxLength={254} placeholder="person@example.com"/></label>
    <label>Role<select name="role" defaultValue="teacher"><option value="teacher">Teacher</option><option value="admin">Administrator</option></select></label>
    <label>Invitation expires<input type="datetime-local" name="expiresAt" defaultValue={defaultExpiry} required/></label>
    <button type="submit" disabled={pending}>{pending ? "Saving…" : "Create invitation"}</button>
    <p className="admin-inline-note">This records an invitation. Supabase email delivery must be configured separately.</p>
    {state.message && <p role={state.status === "error" ? "alert" : "status"} className={state.status === "error" ? "form-error" : "form-success"}>{state.message}</p>}
  </form>;
}
