import { NextResponse, type NextRequest } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { registerDeviceSession, writeDeviceSessionCookies } from "@/lib/auth/device-session";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { data: claimsData } = await supabase.auth.getClaims();
    const sessionId = claimsData?.claims?.session_id;
    if (!user || typeof sessionId !== "string") return NextResponse.json({ error: "Sign-in could not be verified." }, { status: 401 });
    const tokens = await registerDeviceSession(request, user.id, sessionId);
    const response = NextResponse.json({ ok: true });
    response.headers.set("Cache-Control", "private, no-store");
    writeDeviceSessionCookies(response, tokens);
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Session registration failed.";
    if (/device_limit/i.test(message)) return NextResponse.json({ error: "device_limit" }, { status: 409 });
    console.error("Device session registration failed", { error: message });
    return NextResponse.json({ error: "A secure learning session could not be started." }, { status: 503 });
  }
}
