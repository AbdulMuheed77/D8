import Link from "next/link";
import { PortalIcon } from "@/components/portal-icon";
import { AdminWorkspaceShell } from "@/components/admin-workspace-shell";
import { requireActiveAdmin } from "@/lib/auth/guards";
import { popupPreviews } from "@/lib/popup-previews";

const sections = [
  { label: "Home and course catalogue", href: "/", icon: "overview" as const },
  { label: "Teachers and academy information", href: "/teachers", icon: "profile" as const },
  { label: "Contact and support", href: "/contact", icon: "announcements" as const },
  { label: "Terms and refund information", href: "/terms", icon: "certificates" as const },
];

export const instant = false;

export default async function AdminWebsitePage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (configured) await requireActiveAdmin();

  return <AdminWorkspaceShell active="website" title="Website content"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - website content publishing and popup settings are not connected.</p></div><section className="admin-section-hero"><div><p className="home-eyebrow">PUBLIC WEBSITE</p><h1>Website content</h1><p>Review public pages and manage academy messages after publishing tools are connected.</p></div><span className="admin-welcome-mark"><PortalIcon name="overview"/></span></section><div className="admin-website-grid"><section className="admin-website-card"><div className="teacher-section-heading"><div><p className="home-eyebrow">PUBLIC SECTIONS</p><h2>Current page previews</h2></div><span className="teacher-unavailable-pill">Read only</span></div><p className="admin-website-intro">These links open the current local preview. Changes cannot be made or published here.</p><div className="admin-website-links">{sections.map((section) => <Link href={section.href} key={section.label}><span className="admin-website-icon"><PortalIcon name={section.icon}/></span><span>{section.label}<small>Open local page preview</small></span><b aria-hidden="true">&gt;</b></Link>)}</div></section><aside className="admin-website-card admin-popup-card"><span className="admin-website-icon admin-popup-icon"><PortalIcon name="announcements"/></span><p className="home-eyebrow">ANNOUNCEMENTS AND POPUPS</p><h2>Message settings are unavailable.</h2><p>Welcome notices, exam messages, payment reminders, and academy announcements are not connected to a publishing service.</p><span className="admin-website-disabled-pill">Publishing not connected</span><button type="button" disabled>Manage messages</button></aside></div><section className="admin-popup-preview-list"><div><p className="home-eyebrow">POPUP SCREEN PREVIEWS</p><h2>Review each message design.</h2><p>All five examples are local previews. None are scheduled or sent.</p></div><div>{popupPreviews.map((popup) => <Link href={`/preview/popups/${popup.slug}`} key={popup.slug}><span>{popup.kind}</span><strong>{popup.title}</strong><b aria-hidden="true">&gt;</b></Link>)}</div></section><section className="admin-website-review"><span>i</span><div><strong>Owner review required</strong><p>Confirm public contact details, course fees, refund rules, and any popup message before publishing them to students.</p></div></section><footer className="student-footer"><span>No website content or announcements were changed.</span><Link href="/admin">Back to admin overview</Link></footer></AdminWorkspaceShell>;
}
