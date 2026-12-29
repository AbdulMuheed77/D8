"use server";

import { z } from "zod";
import { requireActiveStudent } from "@/lib/auth/guards";

export type ExamAttemptState = {
  status: "in_progress" | "submitted" | "expired" | "tab_submitted";
  attemptId: string;
  questionId?: string;
  questionIndex?: number;
  totalQuestions: number;
  prompt?: string;
  options?: string[];
  deadlineAt?: string;
  serverNow?: string;
  tabSwitchWarnings?: number;
  score?: number;
  passed?: boolean;
  submittedAt?: string;
};

export type AttemptActionResult = { ok: true; state: ExamAttemptState } | { ok: false; message: string };

const uuid = z.string().uuid();

function stateFromUnknown(data: unknown): ExamAttemptState | null {
  if (!data || typeof data !== "object") return null;
  const item = data as Record<string, unknown>;
  if (!["in_progress", "submitted", "expired", "tab_submitted"].includes(String(item.status)) || typeof item.attemptId !== "string") return null;
  return {
    status: item.status as ExamAttemptState["status"],
    attemptId: item.attemptId,
    questionId: typeof item.questionId === "string" ? item.questionId : undefined,
    questionIndex: typeof item.questionIndex === "number" ? item.questionIndex : undefined,
    totalQuestions: typeof item.totalQuestions === "number" ? item.totalQuestions : 0,
    prompt: typeof item.prompt === "string" ? item.prompt : undefined,
    options: Array.isArray(item.options) && item.options.every((option) => typeof option === "string") ? item.options : undefined,
    deadlineAt: typeof item.deadlineAt === "string" ? item.deadlineAt : undefined,
    serverNow: typeof item.serverNow === "string" ? item.serverNow : undefined,
    tabSwitchWarnings: typeof item.tabSwitchWarnings === "number" ? item.tabSwitchWarnings : 0,
    score: typeof item.score === "number" ? item.score : Number(item.score) || undefined,
    passed: typeof item.passed === "boolean" ? item.passed : undefined,
    submittedAt: typeof item.submittedAt === "string" ? item.submittedAt : undefined,
  };
}

function safeErrorMessage(code?: string) {
  if (code === "42501") return "This exam is not assigned to the active student session.";
  if (code === "23505") return "Another timed exam is already in progress. Resume it before starting another.";
  if (code === "22023") return "The exam is closed, has no questions, or no attempts remain.";
  if (code === "57014") return "The exam request timed out. Please retry.";
  return "The exam could not be loaded. Check your connection and retry.";
}

async function invokeAttemptRpc(name: "start_exam_attempt" | "get_exam_attempt" | "answer_exam_attempt" | "report_exam_tab_leave", args: Record<string, unknown>): Promise<AttemptActionResult> {
  try {
    const { supabase } = await requireActiveStudent();
    const { data, error } = await supabase.rpc(name, args as never);
    if (error) return { ok: false, message: safeErrorMessage(error.code) };
    const state = stateFromUnknown(data);
    return state ? { ok: true, state } : { ok: false, message: "The exam service returned an invalid attempt state. Please retry." };
  } catch {
    return { ok: false, message: "Your active student session could not be confirmed. Sign in again and retry." };
  }
}

export async function startExamAttemptAction(examId: string): Promise<AttemptActionResult> {
  const parsed = uuid.safeParse(examId);
  if (!parsed.success) return { ok: false, message: "Exam record is invalid." };
  return invokeAttemptRpc("start_exam_attempt", { p_exam_id: parsed.data });
}

export async function getExamAttemptAction(attemptId: string): Promise<AttemptActionResult> {
  const parsed = uuid.safeParse(attemptId);
  if (!parsed.success) return { ok: false, message: "Attempt record is invalid." };
  return invokeAttemptRpc("get_exam_attempt", { p_attempt_id: parsed.data });
}

export async function answerExamAttemptAction(attemptId: string, questionId: string, displayedOption: number): Promise<AttemptActionResult> {
  if (!uuid.safeParse(attemptId).success || !uuid.safeParse(questionId).success || !Number.isInteger(displayedOption) || displayedOption < 1 || displayedOption > 5) {
    return { ok: false, message: "Answer selection is invalid." };
  }
  return invokeAttemptRpc("answer_exam_attempt", { p_attempt_id: attemptId, p_question_id: questionId, p_displayed_option: displayedOption });
}

export async function reportExamTabLeaveAction(attemptId: string): Promise<AttemptActionResult> {
  const parsed = uuid.safeParse(attemptId);
  if (!parsed.success) return { ok: false, message: "Attempt record is invalid." };
  return invokeAttemptRpc("report_exam_tab_leave", { p_attempt_id: parsed.data });
}
