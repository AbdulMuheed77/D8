"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveAdmin } from "@/lib/auth/guards";

const reviewSchema = z.object({ id: z.string().uuid(), status: z.enum(["approved", "rejected"]), response: z.string().trim().max(2000) });
export type FeedbackReviewState = { status: "idle" | "saved" | "error"; message: string };

export async function reviewFeedbackAction(_previous: FeedbackReviewState, formData: FormData): Promise<FeedbackReviewState> {
  const parsed = reviewSchema.safeParse({ id: formData.get("id"), status: formData.get("status"), response: formData.get("response") ?? "" });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Review details are invalid." };
  try {
    const { supabase, user } = await requireActiveAdmin();
    const { data, error } = await supabase.from("feedback").update({
      status: parsed.data.status,
      admin_response: parsed.data.response,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    }).eq("id", parsed.data.id).select("id").maybeSingle();
    if (error || !data) return { status: "error", message: "Feedback review could not be saved." };
    revalidatePath("/admin/feedback");
    revalidatePath("/app/feedback");
    return { status: "saved", message: `Feedback ${parsed.data.status}.` };
  } catch {
    return { status: "error", message: "Feedback review could not be saved. Please sign in again." };
  }
}
