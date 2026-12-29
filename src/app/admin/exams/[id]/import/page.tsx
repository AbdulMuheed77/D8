import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminWorkspaceShell } from "@/components/admin-workspace-shell";
import { AdminQuestionImportPreview } from "@/components/admin-question-import-preview";
import { PortalIcon } from "@/components/portal-icon";
import { requireActiveAdmin } from "@/lib/auth/guards";
import { CreateExamQuestionForm, ImportExamQuestionsForm, UpdateExamQuestionForm } from "@/app/admin/exams/question-forms";

export const instant = false;

export default function AdminExamImportPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div className="admin-section-loading">Loading question bank...</div>}><AdminExamImportContent params={params}/></Suspense>;
}

async function AdminExamImportContent({ params }: { params: Promise<{ id: string }> }) {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const { id } = await params;
  if (configured && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) {
    const { supabase } = await requireActiveAdmin();
    const [{ data: exam, error: examError }, { data: questions, error: questionError }] = await Promise.all([
      supabase.from("academy_exams").select("id, title, total_marks, status").eq("id", id).maybeSingle(),
      supabase.from("academy_exam_questions").select("id, prompt, question_type, options, correct_option, marks, time_limit_seconds, sort_order, is_active").eq("exam_id", id).order("sort_order").limit(200),
    ]);
    if (examError || !exam) notFound();
    const items = (questions ?? []) as Array<{ id: string; prompt: string; question_type: "multiple_choice" | "true_false"; options: string[]; correct_option: number; marks: number; time_limit_seconds: number; sort_order: number; is_active: boolean }>;
    const activeCount = items.filter((question) => question.is_active).length;
    const activeMarks = items.filter((question) => question.is_active).reduce((sum, question) => sum + Number(question.marks), 0);
    return <AdminWorkspaceShell active="exams" title="Question bank"><div className="admin-detail-breadcrumb"><Link href="/admin/exams">Exams</Link><span>/</span><Link href={`/admin/exams/${exam.id}`}>{exam.title}</Link><span>/</span>Question bank</div>
      <section className="admin-section-hero"><div><p className="home-eyebrow">PRIVATE QUESTION BANK</p><h1>{exam.title}</h1><p>Author and validate assessment questions. Correct answers are limited to authorized admins.</p></div><span className="admin-welcome-mark"><PortalIcon name="exams"/></span></section>
      <section className="admin-section-status-grid" aria-label="Question bank totals"><article><span>Question records</span><strong>{questionError ? "Unavailable" : items.length}</strong></article><article><span>Active questions</span><strong>{questionError ? "Unavailable" : activeCount}</strong></article><article><span>Active marks</span><strong>{questionError ? "Unavailable" : `${activeMarks} / ${exam.total_marks}`}</strong></article></section>
      <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Student delivery is still disabled</strong> - this private bank does not start attempts or reveal answer keys to student accounts. Excel workbooks are not supported yet.</p></div>
      {exam.status === "archived" && <div className="admin-exam-archived-note" role="status">This exam is archived. Its question bank is read-only.</div>}
      {exam.status !== "archived" && <><CreateExamQuestionForm examId={exam.id}/><ImportExamQuestionsForm examId={exam.id}/></>}
      {questionError ? <section className="admin-results-empty" role="alert"><span className="admin-record-empty-icon"><PortalIcon name="exams"/></span><div><h2>Questions could not load</h2><p>Refresh and retry. The exam record has not been changed.</p></div></section> : !items.length ? <section className="admin-results-empty"><span className="admin-record-empty-icon"><PortalIcon name="exams"/></span><div><span className="admin-record-status">NO QUESTIONS</span><h2>The question bank is empty.</h2><p>Add questions individually or import a validated CSV file. No student can read this content yet.</p></div></section> : <section className="admin-question-list" aria-label="Question bank">{items.map((question) => <article className={`admin-question-card${question.is_active ? "" : " is-archived"}`} key={question.id}><div className="admin-question-card-head"><span>Question {question.sort_order}</span><span className={question.is_active ? "admin-question-active" : "admin-question-inactive"}>{question.is_active ? "Active" : "Archived"}</span></div><h2>{question.prompt}</h2><ol>{question.options.map((option, index) => <li className={index + 1 === question.correct_option ? "is-correct" : ""} key={`${question.id}-${index}`}><span>{String.fromCharCode(65 + index)}</span>{option}{index + 1 === question.correct_option && <strong>Correct answer</strong>}</li>)}</ol><p className="admin-question-meta">{question.question_type === "true_false" ? "True / false" : "Multiple choice"} · {question.marks} marks · {question.time_limit_seconds} seconds</p>{exam.status !== "archived" && <details><summary>Edit or archive question</summary><UpdateExamQuestionForm examId={exam.id} question={{ id: question.id, prompt: question.prompt, questionType: question.question_type, options: question.options, correctOption: question.correct_option, marks: String(question.marks), seconds: question.time_limit_seconds, isActive: question.is_active, sortOrder: question.sort_order }}/></details>}</article>)}</section>}
      <footer className="student-footer"><span>Question content and answer keys remain restricted to admins.</span><Link href={`/admin/exams/${exam.id}`}>Back to exam details</Link></footer>
    </AdminWorkspaceShell>;
  }
  if (configured && id !== "preview") notFound();
  if (configured) await requireActiveAdmin();

  return <AdminWorkspaceShell active="exams" title="Question import"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Preview only</strong> - connect an exam record to author or import real question content.</p></div><div className="admin-detail-breadcrumb"><Link href="/admin/exams">Exams</Link><span>/</span><Link href="/admin/exams/preview">Exam details</Link><span>/</span>Import questions</div><section className="admin-section-hero"><div><p className="home-eyebrow">QUESTION BANK</p><h1>Import questions</h1><p>Choose a structured question file to preview the import workflow.</p></div><span className="admin-welcome-mark"><span className="admin-file-symbol">CSV</span></span></section><div className="admin-import-layout"><section className="admin-import-card"><div className="teacher-section-heading"><div><p className="home-eyebrow">UPLOAD SOURCE</p><h2>Select a question file</h2></div><span className="teacher-unavailable-pill">Not connected</span></div><AdminQuestionImportPreview/></section><aside className="admin-import-guide"><p className="home-eyebrow">IMPORT CHECKLIST</p><h2>Review before adding questions.</h2><ol><li><span>01</span>Use one question per row.</li><li><span>02</span>Include the prompt, answer choices, and correct answer.</li><li><span>03</span>Check the exam and total marks before importing.</li></ol><p>CSV import is available on a connected exam. Excel workbook support is still pending.</p></aside></div><footer className="student-footer"><span>The sample preview does not upload or store a file.</span><Link href="/admin/exams/preview">Back to exam details</Link></footer></AdminWorkspaceShell>;
}
