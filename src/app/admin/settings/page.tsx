import Link from "next/link";
import { PortalIcon } from "@/components/portal-icon";
import { AdminWorkspaceShell } from "@/components/admin-workspace-shell";
import { requireActiveAdmin } from "@/lib/auth/guards";

const settings = [
  { icon: "profile" as const, title: "Academy profile", summary: "Public name, contact details, and location", status: "Owner review needed" },
  { icon: "courses" as const, title: "Team and staff", summary: "Teacher and admin access assignments", status: "Staff records not connected" },
  { icon: "payments" as const, title: "Fees and payments", summary: "Confirmed fees and accepted payment methods", status: "Not configured" },
  { icon: "certificates" as const, title: "Policies and certificates", summary: "Terms, refunds, and certificate verification", status: "Review required" },
];

export const instant = false;

export default async function AdminSettingsPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (configured) await requireActiveAdmin();

  return <AdminWorkspaceShell active="settings" title="Settings"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - academy and team settings are not connected. No preferences can be changed here.</p></div><section className="admin-section-hero"><div><p className="home-eyebrow">WORKSPACE CONFIGURATION</p><h1>Settings</h1><p>Review the information and access settings needed to operate the academy.</p></div><span className="admin-welcome-mark"><PortalIcon name="payments"/></span></section><section className="admin-settings-summary"><div><span>Workspace state</span><strong>Preview only</strong></div><div><span>Settings source</span><strong>Not connected</strong></div><div><span>Changes saved</span><strong>No</strong></div></section><section className="admin-settings-grid">{settings.map((item) => <article className="admin-setting-card" key={item.title}><span className="admin-setting-icon"><PortalIcon name={item.icon}/></span><div><h2>{item.title}</h2><p>{item.summary}</p><span className="admin-setting-status">{item.status}</span></div><button type="button" disabled>Configure</button></article>)}</section><section className="admin-settings-owner-note"><span>i</span><div><strong>Confirm academy details before publishing.</strong><p>Public contact details, fee rules, refund terms, and payment instructions need owner approval.</p><div><Link href="/contact">Contact page <span aria-hidden="true">&gt;</span></Link><Link href="/terms">Terms <span aria-hidden="true">&gt;</span></Link><Link href="/refund-policy">Refund policy <span aria-hidden="true">&gt;</span></Link></div></div></section><footer className="student-footer"><span>No team or academy settings were changed.</span><Link href="/admin">Back to admin overview</Link></footer></AdminWorkspaceShell>;
}
