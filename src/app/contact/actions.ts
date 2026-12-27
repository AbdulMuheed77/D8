"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const contactLeadSchema = z.object({
  name: z.string().trim().min(2, "Enter your name.").max(120, "Name must be 120 characters or fewer."),
  email: z.string().trim().email("Enter a valid email address.").max(254),
  topic: z.enum(["course", "enrolment", "learning", "other"]),
  message: z.string().trim().min(10, "Please add a little more detail.").max(3000, "Your message is too long."),
  privacyAcknowledged: z.literal(true, { error: "Please confirm the privacy notice." }),
  website: z.string().max(0, "The form could not be submitted."),
});

export type ContactLeadState = { status: "idle" | "success" | "error"; message: string };

export async function submitContactLeadAction(_previous: ContactLeadState, formData: FormData): Promise<ContactLeadState> {
  const parsed = contactLeadSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    topic: formData.get("topic"),
    message: formData.get("message"),
    privacyAcknowledged: formData.get("privacyAcknowledged") === "on",
    website: formData.get("website") ?? "",
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Review the form and try again." };

  try {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.rpc("submit_lead", {
      p_name: parsed.data.name,
      p_email: parsed.data.email,
      p_topic: parsed.data.topic,
      p_message: parsed.data.message,
      p_privacy_acknowledged: parsed.data.privacyAcknowledged,
    });
    if (error?.code === "P0001") return { status: "error", message: "Too many requests from this email. Please try again later." };
    if (error) return { status: "error", message: "Your message was not saved. Please try again." };
    revalidatePath("/admin/leads");
    return { status: "success", message: "Your message has been sent to the academy team. We will follow up using the email you provided." };
  } catch {
    return { status: "error", message: "The contact service is temporarily unavailable. Your message was not sent." };
  }
}
