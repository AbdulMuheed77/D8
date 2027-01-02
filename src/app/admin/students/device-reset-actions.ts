"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveAdmin } from "@/lib/auth/guards";

const schema = z.object({ requestId: z.string().uuid(), status: z.enum(["approved", "rejected"]), reviewNote: z.string().trim().max(1000) });
export type DeviceResetReviewState = { status: "idle" | "saved" | "error"; message: string };

export async function reviewDeviceResetAction(_previous: DeviceResetReviewState, formData: FormData): Promise<DeviceResetReviewState> {
  const parsed = schema.safeParse({ requestId: formData.get("requestId"), status: formData.get("status"), reviewNote: formData.get("reviewNote") ?? "" });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Review this decision." };
  try {
    const { supabase } = await requireActiveAdmin();
    const { data, error } = await supabase.rpc("review_device_reset_request", {
      p_request_id: parsed.data.requestId,
      p_status: parsed.data.status,
      p_note: parsed.data.reviewNote || null,
    });
    if (error || !data) return { status: "error", message: "This request may already be reviewed or you may not have access." };
    revalidatePath("/admin/students");
    revalidatePath("/admin/device-resets");
    revalidatePath(`/admin/students/${data.user_id}`);
    return { status: "saved", message: "Device reset request reviewed." };
  } catch {
    return { status: "error", message: "Could not save this review. Please sign in again and retry." };
  }
}
