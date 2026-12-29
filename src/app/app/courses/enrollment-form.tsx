"use client";

import { useActionState } from "react";
import { requestAcademyEnrollmentAction, type EnrollmentActionState } from "./enrollment-actions";

const initialState: EnrollmentActionState = { status: "idle", message: "" };
export function EnrollmentRequestForm({ courseId, currentStatus }: { courseId: string; currentStatus?: string | null }) {
  const [state, action, pending] = useActionState(requestAcademyEnrollmentAction, initialState);
  const shownStatus = state.enrollmentStatus ?? currentStatus ?? null;
  if (shownStatus === "active") return <div className="course-enrollment-state active"><strong>Enrolled</strong><span>Course access is active.</span></div>;
  if (shownStatus === "paused") return <div className="course-enrollment-state paused"><strong>Access paused</strong><span>Contact D8 support if you think this is a mistake.</span></div>;
  if (shownStatus === "completed") return <div className="course-enrollment-state active"><strong>Course completed</strong><span>Your course access is complete.</span></div>;
  if (shownStatus === "awaiting_payment") return <div className="course-enrollment-state pending"><strong>Awaiting payment verification</strong><span>D8 will confirm payment before activating course access.</span></div>;
  if (shownStatus === "requested") return <div className="course-enrollment-state pending"><strong>Request under review</strong><span>D8 will review your request and update your account.</span></div>;
  return <form action={action} className="course-enrollment-form"><input type="hidden" name="courseId" value={courseId}/><button className="home-button primary" type="submit" disabled={pending}>{pending ? "Sending request…" : "Request enrolment"}</button><p>Your course access starts after D8 approves the request. Paid course activation also needs a verified payment receipt.</p>{state.message && <p className={`course-enrollment-message ${state.status}`} role="status">{state.message}</p>}</form>;
}
