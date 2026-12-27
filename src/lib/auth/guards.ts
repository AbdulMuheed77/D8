import "server-only";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { hashSessionToken } from "./device-session";

export type AppRole = "student" | "teacher" | "admin" | "owner";
export type AccountStatus = "pending" | "active" | "paused" | "blocked" | "rejected";

export async function requireProfile() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");
  const appSessionToken = (await cookies()).get("qg-app-session")?.value;
  if (!appSessionToken) redirect("/session-moved");
  const { data: appSession, error: sessionError } = await supabase.rpc("verify_app_session", {
    p_session_hash: hashSessionToken(appSessionToken),
  });
  if (sessionError || !appSession) redirect("/session-moved");
  const { data: profile, error } = await supabase.from("profiles").select("id, role, status, is_onboarded, full_name, student_number, status_reason").eq("id", user.id).maybeSingle();
  if (error || !profile) redirect("/sign-in?error=profile");
  return { supabase, user, profile: { ...profile, role: profile.role as AppRole, status: profile.status as AccountStatus } };
}

export async function requireRole(allowed: readonly AppRole[]) {
  const context = await requireProfile();
  if (!allowed.includes(context.profile.role)) redirect("/no-permission");
  return context;
}

export async function requireActiveStudent() {
  const context = await requireRole(["student"]);
  if (!context.profile.is_onboarded) redirect("/onboarding");
  if (context.profile.status === "pending") redirect("/waiting");
  if (context.profile.status !== "active") redirect("/paused");
  return context;
}

export async function requireActiveTeacher() {
  const context = await requireRole(["teacher"]);
  if (context.profile.status === "pending") redirect("/waiting");
  if (context.profile.status !== "active") redirect("/paused");
  return context;
}

export async function requireActiveAdmin() {
  const context = await requireRole(["admin", "owner"]);
  if (context.profile.status === "pending") redirect("/waiting");
  if (context.profile.status !== "active") redirect("/paused");
  return context;
}
