import Link from "next/link";
import { PortalIcon } from "@/components/portal-icon";
import { requireActiveStudent } from "@/lib/auth/guards";
import { AnnouncementsList, type AnnouncementItem } from "./announcements-list";

export const instant = false;
export const metadata = { title: "Announcements | D8 Institute", description: "Read current D8 Institute updates." };

export default async function StudentAnnouncementsPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const context = configured ? await requireActiveStudent() : null;
  const [{ data, error }, { data: reads, error: readError }] = context ? await Promise.all([
    context.supabase.from("announcements").select("id, title, body, category, is_pinned, created_at").order("is_pinned", { ascending: false }).order("created_at", { ascending: false }).limit(500),
    context.supabase.from("announcement_reads").select("announcement_id").eq("user_id", context.user.id),
  ]) : [{ data: [], error: null }, { data: [], error: null }];
  const items = (data ?? []) as AnnouncementItem[];

  return <main className="student-dashboard"><aside className="student-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Student portal</small></span></Link><p className="student-nav-label">LEARNING SPACE</p><nav aria-label="Student navigation"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements" className="student-nav-active"><PortalIcon name="announcements"/>Announcements</Link><Link href="/app/courses"><PortalIcon name="courses"/>My courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/certificates"><PortalIcon name="certificates"/>Certificates</Link><Link href="/app/payments"><PortalIcon name="payments"/>Payments</Link><Link href="/app/profile"><PortalIcon name="profile"/>Profile</Link></nav><div className="sidebar-profile"><span className="student-avatar">S</span><span><strong>{context?.profile.full_name || "Student"}</strong><small>{context ? "Student account" : "Supabase setup needed"}</small></span></div></aside>
    <section className="student-main"><header className="student-topbar"><div className="student-breadcrumb"><Link href="/app">Student portal</Link><span>/</span>Announcements</div><Link className="student-public-link" href="/contact">Get help <span aria-hidden="true">&gt;</span></Link></header><div className="student-content announcements-content"><section className="announcements-heading"><div><p className="home-eyebrow">YOUR LEARNING SPACE</p><h1>Announcements</h1><p>Academy updates are loaded from your account’s live feed.</p></div><span className="announcement-count"><PortalIcon name="announcements"/>{items.length} notices</span></section>
      {!configured ? <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Supabase connection needed</strong> - add the database URL and publishable key before loading announcements.</p></div> : error || readError ? <div className="student-preview-banner" role="alert"><span aria-hidden="true">!</span><p>Announcements could not load. Refresh this page to retry.</p></div> : <AnnouncementsList items={items} readIds={(reads ?? []).map((row) => row.announcement_id)}/>}
      <footer className="student-footer"><span>Announcements shown here follow your account’s access role.</span><Link href="/app">Back to overview</Link></footer>
    </div></section><nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Updates</Link><Link href="/app/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/app/profile"><PortalIcon name="profile"/>Profile</Link></nav>
  </main>;
}
