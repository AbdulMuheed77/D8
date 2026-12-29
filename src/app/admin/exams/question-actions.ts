"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveAdmin } from "@/lib/auth/guards";

export type QuestionActionState = { status: "idle" | "saved" | "error"; message: string };

const uuid = z.string().uuid();
const marks = z.string().trim().regex(/^(?:0|[1-9]\d{0,5})(?:\.\d{1,2})?$/, "Enter marks with up to two decimal places.")
  .refine((value) => Number(value) > 0, "Marks must be greater than zero.");
const questionType = z.enum(["multiple_choice", "true_false"]);
const questionSchema = z.object({
  prompt: z.string().trim().min(8, "Question text must be at least 8 characters.").max(2000),
  questionType,
  options: z.array(z.string().trim().min(1).max(300)).min(2).max(5),
  correctOption: z.number().int().min(1).max(5),
  marks,
  seconds: z.number().int().min(5).max(300),
}).superRefine((question, context) => {
  if (question.correctOption > question.options.length) context.addIssue({ code: "custom", path: ["correctOption"], message: "Choose a correct option that exists." });
  if (question.questionType === "true_false" && (question.options.length !== 2 || question.options[0] !== "True" || question.options[1] !== "False")) {
    context.addIssue({ code: "custom", path: ["options"], message: "True/false options must be listed as True and False." });
  }
  if (new Set(question.options.map((option) => option.toLocaleLowerCase())).size !== question.options.length) {
    context.addIssue({ code: "custom", path: ["options"], message: "Each answer option must be unique." });
  }
});

function readQuestion(formData: FormData) {
  const rawOptions = formData.get("options");
  const options = typeof rawOptions === "string" ? rawOptions.split(/\r?\n/).map((option) => option.trim()).filter(Boolean) : [];
  return questionSchema.safeParse({
    prompt: formData.get("prompt"), questionType: formData.get("questionType"), options,
    correctOption: Number(formData.get("correctOption")), marks: formData.get("marks"), seconds: Number(formData.get("seconds")),
  });
}

type ExamCheck = { ok: false; error: string } | { ok: true; supabase: Awaited<ReturnType<typeof requireActiveAdmin>>["supabase"] };

async function checkExamAndMarks(examId: string, addedMarks: number, excludeQuestionId?: string): Promise<ExamCheck> {
  const { supabase } = await requireActiveAdmin();
  const [{ data: exam, error: examError }, { data: questionRows, error: questionsError }] = await Promise.all([
    supabase.from("academy_exams").select("id, total_marks, status").eq("id", examId).maybeSingle(),
    supabase.from("academy_exam_questions").select("id, marks").eq("exam_id", examId).eq("is_active", true),
  ]);
  if (examError || !exam) return { ok: false, error: "Exam could not be found." };
  if (exam.status === "archived") return { ok: false, error: "Archived exams cannot have question changes." };
  if (questionsError) return { ok: false, error: "Question totals could not be checked. Retry." };
  const currentMarks = (questionRows ?? []).filter((row) => row.id !== excludeQuestionId).reduce((sum, row) => sum + Number(row.marks), 0);
  if (addedMarks > Number(exam.total_marks)) return { ok: false, error: "Question marks cannot exceed this exam's maximum." };
  if (currentMarks + addedMarks > Number(exam.total_marks)) return { ok: false, error: "Active question marks would exceed the exam maximum." };
  return { ok: true, supabase };
}

export async function createExamQuestionAction(_previous: QuestionActionState, formData: FormData): Promise<QuestionActionState> {
  const examId = formData.get("examId");
  const parsed = readQuestion(formData);
  if (!uuid.safeParse(examId).success) return { status: "error", message: "Exam record is invalid." };
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Review the question details." };
  try {
    const checked = await checkExamAndMarks(String(examId), Number(parsed.data.marks));
    if (!checked.ok) return { status: "error", message: checked.error };
    const { data: last, error: orderError } = await checked.supabase.from("academy_exam_questions").select("sort_order").eq("exam_id", String(examId)).order("sort_order", { ascending: false }).limit(1).maybeSingle();
    if (orderError) return { status: "error", message: "Question position could not be assigned. Retry." };
    const { error } = await checked.supabase.from("academy_exam_questions").insert({
      exam_id: String(examId), prompt: parsed.data.prompt, question_type: parsed.data.questionType,
      options: parsed.data.options, correct_option: parsed.data.correctOption, marks: parsed.data.marks,
      time_limit_seconds: parsed.data.seconds, sort_order: (last?.sort_order ?? 0) + 1,
    });
    if (error) return { status: "error", message: error.code === "23505" ? "Another question was added at the same time. Retry." : "Question could not be saved. Review the exam and question values." };
    revalidatePath(`/admin/exams/${examId}/import`);
    revalidatePath(`/admin/exams/${examId}`);
    return { status: "saved", message: "Question saved to the private exam bank." };
  } catch {
    return { status: "error", message: "Question could not be saved. Sign in again and retry." };
  }
}

const updateQuestionSchema = questionSchema.extend({ id: uuid, isActive: z.boolean() });

export async function updateExamQuestionAction(_previous: QuestionActionState, formData: FormData): Promise<QuestionActionState> {
  const examId = formData.get("examId");
  const parsedQuestion = readQuestion(formData);
  const parsedUpdate = updateQuestionSchema.safeParse({
    ...(parsedQuestion.success ? parsedQuestion.data : {}),
    id: formData.get("id"), isActive: formData.get("isActive") === "true",
  });
  if (!uuid.safeParse(examId).success) return { status: "error", message: "Exam record is invalid." };
  if (!parsedUpdate.success) return { status: "error", message: parsedUpdate.error.issues[0]?.message ?? "Review the question update." };
  try {
    const { supabase } = await requireActiveAdmin();
    const { data: previous, error: previousError } = await supabase.from("academy_exam_questions").select("id, marks, is_active").eq("id", parsedUpdate.data.id).eq("exam_id", String(examId)).maybeSingle();
    if (previousError || !previous) return { status: "error", message: "Question could not be found." };
    const effectiveMarks = parsedUpdate.data.isActive ? Number(parsedUpdate.data.marks) : 0;
    const checked = await checkExamAndMarks(String(examId), effectiveMarks, previous.id);
    if (!checked.ok) return { status: "error", message: checked.error };
    const { error } = await checked.supabase.from("academy_exam_questions").update({
      prompt: parsedUpdate.data.prompt, question_type: parsedUpdate.data.questionType, options: parsedUpdate.data.options,
      correct_option: parsedUpdate.data.correctOption, marks: parsedUpdate.data.marks, time_limit_seconds: parsedUpdate.data.seconds,
      is_active: parsedUpdate.data.isActive,
    }).eq("id", parsedUpdate.data.id).eq("exam_id", String(examId));
    if (error) return { status: "error", message: "Question changes could not be saved." };
    revalidatePath(`/admin/exams/${examId}/import`);
    revalidatePath(`/admin/exams/${examId}`);
    return { status: "saved", message: "Question changes saved." };
  } catch {
    return { status: "error", message: "Question changes could not be saved. Sign in again and retry." };
  }
}

const importRowSchema = questionSchema;
const importQuestionsSchema = z.object({ examId: uuid, rows: z.array(importRowSchema).min(1).max(50) });

export async function importExamQuestionsAction(_previous: QuestionActionState, formData: FormData): Promise<QuestionActionState> {
  let rawRows: unknown;
  try { rawRows = JSON.parse(String(formData.get("rows") ?? "")); }
  catch { return { status: "error", message: "The parsed question list is invalid. Choose the CSV again." }; }
  const parsed = importQuestionsSchema.safeParse({ examId: formData.get("examId"), rows: rawRows });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Review the imported questions." };
  try {
    const totalMarks = parsed.data.rows.reduce((sum, row) => sum + Number(row.marks), 0);
    const checked = await checkExamAndMarks(parsed.data.examId, totalMarks);
    if (!checked.ok) return { status: "error", message: checked.error };
    const { data: last, error: orderError } = await checked.supabase.from("academy_exam_questions").select("sort_order").eq("exam_id", parsed.data.examId).order("sort_order", { ascending: false }).limit(1).maybeSingle();
    if (orderError) return { status: "error", message: "Question positions could not be assigned. Retry." };
    const start = (last?.sort_order ?? 0) + 1;
    const rows = parsed.data.rows.map((row, index) => ({
      exam_id: parsed.data.examId, prompt: row.prompt, question_type: row.questionType, options: row.options,
      correct_option: row.correctOption, marks: row.marks, time_limit_seconds: row.seconds, sort_order: start + index,
    }));
    const { error } = await checked.supabase.from("academy_exam_questions").insert(rows);
    if (error) return { status: "error", message: error.code === "23505" ? "Another question set was imported at the same time. Refresh and retry." : "Import failed. No question rows were saved." };
    revalidatePath(`/admin/exams/${parsed.data.examId}/import`);
    revalidatePath(`/admin/exams/${parsed.data.examId}`);
    return { status: "saved", message: `${rows.length} question${rows.length === 1 ? "" : "s"} imported to the private bank.` };
  } catch {
    return { status: "error", message: "Import could not be saved. Sign in again and retry." };
  }
}
