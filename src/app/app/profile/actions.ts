"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { requireActiveStudent } from "@/lib/auth/guards";
import { onboardingSchema } from "@/lib/validation/onboarding";

export type ProfileActionState = { status: "idle" | "saved" | "error"; message: string };

export async function saveProfileAction(_previous: ProfileActionState, formData: FormData): Promise<ProfileActionState> {
  const parsed = onboardingSchema.safeParse({
    fullName: formData.get("fullName"),
    whatsapp: formData.get("whatsapp"),
    city: formData.get("city"),
    learningMode: formData.get("learningMode"),
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message ?? "Review your account details." };
  try {
    const { supabase, user } = await requireActiveStudent();
    const { data, error } = await supabase.from("profiles").update({
      full_name: parsed.data.fullName,
      whatsapp: parsed.data.whatsapp,
      city: parsed.data.city,
      learning_mode: parsed.data.learningMode,
    }).eq("id", user.id).select("id").maybeSingle();
    if (error || !data) return { status: "error", message: "Your profile was not saved. Please retry." };
    revalidatePath("/app/profile");
    revalidatePath("/app");
    return { status: "saved", message: "Your profile details were saved." };
  } catch {
    return { status: "error", message: "Your profile was not saved. Please sign in again." };
  }
}

export async function signOutStudentAction() {
  const { supabase } = await requireActiveStudent();
  await supabase.auth.signOut();
  const cookieStore = await cookies();
  cookieStore.delete("qg-app-session");
  redirect("/sign-in");
}
