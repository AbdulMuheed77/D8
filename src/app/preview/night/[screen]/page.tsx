import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PortalIcon } from "@/components/portal-icon";
import { requireActiveAdmin, requireActiveStudent } from "@/lib/auth/guards";

const themes = [
  { slug: "student-dashboard", label: "Student dashboard" },
  { slug: "admin-overview", label: "Admin overview" },
  { slug: "lesson-player", label: "Lesson player" },
];

export function generateStaticParams() {
  return themes.map(({ slug }) => ({ screen: slug }));
}

export const instant = false;

export default function NightPreviewPage({ params }: { params: Promise<{ screen: string }> }) {
  return <Suspense fallback={<main className="night-preview-loading">Loading night mode...</main>}><NightPreviewContent params={params}/></Suspense>;
}

async function NightPreviewContent({ params }: { params: Promise<{ screen: string }> }) {
  const { screen } = await params;
  const index = themes.findIndex((item) => item.slug === screen);
  const current = themes[index];
  if (!current) notFound();
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (configured) {
    if (screen === "admin-overview") await requireActiveAdmin();
    else await requireActiveStudent();
  }
  const previous = themes[(index + themes.length - 1) % themes.length];
  const next = themes[(index + 1) % themes.length];
  const isStudent = screen === "student-dashboard";
  const isAdmin = screen === "admin-overview";

  return <main className="night-preview-page">
    <header className="night-preview-top"><Link href={isAdmin ? "/admin" : "/app"} className="catalog-brand"><span className="brand-mark">D</span> D8 Institute</Link><span>NIGHT MODE · {current.label.toUpperCase()}</span><Link href={isStudent ? "/app" : isAdmin ? "/admin" : "/app/learn/sample-lecture"}>Exit preview <span aria-hidden="true">&gt;</span></Link></header>
    <div className="night-preview-notice"><span aria-hidden="true">☾</span><p><strong>Night mode preview</strong> — sample dashboard and lesson details; no account records, playback, or progress are connected.</p></div>
    {isStudent && <div className="night-student-layout"><aside className="night-sidebar"><Link className="night-brand" href="/app"><span>D8</span><b>D8 Institute<small>STUDENT PORTAL</small></b></Link><p>LEARNING SPACE</p><nav><Link className="active" href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Announcements</Link><Link href="/app/courses"><PortalIcon name="courses"/>My courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile"><PortalIcon name="profile"/>Profile</Link></nav><div className="night-sidebar-profile"><span>S</span><b>Student preview<small>Demo account</small></b></div></aside><section className="night-main"><div className="night-breadcrumb">Student portal <span>/</span> Overview <span className="night-theme-pill">Night mode</span></div><div className="night-welcome"><p>YOUR LEARNING SPACE</p><h1>Welcome back.</h1><span>Pick up where you left off or choose a new learning path.</span></div><div className="night-stat-grid"><article><span>COURSES</span><strong>Preview</strong><small>Enrolments not connected</small></article><article><span>LEARNING TIME</span><strong>—</strong><small>No progress record</small></article><article><span>NEXT ASSESSMENT</span><strong>Unavailable</strong><small>Exam schedule not connected</small></article></div><div className="night-course-panel"><div><p>CONTINUE LEARNING</p><h2>Full-Stack Web Foundations</h2><span>Course outline preview · no saved progress</span><div className="night-progress"><i/></div><small>Course access unavailable</small></div><Link href="/app/courses/full-stack-web-foundations">View course path <span aria-hidden="true">&gt;</span></Link></div></section></div>}
    {isAdmin && <div className="night-admin-layout"><aside className="night-sidebar"><Link className="night-brand" href="/admin"><span>D8</span><b>D8 Institute<small>ADMINISTRATION</small></b></Link><p>WORKSPACE</p><nav><Link className="active" href="/admin"><PortalIcon name="overview"/>Overview</Link><Link href="/admin/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/admin/students"><PortalIcon name="profile"/>Students</Link><Link href="/admin/payments"><PortalIcon name="payments"/>Payments</Link><Link href="/admin/exams"><PortalIcon name="exams"/>Assessments</Link><Link href="/admin/settings"><PortalIcon name="announcements"/>Settings</Link></nav><div className="night-sidebar-profile"><span>A</span><b>Admin preview<small>Demo workspace</small></b></div></aside><section className="night-main"><div className="night-breadcrumb">Admin workspace <span>/</span> Overview <span className="night-theme-pill">Night mode</span></div><div className="night-welcome"><p>ACADEMY OPERATIONS</p><h1>Workspace overview</h1><span>Monitor connected systems and review academy activity.</span></div><div className="night-stat-grid"><article><span>STUDENTS</span><strong>Unavailable</strong><small>Records not connected</small></article><article><span>PAYMENTS TO REVIEW</span><strong>—</strong><small>No payment records</small></article><article><span>COURSES</span><strong>Preview</strong><small>Local catalogue only</small></article></div><div className="night-admin-panel"><div><p>PLATFORM READINESS</p><h2>Services are waiting for setup.</h2><span>Authentication and live admin records are not connected in this preview.</span></div><Link href="/admin/settings">Review settings <span aria-hidden="true">&gt;</span></Link></div></section></div>}
    {screen === "lesson-player" && <section className="night-player-layout"><div className="night-player-breadcrumb"><Link href="/app/courses/full-stack-web-foundations">&lt; Full-Stack Web Foundations</Link><span>CHAPTER 01 / LESSON 01</span><span className="night-theme-pill">Night mode</span></div><div className="night-video"><span className="night-video-brand">D8</span><div><span className="night-video-play">▶</span><h1>Semantic layouts and responsive grids</h1><p>Night mode player preview · video service not connected</p></div><div className="night-video-controls"><span>00:00</span><i/><span>--:--</span><button type="button" disabled aria-label="Fullscreen">⛶</button></div></div><div className="night-lesson-meta"><div><p>LESSON NOTES</p><h2>What you will cover</h2><span>Semantic regions, responsive grids, and adapting layouts across screen sizes.</span></div><Link href="/preview/night/lesson-player">Night theme active</Link></div></section>}
    <nav className="night-preview-switcher" aria-label="Night mode screen previews"><Link href={`/preview/night/${previous.slug}`}>&lt; {previous.label}</Link><Link href={`/preview/night/${next.slug}`}>{next.label} &gt;</Link></nav>
  </main>;
}
