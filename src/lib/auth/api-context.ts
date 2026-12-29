import "server-only";
import { cookies } from "next/headers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { hashSessionToken } from "./device-session";

export async function getApiAppContext(roles: readonly ("student" | "teacher" | "admin" | "owner")[]) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { ok: false as const, status: 401 as const };
    const sessionToken = (await cookies()).get("qg-app-session")?.value;
    if (!sessionToken) return { ok: false as const, status: 401 as const };
    const { data: validSession, error: sessionError } = await supabase.rpc("verify_app_session", { p_session_hash: hashSessionToken(sessionToken) });
    if (sessionError || !validSession) return { ok: false as const, status: 401 as const };
    const { data: profile, error } = await supabase.from("profiles").select("id,role,status,is_onboarded").eq("id", user.id).maybeSingle();
    if (error || !profile) return { ok: false as const, status: 401 as const };
    if (!roles.includes(profile.role as "student" | "teacher" | "admin" | "owner")) return { ok: false as const, status: 403 as const };
    if (profile.status !== "active" || (profile.role === "student" && !profile.is_onboarded)) return { ok: false as const, status: 403 as const };
    return { ok: true as const, supabase, user, profile };
  } catch {
    return { ok: false as const, status: 401 as const };
  }
}
