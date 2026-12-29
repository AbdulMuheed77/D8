"use client";

import { useActionState } from "react";
import { createAcademyChapterAction, createAcademyCourseAction, createAcademyLectureAction, reviewAcademyEnrollmentAction, updateAcademyCourseStatusAction, type CourseActionState } from "./actions";

const initialState: CourseActionState = { status: "idle", message: "" };

export function CourseCreateForm() {
  const [state, action, pending] = useActionState(createAcademyCourseAction, initialState);
  return <form className="course-admin-form" action={action}>
    <div className="course-admin-form-grid"><label>Course title<input name="title" required minLength={3} maxLength={180} placeholder="Course title"/></label><label>URL slug<input name="slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="course-name"/></label></div>
    <label>Description<textarea name="description" rows={3} maxLength={4000} placeholder="What will students learn?"/></label>
    <div className="course-admin-form-grid"><label>Subject<input name="subject" required minLength={2} maxLength={80} defaultValue="Technology"/></label><label>Duration<input name="durationLabel" maxLength={80} placeholder="e.g. 12 weeks"/></label><label>Delivery<select name="deliveryMode" defaultValue="online"><option value="online">Online</option><option value="campus">Campus</option><option value="hybrid">Online & campus</option></select></label><label>Level<input name="level" maxLength={80} defaultValue="All levels"/></label><label>Teacher name<input name="teacherName" maxLength={120}/></label><label>Full fee in PKR<input name="price" inputMode="numeric" pattern="[0-9]*" placeholder="Leave blank if not set"/></label></div>
    <div className="course-admin-form-footer"><label>Publication<select name="status" defaultValue="draft"><option value="draft">Save as draft</option><option value="published">Publish to catalogue</option></select></label><button className="home-button primary" type="submit" disabled={pending}>{pending ? "Saving…" : "Create course"}</button></div>
    {state.message && <p className={`course-admin-state ${state.status}`} role="status">{state.id ? <><span>{state.message} </span><a href={`/admin/courses/${state.id}`}>Manage course content →</a></> : state.message}</p>}
  </form>;
}

export function ChapterCreateForm({ courseId }: { courseId: string }) {
  const [state, action, pending] = useActionState(createAcademyChapterAction, initialState);
  return <form className="course-admin-inline-form" action={action}><input type="hidden" name="courseId" value={courseId}/><label>New chapter<input name="title" required minLength={2} maxLength={180} placeholder="Chapter title"/></label><label>Description<input name="description" maxLength={2000} placeholder="Optional overview"/></label><button type="submit" disabled={pending}>{pending ? "Adding…" : "Add chapter"}</button>{state.message && <p className={`course-admin-state ${state.status}`} role="status">{state.message}</p>}</form>;
}

export function CourseStatusForm({ courseId, status }: { courseId: string; status: "draft" | "published" | "archived" }) {
  const [state, action, pending] = useActionState(updateAcademyCourseStatusAction, initialState);
  return <form className="course-status-form" action={action}><input type="hidden" name="id" value={courseId}/><label>Publication<select name="status" defaultValue={status}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select></label><button type="submit" disabled={pending}>{pending ? "Saving…" : "Save status"}</button>{state.message && <p className={`course-admin-state ${state.status}`} role="status">{state.message}</p>}</form>;
}

export function LectureCreateForm({ chapterId }: { chapterId: string }) {
  const [state, action, pending] = useActionState(createAcademyLectureAction, initialState);
  return <form className="course-admin-inline-form lesson-create-form" action={action}><input type="hidden" name="chapterId" value={chapterId}/><label>Lesson title<input name="title" required minLength={2} maxLength={180} placeholder="Lesson title"/></label><label>Summary<input name="description" maxLength={4000} placeholder="Optional summary"/></label><label>Minutes<input name="duration" inputMode="numeric" pattern="[0-9]*" placeholder="e.g. 12"/></label><label className="course-preview-check"><input type="checkbox" name="isPreview"/> Free preview</label><button type="submit" disabled={pending}>{pending ? "Adding…" : "Add lesson"}</button>{state.message && <p className={`course-admin-state ${state.status}`} role="status">{state.message}</p>}</form>;
}

type ReceiptOption = { id: string; receipt_number: string; amount: number | string; currency: string; student_id: string };
export function EnrollmentReviewForm({ enrollmentId, studentId, coursePrice, currentStatus, receipts }: { enrollmentId: string; studentId: string; coursePrice: number | null; currentStatus: string; receipts: ReceiptOption[] }) {
  const [state, action, pending] = useActionState(reviewAcademyEnrollmentAction, initialState);
  const eligibleReceipts = receipts.filter((receipt) => receipt.student_id === studentId && receipt.currency === "PKR" && Number(receipt.amount) >= (coursePrice ?? 0));
  return <form className="enrollment-review-form" action={action}>
    <input type="hidden" name="id" value={enrollmentId}/>
    <label>Status<select name="status" defaultValue={currentStatus === "requested" ? "awaiting_payment" : currentStatus}><option value="awaiting_payment">Awaiting payment</option><option value="active">Active</option><option value="paused">Paused</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option><option value="refunded">Refunded</option></select></label>
    {coursePrice !== null && coursePrice > 0 && <label>Verified receipt<select name="receiptId" defaultValue=""><option value="">Choose a PKR receipt</option>{eligibleReceipts.map((receipt) => <option key={receipt.id} value={receipt.id}>{receipt.receipt_number} · PKR {Number(receipt.amount).toLocaleString()}</option>)}</select></label>}
    {!(coursePrice !== null && coursePrice > 0) && <input type="hidden" name="receiptId" value=""/>}
    <label>Review note<input name="note" maxLength={1000} placeholder="Optional admin note"/></label>
    <button type="submit" disabled={pending}>{pending ? "Saving…" : "Save review"}</button>
    {state.message && <p className={`course-admin-state ${state.status}`} role="status">{state.message}</p>}
  </form>;
}
