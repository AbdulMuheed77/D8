import Link from "next/link";
import Image from "next/image";
import { requireActiveStudent } from "@/lib/auth/guards";
import { PortalIcon } from "@/components/portal-icon";
import { StudentAccountBadge } from "@/components/student-account-badge";

const modules = [
  { name: "Announcements", short: "Updates", icon: "announcements", href: "/app/announcements", available: true },
  { name: "My courses", short: "Courses", icon: "courses", href: "/app/courses", available: true },
  { name: "Exams", short: "Exams", icon: "exams", href: "/app/exams", available: true },
  { name: "Certificates", short: "Awards", icon: "certificates", href: "/app/certificates", available: true },
  { name: "Payments", short: "Payments", icon: "payments", href: "/app/payments", available: true },
  { name: "Profile", short: "Profile", icon: "profile", href: "/app/profile", available: true },
  { name: "Feedback", short: "Feedback", icon: "feedback", href: "/app/feedback", available: true },
  { name: "Learning assistant", short: "Assistant", icon: "assistant", href: "/app/assistant", available: true },
];

export const instant = false;

export default async function StudentDashboardPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  const context = configured ? await requireActiveStudent() : null;

  return <main className="student-dashboard">
    <aside className="student-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Student portal</small></span></Link><p className="student-nav-label">LEARNING SPACE</p><nav aria-label="Student navigation"><Link className="student-nav-active" href="/app"><PortalIcon name="overview" /> Overview</Link>{modules.map(item=>item.available?<Link className="student-nav-link" href={item.href} key={item.name}><PortalIcon name={item.icon as "announcements" | "courses" | "exams" | "certificates" | "payments"} />{item.name}</Link>:<span className="student-nav-disabled" aria-disabled="true" key={item.name}><PortalIcon name={item.icon as "announcements" | "courses" | "exams" | "certificates" | "payments"} />{item.name}<small>Coming soon</small></span>)}</nav><StudentAccountBadge fullName={context?.profile.full_name} connected={Boolean(context)} /></aside>
    <section className="student-main"><header className="student-topbar"><div className="student-breadcrumb">Student portal <span>/</span> Overview</div><Link className="student-public-link" href="/courses">Browse courses <span aria-hidden="true">&gt;</span></Link></header><div className="student-content"><div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>UI preview</strong> - progress and course details below are examples. Your student data is not connected.</p></div><section className="student-welcome"><div><p className="home-eyebrow">YOUR LEARNING SPACE</p><h1>Welcome back.</h1><p>Pick up where you left off, or choose a new path to explore.</p></div><div className="welcome-bookmark" aria-hidden="true"/></section>
      <section className="student-quick-grid" aria-label="Student portal sections">{modules.map(item=><article className="student-quick-card" key={item.name}><span className="quick-icon"><PortalIcon name={item.icon as "announcements" | "courses" | "exams" | "certificates" | "payments" | "profile" | "feedback" | "assistant"} /></span><div><h2>{item.name}</h2><p>{item.available?`Open ${item.short.toLowerCase()}.`:"This portal section is being built."}</p></div>{item.available?<Link className="coming-badge" href={item.href}>Open {item.short.toLowerCase()} &gt;</Link>:<span className="coming-badge">Coming soon</span>}</article>)}</section>
      <section className="student-dashboard-grid"><article className="student-current-course"><div className="student-section-head"><div><p className="home-eyebrow">CONTINUE LEARNING</p><h2>Your course path</h2></div><span className="preview-tag">Preview</span></div><div className="student-course-card"><div className="student-course-image"><Image src="/stitch/home/image_4.png" alt="Instructor teaching a web development course" fill sizes="(max-width: 800px) 85vw, 24vw"/></div><div className="student-course-copy"><span className="course-status">EXAMPLE COURSE</span><h3>Full-Stack Web Foundations</h3><p>with Hamza Qureshi</p><div className="student-progress-label"><span>Course progress</span><strong>Preview value</strong></div><div className="student-progress-track"><span/></div><span className="student-chapter-text">Example learning chapter ?- no saved progress</span><Link href="/app/courses/full-stack-web-foundations" className="student-continue">View course outline <span aria-hidden="true">&gt;</span></Link></div></div></article>
        <aside className="student-next-card"><p className="home-eyebrow">A GENTLE REMINDER</p><div className="next-illustration" aria-hidden="true"><span>*</span><i/><b/></div><h2>One step at a time.</h2><p>Your portal will keep courses, learning progress, and assessments together once connected.</p><Link href="/courses">Explore course paths <span aria-hidden="true">&gt;</span></Link></aside></section>
      <section className="student-lower-grid"><article className="student-week-card"><div className="student-section-head"><div><p className="home-eyebrow">WEEK AT A GLANCE</p><h2>Make room to learn.</h2></div><span className="student-calendar">This week</span></div><div className="week-placeholder"><span className="week-mark">o</span><div><strong>Your study plan will show here.</strong><p>Scheduled lessons and assessment dates appear after your course data is connected.</p></div></div></article><article className="student-assistant-card"><span className="assistant-mark" aria-hidden="true">?</span><p className="home-eyebrow">LEARNING SUPPORT</p><h2>Have a question?</h2><p>Open the learning assistant preview and see the kinds of prompts it will support.</p><Link className="student-continue" href="/app/assistant">Open learning assistant <span aria-hidden="true">&gt;</span></Link></article></section>
      <footer className="student-footer"><span>D8 Institute ?- Student portal preview</span><Link href="/contact">Need help?</Link></footer></div></section>
    <nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview" />Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements" />Updates</Link><Link href="/app/courses"><PortalIcon name="courses" />Courses</Link><Link href="/app/exams"><PortalIcon name="exams" />Exams</Link><Link href="/app/profile"><PortalIcon name="profile" />Profile</Link></nav>
  </main>;
}

