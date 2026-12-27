"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveAdmin } from "@/lib/auth/guards";

const inviteSchema = z.object({ email: z.string().trim().toLowerCase().email().max(254), role: z.enum(["teacher", "admin"]), expiresAt: z.string().datetime({ offset: true }) });
export type StaffInviteState = { status: "idle" | "saved" | "error"; message: string };

export async function createStaffInviteAction(_previous: StaffInviteState, formData: FormData): Promise<StaffInviteState> {
  const rawExpiry = formData.get("expiresAt");
  const expiryDate = typeof rawExpiry === "string" ? new Date(rawExpiry) : null;
  if (!expiryDate || !Number.isFinite(expiryDate.getTime())) return { status: "error", message: "Choose a valid invitation expiry." };
  const parsed = inviteSchema.safeParse({ email: formData.get("email"), role: formData.get("role"), expiresAt: expiryDate.toISOString() });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Review the invite details." };
  const expiry = new Date(parsed.data.expiresAt);
  if (expiry <= new Date() || expiry.getTime() > Date.now() + 30 * 24 * 60 * 60 * 1000) return { status: "error", message: "Choose an expiry within the next 30 days." };
  try {
    const { supabase, profile } = await requireActiveAdmin();
    if (profile.role !== "owner") return { status: "error", message: "Only the academy owner can invite staff." };
    const { error } = await supabase.rpc("create_staff_invite", { p_email: parsed.data.email, p_role: parsed.data.role, p_expires_at: parsed.data.expiresAt });
    if (error) return { status: "error", message: error.message.includes("duplicate key") ? "An active invitation already exists for this email." : "The staff invitation could not be saved." };
    revalidatePath("/admin/settings");
    return { status: "saved", message: "Invitation saved. Share /staff/sign-in with the invited person. Email delivery is not configured here." };
  } catch {
    return { status: "error", message: "The staff invitation could not be saved. Please sign in again and retry." };
  }
}
