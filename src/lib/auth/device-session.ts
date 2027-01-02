import "server-only";
import { createHash, createHmac, randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";

export class DeviceLimitError extends Error {
  constructor() {
    super("device_limit");
    this.name = "DeviceLimitError";
  }
}

function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

function describeDevice(userAgent: string) {
  const phone = /mobile|android|iphone|ipad|tablet|kindle|playbook/i.test(userAgent);
  const kind = phone ? "phone" : "laptop";
  const platform = /windows/i.test(userAgent) ? "Windows" : /macintosh|mac os/i.test(userAgent) ? "macOS/iOS" : /android/i.test(userAgent) ? "Android" : /iphone|ipad/i.test(userAgent) ? "iOS" : /linux/i.test(userAgent) ? "Linux" : "Other";
  const browser = /edg\//i.test(userAgent) ? "Edge" : /firefox\//i.test(userAgent) ? "Firefox" : /chrome\//i.test(userAgent) ? "Chrome" : /safari\//i.test(userAgent) ? "Safari" : "Other browser";
  return { kind, label: `${browser} on ${platform}`, platform, browser } as const;
}

export async function registerDeviceSession(request: NextRequest, userId: string, authSessionId: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) throw new Error("Device sessions need the server-side Supabase service key.");

  let deviceToken = request.cookies.get("qg-device")?.value ?? randomBytes(32).toString("base64url");
  const sessionToken = createHmac("sha256", serviceKey).update(`${userId}:${authSessionId}`).digest("hex");
  const device = describeDevice(request.headers.get("user-agent") ?? "");
  const admin = createClient(url, serviceKey, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("role, status, is_onboarded")
    .eq("id", userId)
    .maybeSingle();
  if (profileError || !profile) throw new Error("The signed-in profile could not be loaded.");
  const { data: existingDevice, error: deviceLookupError } = await admin
    .from("devices")
    .select("user_id")
    .eq("cookie_hash", sha256(deviceToken))
    .maybeSingle();
  if (deviceLookupError) throw new Error("The current device registration could not be checked.");
  if (existingDevice && existingDevice.user_id !== userId) {
    deviceToken = randomBytes(32).toString("base64url");
  }
  const { error } = await admin.rpc("register_device_session", {
    p_user_id: userId,
    p_auth_session_id: authSessionId,
    p_device_hash: sha256(deviceToken),
    p_session_hash: sha256(sessionToken),
    p_kind: device.kind,
    p_label: device.label,
    p_platform: device.platform,
    p_browser: device.browser,
  });
  if (error) {
    const errorText = [error.message, error.details, error.hint, error.code]
      .filter((value): value is string => typeof value === "string")
      .join(" ");
    if (/device_limit/i.test(errorText)) throw new DeviceLimitError();
    throw new Error("Session registration failed.");
  }
  return { deviceToken, sessionToken, profile };
}

export function writeDeviceSessionCookies(response: Response, tokens: { deviceToken: string; sessionToken: string }) {
  const headers = response.headers;
  const secure = process.env.NODE_ENV === "production";
  const setCookie = (name: string, value: string, maxAge: number) => {
    headers.append("Set-Cookie", `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${secure ? "; Secure" : ""}`);
  };
  setCookie("qg-device", tokens.deviceToken, 60 * 60 * 24 * 365);
  setCookie("qg-app-session", tokens.sessionToken, 60 * 60 * 24 * 60);
}

export function hashSessionToken(value: string) {
  return sha256(value);
}
