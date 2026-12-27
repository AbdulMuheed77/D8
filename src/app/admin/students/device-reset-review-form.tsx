"use client";

import { useActionState } from "react";
import { reviewDeviceResetAction, type DeviceResetReviewState } from "./device-reset-actions";

const initialState: DeviceResetReviewState = { status: "idle", message: "" };

export function DeviceResetReviewForm({ requestId }: { requestId: string }) {
  const [state, action, pending] = useActionState(reviewDeviceResetAction, initialState);
  return <form action={action} className="admin-device-reset-review-form">
    <input type="hidden" name="requestId" value={requestId}/>
    <label>Decision<select name="status" defaultValue="approved"><option value="approved">Approve reset</option><option value="rejected">Reject request</option></select></label>
    <label>Review note<textarea name="reviewNote" maxLength={1000} placeholder="Optional note for the student"/></label>
    <button type="submit" disabled={pending}>{pending ? "Saving…" : "Save decision"}</button>
    {state.message && <p role={state.status === "error" ? "alert" : "status"} className={state.status === "error" ? "form-error" : "form-success"}>{state.message}</p>}
  </form>;
}
