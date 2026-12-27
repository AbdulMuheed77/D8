"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveStudent } from "@/lib/auth/guards";

const feedbackSchema = z.object({
  id: z.string().uuid().optional().or(z.literal("")),
  topic: z.enum(["courses", "exams", "student_portal", "academy_support"]),
  rating: z.coerce.number().int().min(1).max(5),
  message: z.string().trim().min(10, "Tell us a little more before sending.").max(600, "Feedback must be 600 characters or fewer."),
  consentToPublish: z.boolean(),
});

export type FeedbackActionState = { status: "idle" | "saved" | "error"; message: string };

export async function saveFeedbackAction(_previous: FeedbackActionState, formData: FormData): Promise<FeedbackActionState> {
  const parsed = feedbackSchema.safeParse({
    id: formData.get("id") ?? "",
    topic: formData.get("topic"),
    rating: formData.get("rating"),
    message: formData.get("message"),
    consentToPublish: formData.get("consentToPublish") === "on",
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Review your feedback and try again." };

  try {
    const { supabase, user } = await requireActiveStudent();
    const values = {
      topic: parsed.data.topic,
      rating: parsed.data.rating,
      message: parsed.data.message,
      consent_to_publish: parsed.data.consentToPublish,
    };
    if (parsed.data.id) {
      const { data, error } = await supabase.from("feedback").update(values)
        .eq("id", parsed.data.id).eq("status", "pending").select("id").maybeSingle();
      if (error || !data) return { status: "error", message: "This feedback is already reviewed or could not be saved." };
    } else {
      const { error } = await supabase.from("feedback").insert({ ...values, user_id: user.id });
      if (error) return { status: "error", message: "Your feedback was not saved. Please try again." };
    }
    revalidatePath("/app/feedback");
    return { status: "saved", message: parsed.data.id ? "Your pending feedback was updated." : "Your feedback was sent for academy review." };
  } catch {
    return { status: "error", message: "Your feedback was not saved. Please sign in again and retry." };
  }
}
