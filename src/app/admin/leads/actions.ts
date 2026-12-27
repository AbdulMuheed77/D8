"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveAdmin } from "@/lib/auth/guards";

const updateLeadSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["new", "in_progress", "closed"]),
  adminNotes: z.string().trim().max(4000, "Notes must be 4,000 characters or fewer."),
});

export type LeadUpdateState = { status: "idle" | "saved" | "error"; message: string };

export async function updateLeadAction(_previous: LeadUpdateState, formData: FormData): Promise<LeadUpdateState> {
  const parsed = updateLeadSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
    adminNotes: formData.get("adminNotes") ?? "",
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Review this update." };

  try {
    const { supabase, user } = await requireActiveAdmin();
    const { data, error } = await supabase.from("leads")
      .update({ status: parsed.data.status, admin_notes: parsed.data.adminNotes })
      .eq("id", parsed.data.id)
      .select("id")
      .maybeSingle();
    if (error || !data) return { status: "error", message: "Lead update could not be saved. Check access and try again." };
    void user;
    revalidatePath("/admin/leads");
    return { status: "saved", message: "Lead updated." };
  } catch {
    return { status: "error", message: "Lead update could not be saved. Please sign in again and retry." };
  }
}
