import Link from "next/link";
import { PortalIcon } from "@/components/portal-icon";
import { AdminWorkspaceShell } from "@/components/admin-workspace-shell";
import { requireActiveAdmin } from "@/lib/auth/guards";
import { StaffInviteForm } from "./staff-invite-form";

const settings = [
  { icon: "profile" as const, title: "Academy profile", summary: "Public name, contact details, and location", status: "Owner review needed" },
  { icon: "courses" as const, title: "Team and staff", summary: "Teacher and admin access assignments", status: "Staff records not connected" },
  { icon: "payments" as const, title: "Fees and payments", summary: "Confirmed fees and accepted payment methods", status: "Not configured" },
  { icon: "certificates" as const, title: "Policies and certificates", summary: "Terms, refunds, and certificate verification", status: "Review required" },
];

export const instant = false;

export default async function AdminSettingsPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const admin = configured ? await requireActiveAdmin() : null;
  const { data: invites } = admin?.profile.role === "owner" ? await admin.supabase.from("staff_invites")
    .select("id, email, role, expires_at, accepted_at, revoked_at, created_at")
    .order("created_at", { ascending: false }).limit(50) : { data: null };

  return <AdminWorkspaceShell active="settings" title="Settings"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Owner-managed settings</strong> - staff invitations are connected. Academy details, confirmed fees, payment methods, and policy decisions still need owner review.</p></div><section className="admin-section-hero"><div><p className="home-eyebrow">WORKSPACE CONFIGURATION</p><h1>Settings</h1><p>Review the information and access settings needed to operate the academy.</p></div><span className="admin-welcome-mark"><PortalIcon name="payments"/></span></section><section className="admin-settings-summary"><div><span>Workspace state</span><strong>{admin ? "Connected" : "Preview only"}</strong></div><div><span>Staff invites</span><strong>{invites?.length ?? 0} shown</strong></div><div><span>Fee and policy changes</span><strong>Owner review</strong></div></section><section className="admin-settings-grid">{settings.map((item) => <article className="admin-setting-card" key={item.title}><span className="admin-setting-icon"><PortalIcon name={item.icon}/></span><div><h2>{item.title}</h2><p>{item.summary}</p><span className="admin-setting-status">{item.title === "Team and staff" && admin?.profile.role === "owner" ? "Owner invite controls below" : item.status}</span></div><button type="button" disabled>Configure</button></article>)}</section>{admin?.profile.role === "owner" && <section className="admin-detail-panel admin-staff-invites"><div className="teacher-section-heading"><div><p className="home-eyebrow">TEAM ACCESS</p><h2>Invite a teacher or administrator</h2></div></div><StaffInviteForm/><div className="admin-student-table-wrap"><table className="admin-student-table"><thead><tr><th>Email</th><th>Role</th><th>Created</th><th>Expires</th><th>Status</th></tr></thead><tbody>{invites?.length ? invites.map((invite) => <tr key={invite.id}><td>{invite.email}</td><td>{invite.role}</td><td>{new Date(invite.created_at).toLocaleDateString()}</td><td>{new Date(invite.expires_at).toLocaleDateString()}</td><td>{invite.accepted_at ? "Accepted" : invite.revoked_at ? "Revoked" : new Date(invite.expires_at) < new Date() ? "Expired" : "Pending"}</td></tr>) : <tr><td colSpan={5}>No staff invitations yet.</td></tr>}</tbody></table></div></section>}{admin && admin.profile.role !== "owner" && <section className="admin-settings-owner-note"><span>i</span><div><strong>Owner access is required to invite staff.</strong><p>You can still review public academy details, fees, and policies below.</p></div></section>}<section className="admin-settings-owner-note"><span>i</span><div><strong>Confirm academy details before publishing.</strong><p>Public contact details, fee rules, refund terms, and payment instructions need owner approval.</p><div><Link href="/contact">Contact page <span aria-hidden="true">&gt;</span></Link><Link href="/terms">Terms <span aria-hidden="true">&gt;</span></Link><Link href="/refund-policy">Refund policy <span aria-hidden="true">&gt;</span></Link></div></div></section><footer className="student-footer"><span>Staff invitation list is visible only to the academy owner.</span><Link href="/admin">Back to admin overview</Link></footer></AdminWorkspaceShell>;
}
