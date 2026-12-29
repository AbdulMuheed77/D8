import Link from "next/link";
import { PortalIcon } from "@/components/portal-icon";
import { AdminWorkspaceShell } from "@/components/admin-workspace-shell";
import { requireActiveAdmin } from "@/lib/auth/guards";
import { AcademySettingsForm } from "./academy-settings-form";
import { StaffInviteForm } from "./staff-invite-form";

export const instant = false;
export const metadata = { title: "Settings | D8 Institute", description: "Manage D8 Institute's public profile, private payment settings, and staff access." };

export default async function AdminSettingsPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (!configured) return <AdminWorkspaceShell active="settings" title="Settings"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Preview mode</strong> - connect Supabase to manage the academy profile and owner-only payment settings.</p></div><section className="admin-section-hero"><div><p className="home-eyebrow">WORKSPACE CONFIGURATION</p><h1>Settings</h1><p>Confirmed values and staff access controls are managed by the academy owner.</p></div><span className="admin-welcome-mark"><PortalIcon name="payments"/></span></section></AdminWorkspaceShell>;

  const admin = await requireActiveAdmin();
  const isOwner = admin.profile.role === "owner";
  const [publicResult, paymentResult, inviteResult] = await Promise.all([
    admin.supabase.from("academy_public_profile").select("academy_name, public_email, phone, whatsapp, campus_address, desk_hours, updated_at").eq("id", 1).maybeSingle(),
    isOwner ? admin.supabase.from("academy_payment_settings").select("bank_name, bank_account_title, bank_iban, jazzcash_account, easypaisa_account, bank_transfer_enabled, jazzcash_enabled, easypaisa_enabled, cash_at_academy_enabled, updated_at").eq("id", 1).maybeSingle() : Promise.resolve({ data: null, error: null }),
    isOwner ? admin.supabase.from("staff_invites").select("id, email, role, expires_at, accepted_at, revoked_at, created_at").order("created_at", { ascending: false }).limit(50) : Promise.resolve({ data: null, error: null }),
  ]);
  const invites = inviteResult.data ?? [];

  return <AdminWorkspaceShell active="settings" title="Settings">
    <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Owner-managed settings</strong> - public academy details and private manual-payment configuration can now be saved. New payment submissions stay unavailable until a method is deliberately enabled here.</p></div>
    <section className="admin-section-hero"><div><p className="home-eyebrow">WORKSPACE CONFIGURATION</p><h1>Settings</h1><p>Manage the academy profile, accepted manual payment methods, and staff access.</p></div><span className="admin-welcome-mark"><PortalIcon name="payments"/></span></section>
    <section className="admin-settings-summary"><div><span>Workspace state</span><strong>Connected</strong></div><div><span>Staff invitations</span><strong>{isOwner ? invites.length : "Owner only"}</strong></div><div><span>Academy profile</span><strong>{publicResult.error ? "Unavailable" : "Protected record"}</strong></div></section>
    {publicResult.error && <section className="admin-records-note" role="alert"><span aria-hidden="true">!</span><p>Public academy settings could not load. Refresh to retry.</p></section>}
    {isOwner && paymentResult?.error && <section className="admin-records-note" role="alert"><span aria-hidden="true">!</span><p>Private payment settings could not load. They have not been shown or changed.</p></section>}
    {isOwner && publicResult.data && paymentResult?.data && <AcademySettingsForm key={`${publicResult.data.updated_at}:${paymentResult.data.updated_at}`} profile={publicResult.data} payment={paymentResult.data}/>}
    {isOwner && (!publicResult.data || !paymentResult?.data) && <section className="admin-setting-card"><h2>Owner settings did not load</h2><p>Refresh this page. No setting has been changed.</p><Link href="/admin/settings">Retry settings <span aria-hidden="true">&gt;</span></Link></section>}
    {isOwner && <section className="admin-detail-panel admin-staff-invites"><div className="teacher-section-heading"><div><p className="home-eyebrow">TEAM ACCESS</p><h2>Invite a teacher or administrator</h2></div></div><StaffInviteForm/>{inviteResult.error ? <div className="announcement-empty" role="alert"><h3>Staff invitations could not load</h3><p>Refresh to retry. No invitation was changed.</p></div> : <div className="admin-student-table-wrap"><table className="admin-student-table"><caption className="sr-only">Recent staff invitations</caption><thead><tr><th>Email</th><th>Role</th><th>Created</th><th>Expires</th><th>Status</th></tr></thead><tbody>{invites.length ? invites.map((invite) => <tr key={invite.id}><td>{invite.email}</td><td>{invite.role}</td><td>{new Date(invite.created_at).toLocaleDateString("en-PK", { timeZone: "Asia/Karachi" })}</td><td>{new Date(invite.expires_at).toLocaleDateString("en-PK", { timeZone: "Asia/Karachi" })}</td><td>{invite.accepted_at ? "Accepted" : invite.revoked_at ? "Revoked" : new Date(invite.expires_at) < new Date() ? "Expired" : "Pending"}</td></tr>) : <tr><td colSpan={5}>No staff invitations yet.</td></tr>}</tbody></table></div>}</section>}
    {!isOwner && <section className="admin-settings-owner-note"><span aria-hidden="true">i</span><div><strong>The owner manages private payment settings and team access.</strong><p>Your admin account can review the public academy profile. Open contact and policy pages for current public guidance.</p><div><Link href="/contact">Contact page <span aria-hidden="true">&gt;</span></Link><Link href="/terms">Terms <span aria-hidden="true">&gt;</span></Link><Link href="/refund-policy">Refund policy <span aria-hidden="true">&gt;</span></Link></div></div></section>}
    <footer className="student-footer"><span>Payment methods remain disabled until the owner provides and saves confirmed account details.</span><Link href="/admin">Back to admin overview</Link></footer>
  </AdminWorkspaceShell>;
}
