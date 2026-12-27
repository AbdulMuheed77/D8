"use client";

import { useActionState } from "react";
import { saveProfileAction, type ProfileActionState } from "./actions";

const initialState: ProfileActionState = { status: "idle", message: "" };

export function ProfileForm({ fullName, whatsapp, city, learningMode }: { fullName: string; whatsapp: string; city: string; learningMode: "online" | "campus" | null }) {
  const [state, formAction, pending] = useActionState(saveProfileAction, initialState);
  return <form className="profile-edit-form" action={formAction}>
    <label>Full name<input name="fullName" defaultValue={fullName} autoComplete="name" required minLength={2} maxLength={120}/></label>
    <label>WhatsApp number<input name="whatsapp" defaultValue={whatsapp} type="tel" autoComplete="tel" required pattern="^\+?[0-9][0-9 ()-]{7,19}$"/></label>
    <label>City<input name="city" defaultValue={city} autoComplete="address-level2" required minLength={2} maxLength={100}/></label>
    <label>Learning mode<select name="learningMode" defaultValue={learningMode ?? "online"}><option value="online">Online</option><option value="campus">Campus</option></select></label>
    <button className="home-button primary" type="submit" disabled={pending}>{pending ? "Saving…" : "Save profile"}</button>
    {state.message && <p className={`profile-save-state ${state.status}`} role="status">{state.message}</p>}
  </form>;
}
