"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveAdmin } from "@/lib/auth/guards";

const reviewSchema = z.object({
  studentId: z.string().uuid(),
  status: z.enum(["active", "paused", "blocked", "rejected"]),
  reason: z.string().trim().min(3, "Enter a review reason.").max(1000),
});

export type StudentReviewState = { status: "idle" | "saved" | "error"; message: string };

export async function reviewStudentAction(_previous: StudentReviewState, formData: FormData): Promise<StudentReviewState> {
  const parsed = reviewSchema.safeParse({ studentId: formData.get("studentId"), status: formData.get("status"), reason: formData.get("reason") });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Review the account update." };
  try {
    const { supabase } = await requireActiveAdmin();
    const { error } = await supabase.rpc("review_student_account", {
      p_student_id: parsed.data.studentId,
      p_status: parsed.data.status,
      p_reason: parsed.data.reason,
    });
    if (error) return { status: "error", message: "Account status could not be updated. Check the selected account and retry." };
    revalidatePath("/admin/students");
    revalidatePath(`/admin/students/${parsed.data.studentId}`);
    return { status: "saved", message: "Account status updated and recorded in the audit log." };
  } catch {
    return { status: "error", message: "Account status could not be updated. Please sign in again and retry." };
  }
}
