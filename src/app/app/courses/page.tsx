import Link from "next/link";
import { PortalIcon } from "@/components/portal-icon";
import { StudentAccountBadge } from "@/components/student-account-badge";
import { requireActiveStudent } from "@/lib/auth/guards";
import { EnrollmentRequestForm } from "./enrollment-form";

export const instant = false;

export default async function StudentCoursesPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  let context: Awaited<ReturnType<typeof requireActiveStudent>> | null = null;
  let courseRows: Array<Record<string, unknown>> = [];
  let enrollmentRows: Array<Record<string, unknown>> = [];
  let loadError = false;
  if (configured) {
    context = await requireActiveStudent();
    const [courseResult, enrollmentResult] = await Promise.all([
      context.supabase.from("academy_courses").select("id,slug,title,description,subject,duration_label,delivery_mode,level,teacher_name,price_pkr,status").eq("status", "published").order("title"),
      context.supabase.from("academy_enrollments").select("id,course_id,status,requested_at").eq("student_id", context.user.id).order("requested_at", { ascending: false }),
    ]);
    courseRows = courseResult.data ?? [];
    enrollmentRows = enrollmentResult.data ?? [];
    loadError = Boolean(courseResult.error || enrollmentResult.error);
  }
  const statusByCourse = new Map<string, string>();
  for (const enrollment of enrollmentRows) if (!statusByCourse.has(String(enrollment.course_id))) statusByCourse.set(String(enrollment.course_id), String(enrollment.status));

  return <main className="student-dashboard"><aside className="student-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Student portal</small></span></Link><p className="student-nav-label">LEARNING SPACE</p><nav aria-label="Student navigation"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Announcements</Link><Link className="student-nav-active" href="/app/courses"><PortalIcon name="courses"/>My courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile" className="student-nav-link"><PortalIcon name="profile"/>Profile</Link></nav><StudentAccountBadge fullName={context?.profile.full_name} connected={Boolean(context)}/></aside>
    <section className="student-main"><header className="student-topbar"><div className="student-breadcrumb"><Link href="/app">Student portal</Link><span>/</span>Courses</div><Link className="student-public-link" href="/courses">Public catalogue <span aria-hidden="true">&gt;</span></Link></header>
      <div className="student-content student-courses-content"><section className="student-courses-heading"><div><p className="home-eyebrow">YOUR LEARNING SPACE</p><h1>Courses</h1><p>Request access to a published D8 course or continue learning.</p></div><Link className="home-button primary" href="/courses">Explore catalogue <span aria-hidden="true">&gt;</span></Link></section>
        {!configured && <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Database not configured.</strong> Connect the D8 Supabase project to load published courses and enrolment records.</p></div>}
        {loadError && <div className="course-admin-state error" role="alert">Courses could not be loaded. Refresh or contact D8 support.</div>}
        {context && <div className="student-course-summary"><div><span className="summary-dot"/><span>{enrollmentRows.filter((row) => row.status === "active").length} active course enrolments</span></div><span>Course access is confirmed by D8.</span></div>}
        {courseRows.length ? <section className="portal-course-grid" aria-label="Published D8 courses">{courseRows.map((course) => {
          const status = statusByCourse.get(String(course.id));
          return <article className="portal-course-card live-course-card" key={String(course.id)}><div className="portal-course-image live-course-image"><span>{String(course.subject)}</span><span className="course-status-pill">{status ? status.replaceAll("_", " ") : "Open for enrolment"}</span></div><div className="portal-course-body"><div className="portal-course-meta"><span>{String(course.duration_label || "Duration to be announced")}</span><span>{String(course.delivery_mode)}</span></div><h2>{String(course.title)}</h2>{Boolean(course.teacher_name) && <p className="portal-instructor">with {String(course.teacher_name)}</p>}<p className="portal-course-description">{String(course.description || "Course details will be updated by D8.")}</p><div className="portal-course-outline"><strong>{course.price_pkr === null ? "Fee not set" : `PKR ${Number(course.price_pkr).toLocaleString()}`}</strong><span>{String(course.level)}</span></div><Link href={`/app/courses/${String(course.slug)}`}>View course <span aria-hidden="true">&gt;</span></Link><EnrollmentRequestForm courseId={String(course.id)} currentStatus={status}/></div></article>;
        })}</section> : configured && !loadError ? <div className="course-admin-empty student-course-empty"><strong>No courses are published yet.</strong><span>D8 will list course options here after an administrator publishes them.</span></div> : null}
        <footer className="student-footer"><span>Your access and payment status are managed by D8.</span><Link href="/app">Back to overview</Link></footer>
      </div>
    </section><nav className="mobile-student-nav" aria-label="Student shortcuts"><Link href="/app"><PortalIcon name="overview"/>Overview</Link><Link href="/app/announcements"><PortalIcon name="announcements"/>Updates</Link><Link href="/app/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/app/exams"><PortalIcon name="exams"/>Exams</Link><Link href="/app/profile"><PortalIcon name="profile"/>Profile</Link></nav>
  </main>;
}
