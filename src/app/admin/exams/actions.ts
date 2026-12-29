"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveAdmin } from "@/lib/auth/guards";

const marks = z.string().trim().regex(/^(?:0|[1-9]\d{0,5})(?:\.\d{1,2})?$/, "Enter a valid mark value with up to two decimal places.").refine((value) => Number(value) > 0, "Marks must be greater than zero.");
const passMark = z.string().trim().regex(/^(?:0|[1-9]\d{0,2})(?:\.\d{1,2})?$/, "Enter a pass mark from 0 to 100.").refine((value) => Number(value) <= 100, "Pass mark cannot exceed 100%.");
const score = z.string().trim().regex(/^(?:0|[1-9]\d{0,5})(?:\.\d{1,2})?$/, "Enter a valid score with up to two decimal places.");
const uuid = z.string().uuid();
const localDateTime = z.string().trim().refine((value) => {
  if (value === "") return true;
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return false;
  const [dayPart, timePart] = value.split("T");
  const [year, month, day] = dayPart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);
  const calendarDate = new Date(Date.UTC(year, month - 1, day));
  if (calendarDate.getUTCFullYear() !== year || calendarDate.getUTCMonth() !== month - 1 || calendarDate.getUTCDate() !== day || hour > 23 || minute > 59) return false;
  const date = new Date(`${value}:00+05:00`);
  return !Number.isNaN(date.getTime());
}, "Use a valid schedule date and time.");

function pakistanLocalToIso(value: string) {
  if (!value) return null;
  const date = new Date(`${value}:00+05:00`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function parseScheduleFields(formData: FormData) {
  const opensAt = localDateTime.safeParse(formData.get("opensAt") ?? "");
  const closesAt = localDateTime.safeParse(formData.get("closesAt") ?? "");
  return { opensAt, closesAt, opensAtIso: opensAt.success ? pakistanLocalToIso(opensAt.data) : null, closesAtIso: closesAt.success ? pakistanLocalToIso(closesAt.data) : null };
}

export type ExamActionState = { status: "idle" | "saved" | "error"; message: string; examId?: string };

const createExamSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(180),
  description: z.string().trim().max(2000),
  instructions: z.string().trim().max(8000),
  scheduleNote: z.string().trim().max(240),
  totalMarks: marks,
  status: z.literal("draft"),
  opensAt: localDateTime,
  closesAt: localDateTime,
  attemptsAllowed: z.number().int().min(1).max(10),
  cooldownSeconds: z.number().int().min(0).max(86400),
  passMark,
  shuffleQuestions: z.boolean(),
  shuffleOptions: z.boolean(),
  tabSwitchLimit: z.number().int().min(0).max(10),
});

export async function createExamAction(_previous: ExamActionState, formData: FormData): Promise<ExamActionState> {
  const schedule = parseScheduleFields(formData);
  const parsed = createExamSchema.safeParse({
    title: formData.get("title"), description: formData.get("description") ?? "",
    instructions: formData.get("instructions") ?? "", scheduleNote: formData.get("scheduleNote") ?? "",
    totalMarks: formData.get("totalMarks"), status: formData.get("status"),
    opensAt: schedule.opensAt.success ? schedule.opensAt.data : "!invalid!", closesAt: schedule.closesAt.success ? schedule.closesAt.data : "!invalid!",
    attemptsAllowed: Number(formData.get("attemptsAllowed") ?? 1), cooldownSeconds: Number(formData.get("cooldownSeconds") ?? 0),
    passMark: formData.get("passMark") ?? "60", shuffleQuestions: formData.get("shuffleQuestions") === "on",
    shuffleOptions: formData.get("shuffleOptions") === "on", tabSwitchLimit: Number(formData.get("tabSwitchLimit") ?? 2),
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Review the exam details." };
  try {
    const { supabase } = await requireActiveAdmin();
    const { data, error } = await supabase.from("academy_exams").insert({
      title: parsed.data.title, description: parsed.data.description, instructions: parsed.data.instructions,
      schedule_note: parsed.data.scheduleNote, total_marks: parsed.data.totalMarks, status: parsed.data.status,
      opens_at: schedule.opensAtIso, closes_at: schedule.closesAtIso, attempts_allowed: parsed.data.attemptsAllowed,
      cooldown_seconds: parsed.data.cooldownSeconds, pass_mark: parsed.data.passMark,
      shuffle_questions: parsed.data.shuffleQuestions, shuffle_options: parsed.data.shuffleOptions, tab_switch_limit: parsed.data.tabSwitchLimit,
    }).select("id").single();
    if (error || !data) return { status: "error", message: "Exam could not be saved. Check the schedule and try again." };
    revalidatePath("/admin/exams");
    revalidatePath("/admin");
    return { status: "saved", message: "Exam draft saved. Add questions before scheduling it.", examId: data.id };
  } catch {
    return { status: "error", message: "Exam could not be saved. Please sign in again and retry." };
  }
}

const updateExamSchema = z.object({
  id: uuid, title: z.string().trim().min(3).max(180), description: z.string().trim().max(2000),
  instructions: z.string().trim().max(8000), scheduleNote: z.string().trim().max(240), totalMarks: marks,
  status: z.enum(["draft", "scheduled", "completed", "archived"]),
  opensAt: localDateTime,
  closesAt: localDateTime,
  attemptsAllowed: z.number().int().min(1).max(10),
  cooldownSeconds: z.number().int().min(0).max(86400),
  passMark,
  shuffleQuestions: z.boolean(),
  shuffleOptions: z.boolean(),
  tabSwitchLimit: z.number().int().min(0).max(10),
}).superRefine((value, context) => {
  if (value.status === "scheduled" && !value.scheduleNote) context.addIssue({ code: "custom", path: ["scheduleNote"], message: "Add the confirmed exam schedule before publishing it." });
  if (value.status === "scheduled" && (!value.opensAt || !value.closesAt)) context.addIssue({ code: "custom", path: ["opensAt"], message: "Set the opening and closing time before scheduling the exam." });
  if (value.status === "scheduled" && value.opensAt && value.closesAt && pakistanLocalToIso(value.opensAt) && pakistanLocalToIso(value.closesAt)
    && new Date(pakistanLocalToIso(value.closesAt)!).getTime() <= new Date(pakistanLocalToIso(value.opensAt)!).getTime()) {
    context.addIssue({ code: "custom", path: ["closesAt"], message: "Exam closing time must be after the opening time." });
  }
});

export async function updateExamAction(_previous: ExamActionState, formData: FormData): Promise<ExamActionState> {
  const schedule = parseScheduleFields(formData);
  const parsed = updateExamSchema.safeParse({
    id: formData.get("id"), title: formData.get("title"), description: formData.get("description") ?? "",
    instructions: formData.get("instructions") ?? "", scheduleNote: formData.get("scheduleNote") ?? "",
    totalMarks: formData.get("totalMarks"), status: formData.get("status"),
    opensAt: schedule.opensAt.success ? schedule.opensAt.data : "!invalid!", closesAt: schedule.closesAt.success ? schedule.closesAt.data : "!invalid!",
    attemptsAllowed: Number(formData.get("attemptsAllowed") ?? 1), cooldownSeconds: Number(formData.get("cooldownSeconds") ?? 0),
    passMark: formData.get("passMark") ?? "60", shuffleQuestions: formData.get("shuffleQuestions") === "on",
    shuffleOptions: formData.get("shuffleOptions") === "on", tabSwitchLimit: Number(formData.get("tabSwitchLimit") ?? 2),
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Review the exam update." };
  try {
    const { supabase } = await requireActiveAdmin();
    const [{ data: activeQuestions, error: questionError }, { data: recordedResults, error: resultError }] = await Promise.all([
      supabase.from("academy_exam_questions").select("marks").eq("exam_id", parsed.data.id).eq("is_active", true),
      supabase.from("academy_exam_results").select("score").eq("exam_id", parsed.data.id),
    ]);
    if (questionError || resultError) return { status: "error", message: "Question and result totals could not be checked. Retry the exam update." };
    const questionTotal = (activeQuestions ?? []).reduce((sum, question) => sum + Number(question.marks), 0);
    if (questionTotal > Number(parsed.data.totalMarks)) return { status: "error", message: "Maximum marks cannot be lower than the active question total." };
    if ((recordedResults ?? []).some((result) => Number(result.score) > Number(parsed.data.totalMarks))) return { status: "error", message: "Maximum marks cannot be lower than a recorded student score." };
    const { data, error } = await supabase.from("academy_exams").update({
      title: parsed.data.title, description: parsed.data.description, instructions: parsed.data.instructions,
      schedule_note: parsed.data.scheduleNote, total_marks: parsed.data.totalMarks, status: parsed.data.status,
      opens_at: schedule.opensAtIso, closes_at: schedule.closesAtIso, attempts_allowed: parsed.data.attemptsAllowed,
      cooldown_seconds: parsed.data.cooldownSeconds, pass_mark: parsed.data.passMark,
      shuffle_questions: parsed.data.shuffleQuestions, shuffle_options: parsed.data.shuffleOptions, tab_switch_limit: parsed.data.tabSwitchLimit,
    }).eq("id", parsed.data.id).select("id").maybeSingle();
    if (error || !data) return { status: "error", message: "Exam update could not be saved." };
    revalidatePath("/admin/exams");
    revalidatePath(`/admin/exams/${data.id}`);
    revalidatePath(`/admin/exams/${data.id}/results`);
    revalidatePath("/app/exams");
    revalidatePath(`/app/exams/${data.id}`);
    return { status: "saved", message: "Exam details updated." };
  } catch {
    return { status: "error", message: "Exam update could not be saved. Please sign in again." };
  }
}

export type ExamResultActionState = { status: "idle" | "saved" | "error"; message: string };

const resultSchema = z.object({
  examId: uuid, studentId: uuid, score, status: z.enum(["draft", "published"]), remarks: z.string().trim().max(1000),
});

export async function recordExamResultAction(_previous: ExamResultActionState, formData: FormData): Promise<ExamResultActionState> {
  const parsed = resultSchema.safeParse({ examId: formData.get("examId"), studentId: formData.get("studentId"), score: formData.get("score"), status: formData.get("status"), remarks: formData.get("remarks") ?? "" });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Review this result." };
  try {
    const { supabase } = await requireActiveAdmin();
    const { data: exam, error: examError } = await supabase.from("academy_exams").select("id, total_marks, status").eq("id", parsed.data.examId).maybeSingle();
    if (examError || !exam) return { status: "error", message: "Exam could not be found." };
    if (Number(parsed.data.score) > Number(exam.total_marks)) return { status: "error", message: "Score cannot exceed the exam total." };
    if (exam.status === "draft" || exam.status === "archived") return { status: "error", message: "Only scheduled or completed exams can have results." };
    if (parsed.data.status === "published" && exam.status !== "completed") return { status: "error", message: "Mark the exam completed before publishing student results." };
    const { error } = await supabase.from("academy_exam_results").insert({
      exam_id: parsed.data.examId, student_id: parsed.data.studentId, score: parsed.data.score,
      status: parsed.data.status, remarks: parsed.data.remarks,
    });
    if (error) return { status: "error", message: error.code === "23505" ? "A result already exists for this student. Use its edit form below." : "Result could not be recorded. Confirm the student and score." };
    revalidatePath(`/admin/exams/${parsed.data.examId}/results`);
    revalidatePath("/admin/exams");
    revalidatePath("/app/exams");
    revalidatePath(`/app/exams/${parsed.data.examId}`);
    revalidatePath("/admin/activity");
    return { status: "saved", message: parsed.data.status === "published" ? "Result published to the student." : "Result saved as a draft." };
  } catch {
    return { status: "error", message: "Result could not be recorded. Please sign in again." };
  }
}

const updateResultSchema = z.object({
  id: uuid, examId: uuid, score, status: z.enum(["draft", "published"]), remarks: z.string().trim().max(1000),
});

export async function updateExamResultAction(_previous: ExamResultActionState, formData: FormData): Promise<ExamResultActionState> {
  const parsed = updateResultSchema.safeParse({ id: formData.get("id"), examId: formData.get("examId"), score: formData.get("score"), status: formData.get("status"), remarks: formData.get("remarks") ?? "" });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Review this result update." };
  try {
    const { supabase } = await requireActiveAdmin();
    const { data: exam, error: examError } = await supabase.from("academy_exams").select("total_marks, status").eq("id", parsed.data.examId).maybeSingle();
    if (examError || !exam) return { status: "error", message: "Exam could not be found." };
    if (Number(parsed.data.score) > Number(exam.total_marks)) return { status: "error", message: "Score cannot exceed the exam total." };
    if (exam.status === "draft" || exam.status === "archived") return { status: "error", message: "Only scheduled or completed exams can have results." };
    if (parsed.data.status === "published" && exam.status !== "completed") return { status: "error", message: "Mark the exam completed before publishing student results." };
    const { data, error } = await supabase.from("academy_exam_results").update({ score: parsed.data.score, status: parsed.data.status, remarks: parsed.data.remarks })
      .eq("id", parsed.data.id).eq("exam_id", parsed.data.examId).select("id").maybeSingle();
    if (error || !data) return { status: "error", message: "Result update could not be saved." };
    revalidatePath(`/admin/exams/${parsed.data.examId}/results`);
    revalidatePath("/app/exams");
    revalidatePath(`/app/exams/${parsed.data.examId}`);
    revalidatePath("/admin/activity");
    return { status: "saved", message: parsed.data.status === "published" ? "Result is published to the student." : "Result is saved as a draft." };
  } catch {
    return { status: "error", message: "Result update could not be saved. Please sign in again." };
  }
}
