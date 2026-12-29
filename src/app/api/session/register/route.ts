import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { DeviceLimitError, registerDeviceSession, writeDeviceSessionCookies } from "@/lib/auth/device-session";
import { getPostLoginPath } from "@/lib/auth/post-login";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { data: claimsData } = await supabase.auth.getClaims();
    const sessionId = claimsData?.claims?.session_id;
    if (!user || typeof sessionId !== "string") return NextResponse.json({ error: "Sign-in could not be verified." }, { status: 401 });
    const tokens = await registerDeviceSession(request, user.id, sessionId);
    const response = NextResponse.json({ ok: true, destination: getPostLoginPath(tokens.profile) });
    response.headers.set("Cache-Control", "private, no-store");
    writeDeviceSessionCookies(response, tokens);
    return response;
  } catch (error) {
    if (error instanceof DeviceLimitError) return NextResponse.json({ error: "device_limit" }, { status: 409 });
    const message = error instanceof Error ? error.message : "Session registration failed.";
    console.error("Device session registration failed", { error: message });
    return NextResponse.json({ error: "A secure learning session could not be started." }, { status: 503 });
  }
}
