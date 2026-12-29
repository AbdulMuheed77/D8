"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveStudent } from "@/lib/auth/guards";

export type EnrollmentActionState = { status: "idle" | "saved" | "error"; message: string; enrollmentStatus?: string };
export async function requestAcademyEnrollmentAction(_state: EnrollmentActionState, formData: FormData): Promise<EnrollmentActionState> {
  const parsed = z.string().uuid().safeParse(formData.get("courseId"));
  if (!parsed.success) return { status: "error", message: "Choose a valid course." };
  try {
    const { supabase } = await requireActiveStudent();
    const { data, error } = await supabase.rpc("request_academy_enrollment", { p_course_id: parsed.data });
    if (error || !data) return { status: "error", message: "Your request could not be saved. Sign in again and retry." };
    const row = Array.isArray(data) ? data[0] : data;
    const enrollmentStatus = typeof row?.status === "string" ? row.status : "requested";
    revalidatePath("/app/courses");
    revalidatePath("/admin/courses");
    return { status: "saved", enrollmentStatus, message: enrollmentStatus === "active" ? "You are already enrolled. Open the course to continue." : enrollmentStatus === "awaiting_payment" ? "Your request is saved. D8 will verify payment before activating course access." : "Your request is saved for D8 review." };
  } catch { return { status: "error", message: "Your request could not be saved. Sign in again and retry." }; }
}
