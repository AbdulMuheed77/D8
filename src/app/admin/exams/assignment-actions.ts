"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveAdmin } from "@/lib/auth/guards";
import type { ExamActionState } from "./actions";

const schema = z.object({
  examId: z.string().uuid(),
  studentId: z.string().uuid(),
  extraTimeSeconds: z.number().int().min(0).max(3600),
});

export async function assignExamStudentAction(_previous: ExamActionState, formData: FormData): Promise<ExamActionState> {
  const parsed = schema.safeParse({
    examId: formData.get("examId"),
    studentId: formData.get("studentId"),
    extraTimeSeconds: Number(formData.get("extraTimeSeconds") ?? 0),
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Review the assignment." };
  try {
    const { supabase } = await requireActiveAdmin();
    const { error } = await supabase.from("academy_exam_assignments").insert({
      exam_id: parsed.data.examId,
      student_id: parsed.data.studentId,
      extra_time_seconds: parsed.data.extraTimeSeconds,
    });
    if (error) {
      return { status: "error", message: error.code === "23505" ? "This student is already assigned." : "Assignment could not be saved. Check the exam and student status." };
    }
    revalidatePath(`/admin/exams/${parsed.data.examId}`);
    revalidatePath("/app/exams");
    return { status: "saved", message: "Student assigned to this exam." };
  } catch {
    return { status: "error", message: "Assignment could not be saved. Sign in again and retry." };
  }
}
