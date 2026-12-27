import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";
import DeviceResetForm from "./device-reset-form";

export const instant = false;

export default async function DeviceResetPage() {
  if (!hasSupabaseConfig()) return <main className="auth-page"><section className="auth-card solid-panel"><h1 className="section-title">Device reset needs a connected account</h1><p className="text-muted">Connect the D8 Institute Supabase project to request a reset.</p></section></main>;
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/sign-in");
  return <main className="auth-page"><section className="auth-card solid-panel">
    <span className="bookmark-ribbon" aria-hidden="true" /><p className="eyebrow">Registered devices</p>
    <h1 className="section-title">Request a device reset</h1>
    <p className="text-muted">Your account already has a device in this slot. Ask the academy to revoke a registered device before trying again.</p>
    <DeviceResetForm userId={user.id} />
  </section></main>;
}
