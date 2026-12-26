import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { registerDeviceSession, writeDeviceSessionCookies } from "@/lib/auth/device-session";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const { data: { user } } = await supabase.auth.getUser();
      const { data: claimsData } = await supabase.auth.getClaims();
      const authSessionId = claimsData?.claims?.session_id;
      if (!user || typeof authSessionId !== "string") return NextResponse.redirect(new URL("/sign-in?error=auth_callback", request.url));
      if (request.nextUrl.searchParams.get("staff") === "1") {
        const { data: role, error: inviteError } = await supabase.rpc("claim_staff_invite");
        if (inviteError || !role) {
          await supabase.auth.signOut({ scope: "local" });
          return NextResponse.redirect(new URL("/staff/sign-in?error=invite", request.url));
        }
        try {
          const tokens = await registerDeviceSession(request, user.id, authSessionId);
          const response = NextResponse.redirect(new URL(role === "teacher" ? "/teacher" : "/admin", request.url));
          writeDeviceSessionCookies(response, tokens);
          return response;
        } catch (sessionError) {
          if (sessionError instanceof Error && /device_limit/i.test(sessionError.message)) return NextResponse.redirect(new URL("/device-reset", request.url));
          return NextResponse.redirect(new URL("/staff/sign-in?error=session", request.url));
        }
      }
      try {
        const tokens = await registerDeviceSession(request, user.id, authSessionId);
        const response = NextResponse.redirect(new URL("/onboarding", request.url));
        writeDeviceSessionCookies(response, tokens);
        return response;
      } catch (sessionError) {
        if (sessionError instanceof Error && /device_limit/i.test(sessionError.message)) return NextResponse.redirect(new URL("/device-reset", request.url));
        return NextResponse.redirect(new URL("/sign-in?error=session", request.url));
      }
    }
  }
  return NextResponse.redirect(new URL("/sign-in?error=auth_callback", request.url));
}
