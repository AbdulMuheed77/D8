"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { onboardingSchema } from "@/lib/validation/onboarding";

export async function completeOnboardingAction(input: unknown) {
  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success) return { ok: false as const, message: parsed.error.issues[0]?.message ?? "Review your details and try again." };
  try {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.rpc("complete_onboarding", {
      p_full_name: parsed.data.fullName,
      p_whatsapp: parsed.data.whatsapp,
      p_city: parsed.data.city,
      p_learning_mode: parsed.data.learningMode,
    });
    if (error) return { ok: false as const, message: error.message };
    revalidatePath("/waiting");
    revalidatePath("/onboarding");
    return { ok: true as const };
  } catch {
    return { ok: false as const, message: "Your details were not saved. Please try again." };
  }
}
