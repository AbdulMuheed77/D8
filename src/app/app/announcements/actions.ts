"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireActiveStudent } from "@/lib/auth/guards";

const announcementIdSchema = z.string().uuid();

export async function markAnnouncementReadAction(id: unknown): Promise<{ ok: boolean; message: string }> {
  const parsed = announcementIdSchema.safeParse(id);
  if (!parsed.success) return { ok: false, message: "This announcement could not be updated." };
  try {
    const { supabase, user } = await requireActiveStudent();
    const { error } = await supabase.from("announcement_reads").insert({ announcement_id: parsed.data, user_id: user.id });
    if (error && error.code !== "23505") return { ok: false, message: "Read status could not be saved. Please retry." };
    revalidatePath("/app/announcements");
    return { ok: true, message: "Marked as read." };
  } catch {
    return { ok: false, message: "Read status could not be saved. Please sign in again." };
  }
}

export async function markAllAnnouncementsReadAction(): Promise<{ ok: boolean; message: string }> {
  try {
    const { supabase, user } = await requireActiveStudent();
    const [{ data: announcements, error: announcementError }, { data: readRows, error: readError }] = await Promise.all([
      supabase.from("announcements").select("id").order("created_at", { ascending: false }).limit(500),
      supabase.from("announcement_reads").select("announcement_id").eq("user_id", user.id),
    ]);
    if (announcementError || readError) return { ok: false, message: "Announcements could not be updated. Please retry." };
    const readIds = new Set((readRows ?? []).map((row) => row.announcement_id));
    const pending = (announcements ?? []).filter((row) => !readIds.has(row.id));
    for (let offset = 0; offset < pending.length; offset += 25) {
      const batch = pending.slice(offset, offset + 25);
      const results = await Promise.all(batch.map((row) => supabase.from("announcement_reads").insert({ announcement_id: row.id, user_id: user.id })));
      if (results.some(({ error }) => error && error.code !== "23505")) return { ok: false, message: "Read status could not be saved. Please retry." };
    }
    revalidatePath("/app/announcements");
    return { ok: true, message: "All visible announcements are marked as read." };
  } catch {
    return { ok: false, message: "Read status could not be saved. Please sign in again." };
  }
}
