"use client";

import { useState, type ChangeEvent } from "react";
import { useActionState } from "react";
import { createExamQuestionAction, importExamQuestionsAction, updateExamQuestionAction, type QuestionActionState } from "./question-actions";

const initialState: QuestionActionState = { status: "idle", message: "" };
type QuestionInput = { prompt: string; questionType: "multiple_choice" | "true_false"; options: string[]; correctOption: number; marks: string; seconds: number };
type StoredQuestion = QuestionInput & { id: string; isActive: boolean; sortOrder: number };

function optionText(options: string[]) { return options.join("\n"); }

export function CreateExamQuestionForm({ examId }: { examId: string }) {
  const [state, action, pending] = useActionState(createExamQuestionAction, initialState);
  return <section className="admin-exam-form-card"><div><p className="home-eyebrow">QUESTION AUTHORING</p><h2>Add a question</h2><p>Question text and answer keys remain private to admins. Student attempts are not connected.</p></div><form action={action} className="admin-exam-form"><input type="hidden" name="examId" value={examId}/>
    <label className="admin-exam-wide">Question prompt<textarea name="prompt" required minLength={8} maxLength={2000} rows={3} placeholder="Write a clear question"/></label>
    <label>Question type<select name="questionType" defaultValue="multiple_choice"><option value="multiple_choice">Multiple choice</option><option value="true_false">True / false</option></select></label>
    <label>Correct option number<input name="correctOption" required type="number" min={1} max={5} defaultValue={1}/></label>
    <label className="admin-exam-wide">Answer options, one per line<textarea name="options" required rows={4} defaultValue={"Option A\nOption B"} placeholder="Option A&#10;Option B&#10;Option C"/><small>Enter 2 to 5 unique options. True / false questions use exactly “True” then “False”.</small></label>
    <label>Marks<input name="marks" required inputMode="decimal" pattern="(?:0|[1-9][0-9]{0,5})(?:\.[0-9]{1,2})?" defaultValue="1"/></label>
    <label>Question time, seconds<input name="seconds" required type="number" min={5} max={300} defaultValue={10}/></label>
    <div className="admin-exam-wide"><button type="submit" disabled={pending}>{pending ? "Saving question…" : "Add question"}</button>{state.message && <p className={state.status === "error" ? "form-error" : "form-success"} role={state.status === "error" ? "alert" : "status"}>{state.message}</p>}</div>
  </form></section>;
}

export function UpdateExamQuestionForm({ examId, question }: { examId: string; question: StoredQuestion }) {
  const [state, action, pending] = useActionState(updateExamQuestionAction, initialState);
  return <form action={action} className="admin-exam-form admin-question-update-form"><input type="hidden" name="id" value={question.id}/><input type="hidden" name="examId" value={examId}/>
    <label className="admin-exam-wide">Prompt<textarea name="prompt" required minLength={8} maxLength={2000} rows={3} defaultValue={question.prompt}/></label>
    <label>Type<select name="questionType" defaultValue={question.questionType}><option value="multiple_choice">Multiple choice</option><option value="true_false">True / false</option></select></label>
    <label>Correct option number<input name="correctOption" type="number" required min={1} max={5} defaultValue={question.correctOption}/></label>
    <label className="admin-exam-wide">Options, one per line<textarea name="options" required rows={4} defaultValue={optionText(question.options)}/></label>
    <label>Marks<input name="marks" required inputMode="decimal" pattern="(?:0|[1-9][0-9]{0,5})(?:\.[0-9]{1,2})?" defaultValue={String(question.marks)}/></label>
    <label>Question time, seconds<input name="seconds" required type="number" min={5} max={300} defaultValue={question.seconds}/></label>
    <label>Status<select name="isActive" defaultValue={String(question.isActive)}><option value="true">Active in question bank</option><option value="false">Archived from question bank</option></select></label>
    <div className="admin-exam-wide"><button type="submit" disabled={pending}>{pending ? "Saving…" : "Save question changes"}</button>{state.message && <p className={state.status === "error" ? "form-error" : "form-success"} role={state.status === "error" ? "alert" : "status"}>{state.message}</p>}</div>
  </form>;
}

function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  const source = text.replace(/^\uFEFF/, "");
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (quoted) {
      if (char === '"' && source[index + 1] === '"') { field += '"'; index += 1; }
      else if (char === '"') quoted = false;
      else field += char;
    } else if (char === '"' && field.length === 0) quoted = true;
    else if (char === ",") { row.push(field); field = ""; }
    else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[index + 1] === "\n") index += 1;
      row.push(field); field = "";
      if (row.some((cell) => cell.trim())) rows.push(row);
      row = [];
    } else field += char;
  }
  if (quoted) throw new Error("One CSV value has an opening quote without a matching closing quote.");
  row.push(field);
  if (row.some((cell) => cell.trim())) rows.push(row);
  return rows;
}

function parseQuestionCsv(text: string): { questions: QuestionInput[]; issues: string[] } {
  const records = parseCsv(text);
  if (records.length < 2) throw new Error("Add a header row and at least one question.");
  const headers = records[0].map((cell) => cell.trim().toLocaleLowerCase());
  const requiredHeaders = ["prompt", "option_a", "option_b", "correct_option", "marks"];
  const missing = requiredHeaders.filter((header) => !headers.includes(header));
  if (missing.length) throw new Error(`Missing columns: ${missing.join(", ")}.`);
  const indexOf = (name: string) => headers.indexOf(name);
  const optionColumns = ["option_a", "option_b", "option_c", "option_d", "option_e"].filter((name) => headers.includes(name));
  const questions: QuestionInput[] = [];
  const issues: string[] = [];
  records.slice(1).forEach((cells, offset) => {
    const line = offset + 2;
    if (cells.length > headers.length) { issues.push(`Row ${line}: too many values for the header columns.`); return; }
    const prompt = (cells[indexOf("prompt")] ?? "").trim();
    const options = optionColumns.map((name) => (cells[indexOf(name)] ?? "").trim()).filter(Boolean);
    const correctText = (cells[indexOf("correct_option")] ?? "").trim().toUpperCase();
    const correctOption = /^[A-E]$/.test(correctText) ? correctText.charCodeAt(0) - 64 : Number(correctText);
    const marks = (cells[indexOf("marks")] ?? "").trim();
    const secondsText = indexOf("seconds") >= 0 ? (cells[indexOf("seconds")] ?? "").trim() : "10";
    const seconds = secondsText ? Number(secondsText) : 10;
    const rawType = indexOf("type") >= 0 ? (cells[indexOf("type")] ?? "").trim().toLocaleLowerCase() : "";
    const questionType: QuestionInput["questionType"] = rawType === "true_false" || rawType === "true/false" ? "true_false" : "multiple_choice";
    const issuesForRow: string[] = [];
    if (prompt.length < 8 || prompt.length > 2000) issuesForRow.push("prompt must be 8–2000 characters");
    if (options.length < 2 || options.length > 5) issuesForRow.push("add 2–5 options");
    if (options.some((option) => option.length > 300) || options.some((option) => !option)) issuesForRow.push("each option must have 1–300 characters");
    if (new Set(options.map((option) => option.toLocaleLowerCase())).size !== options.length) issuesForRow.push("options must be unique");
    if (!Number.isInteger(correctOption) || correctOption < 1 || correctOption > options.length) issuesForRow.push("correct_option must be 1–5 or A–E and match an option");
    if (!/^(?:0|[1-9]\d{0,5})(?:\.\d{1,2})?$/.test(marks) || Number(marks) <= 0) issuesForRow.push("marks must be a positive number");
    if (!Number.isInteger(seconds) || seconds < 5 || seconds > 300) issuesForRow.push("seconds must be 5–300");
    if (questionType === "true_false" && (options[0] !== "True" || options[1] !== "False" || options.length !== 2)) issuesForRow.push("true_false options must be True and False");
    if (rawType && !["multiple_choice", "mcq", "true_false", "true/false"].includes(rawType)) issuesForRow.push("type must be multiple_choice or true_false");
    if (issuesForRow.length) { issues.push(`Row ${line}: ${issuesForRow.join("; ")}.`); return; }
    questions.push({ prompt, options, correctOption, marks, seconds, questionType });
  });
  if (issues.length) throw new Error(issues.join(" "));
  if (questions.length > 50) throw new Error("Import up to 50 questions at a time.");
  return { questions, issues };
}

export function ImportExamQuestionsForm({ examId }: { examId: string }) {
  const [state, action, pending] = useActionState(importExamQuestionsAction, initialState);
  const [questions, setQuestions] = useState<QuestionInput[]>([]);
  const [fileName, setFileName] = useState("");
  const [localError, setLocalError] = useState("");
  const [preview, setPreview] = useState(false);

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setQuestions([]); setPreview(false); setLocalError(""); setFileName(file?.name ?? "");
    if (!file) return;
    if (!file.name.toLocaleLowerCase().endsWith(".csv")) { setLocalError("Choose a CSV file. Excel import is not available yet."); return; }
    if (file.size > 1_000_000) { setLocalError("CSV must be 1 MB or smaller."); return; }
    try {
      const parsed = parseQuestionCsv(await file.text());
      setQuestions(parsed.questions); setPreview(true);
    } catch (error) { setLocalError(error instanceof Error ? error.message : "CSV could not be parsed."); }
  }

  return <section className="admin-exam-form-card"><div><p className="home-eyebrow">CSV IMPORT</p><h2>Import questions</h2><p>CSV is parsed in this browser. Only validated question rows are sent when you confirm import. Excel files and timed attempts are not connected.</p></div><form action={action} className="admin-import-form admin-question-import-form"><input type="hidden" name="examId" value={examId}/><input type="hidden" name="rows" value={JSON.stringify(questions)}/>
    <label htmlFor={`exam-question-file-${examId}`}>Question CSV file</label><input id={`exam-question-file-${examId}`} type="file" accept=".csv,text/csv" onChange={handleFile}/><p className="admin-import-format">Columns: prompt, option_a, option_b, correct_option, marks. Optional columns: option_c, option_d, option_e, seconds, type. Correct option accepts 1–5 or A–E.</p>
    {fileName && <p className="admin-import-format">Selected: {fileName}</p>}{localError && <p className="form-error" role="alert">{localError}</p>}
    {preview && <div className="admin-question-import-preview" role="status"><strong>{questions.length} validated question{questions.length === 1 ? "" : "s"} ready</strong>{questions.slice(0, 5).map((question, index) => <p key={`${index}-${question.prompt}`}>{index + 1}. {question.prompt} · {question.marks} marks · {question.seconds}s</p>)}{questions.length > 5 && <small>Showing the first five rows.</small>}</div>}
    <button type="submit" disabled={pending || !preview || questions.length === 0}>{pending ? "Importing…" : "Import validated questions"}</button>{state.message && <p className={state.status === "error" ? "form-error" : "form-success"} role={state.status === "error" ? "alert" : "status"}>{state.message}</p>}
  </form></section>;
}
