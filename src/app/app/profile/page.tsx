import Link from "next/link";
import { PortalIcon } from "@/components/portal-icon";
import { requireActiveStudent } from "@/lib/auth/guards";

export const instant = false;

export default async function StudentProfilePage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (configured) await requireActiveStudent();

  return <main className="student-dashboard">
    <aside className="student-sidebar">
      <Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Student portal</small></span></Link>
      <p className="student-nav-label">LEARNING SPACE</p>
      <nav aria-label="Student navigation">
        <Link href="/app"><PortalIcon name="overview"/>Overview</Link>
        <Link href="/app/announcements"><PortalIcon name="announcements"/>Announcements</Link>
        <Link href="/app/courses"><PortalIcon name="courses"/>My courses</Link>
        <Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link>
        <Link href="/app/certificates"><PortalIcon name="certificates"/>Certificates</Link>
        <Link href="/app/payments"><PortalIcon name="payments"/>Payments</Link>
        <Link href="/app/profile" className="student-nav-active"><PortalIcon name="profile"/>Profile</Link>
      </nav>
      <div className="sidebar-profile"><span className="student-avatar">S</span><span><strong>Student preview</strong><small>Demo dashboard</small></span></div>
    </aside>
    <section className="student-main">
      <header className="student-topbar"><div className="student-breadcrumb"><Link href="/app">Student portal</Link><span>/</span>Profile</div><Link className="student-public-link" href="/contact">Get help <span aria-hidden="true">&gt;</span></Link></header>
      <div className="student-content profile-content">
        <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - account details and profile editing are not connected. Changes cannot be saved here.</p></div>
        <section className="profile-heading"><div><p className="home-eyebrow">YOUR ACCOUNT</p><h1>Profile</h1><p>Manage your student details and account access.</p></div><span className="profile-heading-icon"><PortalIcon name="profile"/></span></section>
        <section className="profile-summary-card"><div className="profile-large-avatar" aria-hidden="true">S</div><div><span className="profile-preview-tag">PREVIEW ACCOUNT</span><h2>Student profile</h2><p>Your name and account details will appear after sign-in data is connected.</p></div><span className="profile-connection-status"><i/>Profile data unavailable</span></section>
        <div className="profile-details-layout"><section className="profile-details-card"><div className="profile-card-heading"><div><p className="home-eyebrow">PERSONAL DETAILS</p><h2>Account information</h2></div><span className="profile-readonly-tag">Not connected</span></div><dl className="profile-detail-list"><div><dt>Full name</dt><dd>Unavailable</dd></div><div><dt>Email address</dt><dd>Unavailable</dd></div><div><dt>Phone number</dt><dd>Unavailable</dd></div><div><dt>Account role</dt><dd>Student status is checked at sign-in</dd></div></dl><p className="profile-details-note">Profile edits will be enabled when your account record is connected.</p></section>
          <aside className="profile-access-card"><span className="profile-access-icon"><PortalIcon name="payments"/></span><p className="home-eyebrow">ACCOUNT ACCESS</p><h2>Keep your learning account secure.</h2><p>Sign-in and device options will be shown here when account settings are connected.</p><div className="profile-access-links"><Link href="/sign-in">Sign-in options <span aria-hidden="true">&gt;</span></Link><Link href="/device-reset">Device access help <span aria-hidden="true">&gt;</span></Link></div></aside>
        </div>
        <section className="profile-support-strip"><span className="profile-support-mark"><PortalIcon name="announcements"/></span><div><strong>Need to update account details?</strong><p>Contact the academy team for help while profile editing is being set up.</p></div><Link href="/contact">Contact support <span aria-hidden="true">&gt;</span></Link></section>
        <footer className="student-footer"><span>Account information is unavailable until student profile data is connected.</span><Link href="/app">Back to overview</Link></footer>
      </div>
    </section>
    <nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Updates</Link><Link href="/app/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile"><PortalIcon name="profile"/>Profile</Link></nav>
  </main>;
}
