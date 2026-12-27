"use client";

import { useActionState } from "react";
import { createAnnouncementAction, updateAnnouncementStatusAction, type AnnouncementActionState } from "./actions";

const initialState: AnnouncementActionState = { status: "idle", message: "" };

export function AnnouncementCreateForm() {
  const [state, formAction, pending] = useActionState(createAnnouncementAction, initialState);
  return <form className="announcement-admin-form" action={formAction}>
    <label>Title<input name="title" required minLength={3} maxLength={180} placeholder="A clear update title"/></label>
    <div className="announcement-admin-form-grid"><label>Category<select name="category" defaultValue="general"><option value="general">General</option><option value="courses">Courses</option><option value="exams">Exams</option><option value="payments">Payments</option><option value="community">Community</option></select></label><label>Audience<select name="audience" defaultValue="students"><option value="students">Students</option><option value="all">Everyone</option><option value="teachers">Teachers</option><option value="admins">Admins</option></select></label></div>
    <label>Message<textarea name="body" rows={5} required minLength={10} maxLength={8000} placeholder="Write a plain-text academy update"/></label>
    <label className="announcement-pin-control"><input type="checkbox" name="isPinned"/> Pin this announcement</label>
    <label>Status<select name="status" defaultValue="draft"><option value="draft">Save as draft</option><option value="published">Publish now</option></select></label>
    <button className="home-button primary" type="submit" disabled={pending}>{pending ? "Saving…" : "Save announcement"}</button>
    {state.message && <p className={`announcement-admin-state ${state.status}`} role="status">{state.message}</p>}
  </form>;
}

export function AnnouncementStatusForm({ id, status }: { id: string; status: "draft" | "published" | "archived" }) {
  const [state, formAction, pending] = useActionState(updateAnnouncementStatusAction, initialState);
  return <form className="announcement-status-form" action={formAction}><input type="hidden" name="id" value={id}/><label className="sr-only" htmlFor={`announcement-status-${id}`}>Announcement status</label><select id={`announcement-status-${id}`} name="status" defaultValue={status}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select><button type="submit" disabled={pending}>{pending ? "Saving…" : "Update"}</button>{state.message && <span className={`announcement-admin-state ${state.status}`} role="status">{state.message}</span>}</form>;
}
