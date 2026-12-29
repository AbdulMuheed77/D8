"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  createExamAction,
  recordExamResultAction,
  updateExamAction,
  updateExamResultAction,
  type ExamActionState,
  type ExamResultActionState,
} from "./actions";

const examInitial: ExamActionState = { status: "idle", message: "" };
const resultInitial: ExamResultActionState = { status: "idle", message: "" };
type ExamFormValue = { id: string; title: string; description: string; instructions: string; schedule_note: string; total_marks: number; status: string };
type StudentOption = { id: string; full_name: string; student_number: string | null };

export function CreateExamForm() {
  const [state, action, pending] = useActionState(createExamAction, examInitial);
  return <section className="admin-exam-form-card"><div><p className="home-eyebrow">ASSESSMENT SETUP</p><h2>Create exam record</h2><p>Exam questions and timed attempts are not part of this record. Add a confirmed schedule before setting the status to scheduled.</p></div><form action={action} className="admin-exam-form">
    <label className="admin-exam-wide">Exam title<input name="title" required minLength={3} maxLength={180} placeholder="Enter the confirmed exam title"/></label>
    <label>Maximum marks<input name="totalMarks" required inputMode="decimal" pattern="(?:0|[1-9][0-9]{0,5})(?:\.[0-9]{1,2})?" placeholder="Set the exam total"/></label>
    <label>Status<select name="status" defaultValue="draft"><option value="draft">Draft</option><option value="scheduled">Schedule for students</option></select></label>
    <label className="admin-exam-wide">Schedule information<input name="scheduleNote" maxLength={240} placeholder="Enter confirmed date, time, or instructions"/></label>
    <label className="admin-exam-wide">Description<textarea name="description" rows={2} maxLength={2000} placeholder="Optional student-facing summary"/></label>
    <label className="admin-exam-wide">Instructions<textarea name="instructions" rows={4} maxLength={8000} placeholder="Optional confirmed exam instructions"/></label>
    <div className="admin-exam-wide"><button type="submit" disabled={pending}>{pending ? "Saving exam…" : "Save exam"}</button>{state.message && <p className={state.status === "error" ? "form-error" : "form-success"} role={state.status === "error" ? "alert" : "status"}>{state.message}{state.examId && <> <Link href={`/admin/exams/${state.examId}`}>Open exam</Link></>}</p>}</div>
  </form></section>;
}

export function UpdateExamForm({ exam }: { exam: ExamFormValue }) {
  const [state, action, pending] = useActionState(updateExamAction, examInitial);
  return <form action={action} className="admin-exam-form admin-exam-update-form"><input type="hidden" name="id" value={exam.id}/>
    <label className="admin-exam-wide">Exam title<input name="title" required minLength={3} maxLength={180} defaultValue={exam.title}/></label>
    <label>Maximum marks<input name="totalMarks" required inputMode="decimal" pattern="(?:0|[1-9][0-9]{0,5})(?:\.[0-9]{1,2})?" defaultValue={String(exam.total_marks)}/></label>
    <label>Status<select name="status" defaultValue={exam.status}><option value="draft">Draft</option><option value="scheduled">Scheduled</option><option value="completed">Completed</option><option value="archived">Archived</option></select></label>
    <label className="admin-exam-wide">Schedule information<input name="scheduleNote" maxLength={240} defaultValue={exam.schedule_note}/></label>
    <label className="admin-exam-wide">Description<textarea name="description" rows={3} maxLength={2000} defaultValue={exam.description}/></label>
    <label className="admin-exam-wide">Instructions<textarea name="instructions" rows={5} maxLength={8000} defaultValue={exam.instructions}/></label>
    <div className="admin-exam-wide"><button type="submit" disabled={pending}>{pending ? "Saving…" : "Save exam changes"}</button>{state.message && <p className={state.status === "error" ? "form-error" : "form-success"} role={state.status === "error" ? "alert" : "status"}>{state.message}</p>}</div>
  </form>;
}

export function RecordExamResultForm({ examId, examStatus, students }: { examId: string; examStatus: string; students: StudentOption[] }) {
  const [state, action, pending] = useActionState(recordExamResultAction, resultInitial);
  return <section className="admin-exam-form-card"><div><p className="home-eyebrow">MANUAL RESULT ENTRY</p><h2>Record a student result</h2><p>Enter the score after the assessment is complete. Publishing makes it visible to that student.</p></div>{students.length === 0 ? <p>No student accounts are available.</p> : <form action={action} className="admin-exam-form"><input type="hidden" name="examId" value={examId}/>
    <label className="admin-exam-wide">Student<select name="studentId" required defaultValue=""><option value="" disabled>Select a student</option>{students.map((student) => <option key={student.id} value={student.id}>{student.full_name || "Name not provided"}{student.student_number ? ` · ${student.student_number}` : ""}</option>)}</select></label>
    <label>Score<input name="score" required inputMode="decimal" pattern="(?:0|[1-9][0-9]{0,5})(?:\.[0-9]{1,2})?" placeholder="Enter score"/></label>
    <label>Publication<select name="status" defaultValue="draft"><option value="draft">Save as draft</option><option value="published" disabled={examStatus !== "completed"}>Publish to student{examStatus !== "completed" ? " after completion" : ""}</option></select></label>
    <label className="admin-exam-wide">Student-facing remarks<textarea name="remarks" rows={3} maxLength={1000} placeholder="Optional note shown with a published result"/></label>
    <div className="admin-exam-wide"><button type="submit" disabled={pending}>{pending ? "Saving result…" : "Record result"}</button>{state.message && <p className={state.status === "error" ? "form-error" : "form-success"} role={state.status === "error" ? "alert" : "status"}>{state.message}</p>}</div>
  </form>}</section>;
}

export function UpdateExamResultForm({ result, examId, totalMarks, examStatus }: { result: { id: string; score: number; status: string; remarks: string }; examId: string; totalMarks: number; examStatus: string }) {
  const [state, action, pending] = useActionState(updateExamResultAction, resultInitial);
  return <form action={action} className="admin-exam-result-edit-form"><input type="hidden" name="id" value={result.id}/><input type="hidden" name="examId" value={examId}/>
    <label>Score out of {totalMarks}<input name="score" required inputMode="decimal" pattern="(?:0|[1-9][0-9]{0,5})(?:\.[0-9]{1,2})?" defaultValue={String(result.score)}/></label>
    <label>Publication<select name="status" defaultValue={result.status}><option value="draft">Draft</option><option value="published" disabled={examStatus !== "completed"}>Published to student{examStatus !== "completed" ? " after completion" : ""}</option></select></label>
    <label className="admin-exam-wide">Student-facing remarks<textarea name="remarks" rows={2} maxLength={1000} defaultValue={result.remarks}/></label>
    <div className="admin-exam-wide"><button type="submit" disabled={pending}>{pending ? "Saving…" : "Update result"}</button>{state.message && <p className={state.status === "error" ? "form-error" : "form-success"} role={state.status === "error" ? "alert" : "status"}>{state.message}</p>}</div>
  </form>;
}
