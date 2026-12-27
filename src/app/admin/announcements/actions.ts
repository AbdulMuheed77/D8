"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveAdmin } from "@/lib/auth/guards";

const announcementSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(180),
  body: z.string().trim().min(10, "Announcement must be at least 10 characters.").max(8000),
  category: z.enum(["general", "courses", "exams", "payments", "community"]),
  audience: z.enum(["all", "students", "teachers", "admins"]),
  isPinned: z.boolean(),
  status: z.enum(["draft", "published"]),
});

export type AnnouncementActionState = { status: "idle" | "saved" | "error"; message: string };

export async function createAnnouncementAction(_previous: AnnouncementActionState, formData: FormData): Promise<AnnouncementActionState> {
  const parsed = announcementSchema.safeParse({
    title: formData.get("title"),
    body: formData.get("body"),
    category: formData.get("category"),
    audience: formData.get("audience"),
    isPinned: formData.get("isPinned") === "on",
    status: formData.get("status"),
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Review this announcement." };

  try {
    const { supabase, user } = await requireActiveAdmin();
    const { error } = await supabase.from("announcements").insert({
      title: parsed.data.title,
      body: parsed.data.body,
      category: parsed.data.category,
      audience: parsed.data.audience,
      is_pinned: parsed.data.isPinned,
      status: parsed.data.status,
      starts_at: parsed.data.status === "published" ? new Date().toISOString() : null,
      created_by: user.id,
    });
    if (error) return { status: "error", message: "Announcement could not be saved. Check access and try again." };
    revalidatePath("/admin/announcements");
    revalidatePath("/app/announcements");
    return { status: "saved", message: parsed.data.status === "published" ? "Announcement published." : "Draft saved." };
  } catch {
    return { status: "error", message: "Announcement could not be saved. Please sign in again and retry." };
  }
}

const statusSchema = z.object({ id: z.string().uuid(), status: z.enum(["draft", "published", "archived"]) });

export async function updateAnnouncementStatusAction(_previous: AnnouncementActionState, formData: FormData): Promise<AnnouncementActionState> {
  const parsed = statusSchema.safeParse({ id: formData.get("id"), status: formData.get("status") });
  if (!parsed.success) return { status: "error", message: "Choose a valid announcement status." };
  try {
    const { supabase } = await requireActiveAdmin();
    const changes = {
      status: parsed.data.status,
      starts_at: parsed.data.status === "published" ? new Date().toISOString() : null,
      ends_at: parsed.data.status === "archived" ? new Date().toISOString() : null,
    };
    const { data, error } = await supabase.from("announcements").update(changes).eq("id", parsed.data.id).select("id").maybeSingle();
    if (error || !data) return { status: "error", message: "Announcement status could not be saved." };
    revalidatePath("/admin/announcements");
    revalidatePath("/app/announcements");
    return { status: "saved", message: "Announcement status updated." };
  } catch {
    return { status: "error", message: "Announcement status could not be saved. Please sign in again." };
  }
}

