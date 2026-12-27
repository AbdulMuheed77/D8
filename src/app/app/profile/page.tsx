import Link from "next/link";
import { PortalIcon } from "@/components/portal-icon";
import { requireActiveStudent } from "@/lib/auth/guards";
import { ProfileForm } from "./profile-form";
import { signOutStudentAction } from "./actions";

export const instant = false;
export const metadata = { title: "Profile | D8 Institute", description: "Manage your D8 Institute profile and registered devices." };

export default async function StudentProfilePage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const context = configured ? await requireActiveStudent() : null;
  const [{ data: profile, error: profileError }, { data: devices, error: devicesError }] = context ? await Promise.all([
    context.supabase.from("profiles").select("full_name, whatsapp, city, learning_mode, student_number, status").eq("id", context.user.id).maybeSingle(),
    context.supabase.from("devices").select("id, kind, label, platform, browser, last_seen_at, revoked_at").eq("user_id", context.user.id).order("last_seen_at", { ascending: false }),
  ]) : [{ data: null, error: null }, { data: [], error: null }];
  const account = profile ?? context?.profile;
  const problem = profileError || devicesError;

  return <main className="student-dashboard"><aside className="student-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Student portal</small></span></Link><p className="student-nav-label">LEARNING SPACE</p><nav aria-label="Student navigation"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Announcements</Link><Link href="/app/courses"><PortalIcon name="courses"/>My courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/certificates"><PortalIcon name="certificates"/>Certificates</Link><Link href="/app/payments"><PortalIcon name="payments"/>Payments</Link><Link href="/app/profile" className="student-nav-active"><PortalIcon name="profile"/>Profile</Link><Link href="/app/feedback"><PortalIcon name="feedback"/>Feedback</Link></nav><div className="sidebar-profile"><span className="student-avatar">{account?.full_name?.slice(0, 1) || "S"}</span><span><strong>{account?.full_name || "Student"}</strong><small>{account?.student_number || "Student account"}</small></span></div></aside>
    <section className="student-main"><header className="student-topbar"><div className="student-breadcrumb"><Link href="/app">Student portal</Link><span>/</span>Profile</div><Link className="student-public-link" href="/contact">Get help <span aria-hidden="true">&gt;</span></Link></header>
      <div className="student-content profile-content"><section className="profile-heading"><div><p className="home-eyebrow">YOUR ACCOUNT</p><h1>Profile</h1><p>Manage the details used for academy communication and access.</p></div><span className="profile-heading-icon"><PortalIcon name="profile"/></span></section>
        {!configured ? <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Supabase connection needed</strong> - profile editing requires the hosted database connection.</p></div> : problem || !profile ? <div className="student-preview-banner" role="alert"><span aria-hidden="true">!</span><p>Account details could not load. Refresh to retry.</p></div> : <>
          <section className="profile-summary-card"><div className="profile-large-avatar" aria-hidden="true">{profile.full_name.slice(0, 1) || "S"}</div><div><span className="profile-preview-tag">{profile.status.toUpperCase()} ACCOUNT</span><h2>{profile.full_name || "Student profile"}</h2><p>{context?.user.email}</p>{profile.student_number && <p>Student ID {profile.student_number}</p>}</div><span className="profile-connection-status"><i/>Connected</span></section>
          <div className="profile-details-layout"><section className="profile-details-card"><div className="profile-card-heading"><div><p className="home-eyebrow">PERSONAL DETAILS</p><h2>Account information</h2></div><span className="profile-readonly-tag">Email managed by sign-in</span></div><ProfileForm fullName={profile.full_name} whatsapp={profile.whatsapp ?? ""} city={profile.city ?? ""} learningMode={profile.learning_mode}/></section>
            <aside className="profile-access-card"><span className="profile-access-icon"><PortalIcon name="payments"/></span><p className="home-eyebrow">ACCOUNT ACCESS</p><h2>Keep your learning account secure.</h2><p>One active phone and one active laptop can be registered. Ask the academy to reset a slot if you replace a device.</p><div className="profile-access-links"><Link href="/sign-in">Sign-in options <span aria-hidden="true">&gt;</span></Link><Link href="/device-reset">Request a device reset <span aria-hidden="true">&gt;</span></Link></div><form action={signOutStudentAction}><button className="profile-signout" type="submit">Sign out on this device</button></form></aside>
          </div>
          <section className="profile-devices"><div className="announcement-list-heading"><h2>Registered devices</h2><Link href="/device-reset">Request reset</Link></div>{devices?.length ? <div className="profile-device-list">{devices.map((device) => <article className="profile-device-card" key={device.id}><span className="profile-device-icon"><PortalIcon name={device.kind === "laptop" ? "overview" : "profile"}/></span><div><strong>{device.label || (device.kind === "laptop" ? "Laptop" : "Phone or tablet")}</strong><p>{device.platform || "Platform unavailable"}{device.browser ? ` · ${device.browser}` : ""}</p></div><span className={`profile-device-status ${device.revoked_at ? "revoked" : "active"}`}>{device.revoked_at ? "Reset" : "Registered"}</span><time>{device.last_seen_at ? new Date(device.last_seen_at).toLocaleDateString("en-PK", { dateStyle: "medium", timeZone: "Asia/Karachi" }) : "—"}</time></article>)}</div> : <p className="feedback-empty">No registered device details are available yet.</p>}</section>
        </>}
        <footer className="student-footer"><span>Profile changes save to your D8 account.</span><Link href="/app">Back to overview</Link></footer>
      </div>
    </section><nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Updates</Link><Link href="/app/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile"><PortalIcon name="profile"/>Profile</Link></nav>
  </main>;
}
