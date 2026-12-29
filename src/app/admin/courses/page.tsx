import Link from "next/link";
import { PortalIcon } from "@/components/portal-icon";
import { requireActiveAdmin } from "@/lib/auth/guards";
import { CourseCreateForm, EnrollmentReviewForm } from "./course-forms";

export const instant = false;

export default async function AdminCoursesPage() {
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  let courses: Array<Record<string, unknown>> = [];
  let enrollments: Array<Record<string, unknown>> = [];
  let students: Array<Record<string, unknown>> = [];
  let receipts: Array<Record<string, unknown>> = [];
  let dataReady = configured;
  if (configured) {
    const { supabase } = await requireActiveAdmin();
    const [courseResult, enrollmentResult] = await Promise.all([
      supabase.from("academy_courses").select("id,slug,title,subject,teacher_name,price_pkr,status,updated_at").order("updated_at", { ascending: false }),
      supabase.from("academy_enrollments").select("id,course_id,student_id,status,requested_at,review_note,payment_receipt_id").order("requested_at", { ascending: false }).limit(200),
    ]);
    dataReady = !courseResult.error && !enrollmentResult.error;
    courses = courseResult.data ?? [];
    enrollments = enrollmentResult.data ?? [];
    const studentIds = [...new Set(enrollments.map((row) => String(row.student_id)))];
    if (studentIds.length) {
      const [studentResult, receiptResult] = await Promise.all([
        supabase.from("profiles").select("id,full_name,student_number").in("id", studentIds),
        supabase.from("payment_receipts").select("id,receipt_number,amount,currency,student_id,course_label").in("student_id", studentIds).order("created_at", { ascending: false }),
      ]);
      students = studentResult.data ?? [];
      receipts = receiptResult.data ?? [];
    }
  }
  const courseById = new Map(courses.map((course) => [String(course.id), course]));
  const studentById = new Map(students.map((student) => [String(student.id), student]));
  const reviewQueue = enrollments.filter((row) => ["requested", "awaiting_payment", "active", "paused"].includes(String(row.status)));

  return <main className="admin-dashboard teacher-dashboard">
    <aside className="teacher-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Administration</small></span></Link><p className="student-nav-label">ADMINISTRATION</p><nav aria-label="Admin navigation"><Link href="/admin"><PortalIcon name="overview"/>Overview</Link><Link className="student-nav-active" href="/admin/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/admin/students"><PortalIcon name="profile"/>Students</Link><Link href="/admin/payments"><PortalIcon name="payments"/>Payments</Link><Link href="/admin/receipts"><PortalIcon name="certificates"/>Receipts</Link><Link href="/admin/exams"><PortalIcon name="exams"/>Exams</Link></nav><div className="sidebar-profile"><span className="student-avatar">D8</span><span><strong>Course workspace</strong><small>Live records</small></span></div></aside>
    <section className="teacher-main"><header className="student-topbar"><div className="student-breadcrumb"><Link href="/admin">Admin workspace</Link><span>/</span>Courses</div><Link className="student-public-link" href="/courses">Public catalogue <span aria-hidden="true">&gt;</span></Link></header>
      <div className="admin-content academy-admin-courses">
        <section className="admin-courses-welcome"><div><p className="home-eyebrow">COURSE MANAGEMENT</p><h1>Courses and enrolments</h1><p>Create course records, add lesson structure, and review student access requests.</p></div><span className="admin-welcome-mark"><PortalIcon name="courses"/></span></section>
        {!configured && <div className="student-preview-banner"><span aria-hidden="true">i</span><p><strong>Database not configured.</strong> Course management will appear after the D8 Supabase environment is connected.</p></div>}
        {configured && !dataReady && <div className="course-admin-state error" role="alert">Course records could not be loaded. Check the database migration and your admin session.</div>}
        <section className="course-admin-panel"><div className="course-admin-panel-head"><div><p className="home-eyebrow">CATALOGUE</p><h2>Create a course</h2><p>Use confirmed course information. Leave the fee blank until D8 has set it.</p></div><span>{courses.length} records</span></div><CourseCreateForm/></section>
        <section className="course-admin-panel"><div className="course-admin-panel-head"><div><p className="home-eyebrow">LIVE RECORDS</p><h2>Course catalogue</h2><p>Draft courses are visible to administrators only. Published courses appear in student catalogue.</p></div></div>
          {courses.length ? <div className="course-admin-list">{courses.map((course) => <article className="course-admin-row" key={String(course.id)}><div className="course-admin-row-main"><span className={`course-status ${String(course.status)}`}>{String(course.status)}</span><h3>{String(course.title)}</h3><p>{String(course.subject)}{course.teacher_name ? ` · ${String(course.teacher_name)}` : ""}</p></div><div className="course-admin-row-fee">{course.price_pkr === null ? "Fee not set" : `PKR ${Number(course.price_pkr).toLocaleString()}`}</div><Link className="course-admin-manage" href={`/admin/courses/${String(course.id)}`}>Manage chapters and lessons <span aria-hidden="true">→</span></Link></article>)}</div> : <div className="course-admin-empty"><strong>No live course records yet.</strong><span>Start with the form above. No sample catalogue entries were copied into production.</span></div>}
        </section>
        <section className="course-admin-panel"><div className="course-admin-panel-head"><div><p className="home-eyebrow">STUDENT ACCESS</p><h2>Enrolment review</h2><p>Paid activation requires a matching verified PKR receipt at least equal to the course fee.</p></div><span>{reviewQueue.length} records</span></div>
          {reviewQueue.length ? <div className="enrollment-review-list">{reviewQueue.map((enrollment) => {
            const course = courseById.get(String(enrollment.course_id));
            const student = studentById.get(String(enrollment.student_id));
            const studentId = String(enrollment.student_id);
            return <article className="enrollment-review-card" key={String(enrollment.id)}><div className="enrollment-review-card-heading"><div><span className={`course-status ${String(enrollment.status)}`}>{String(enrollment.status).replaceAll("_", " ")}</span><h3>{String(course?.title ?? "Course record unavailable")}</h3><p>{String(student?.full_name || "Student")} · {String(student?.student_number || "No student number")} · Requested {new Date(String(enrollment.requested_at)).toLocaleDateString("en-PK")}</p></div><span>{course?.price_pkr === null || course?.price_pkr === undefined ? "Fee not set" : `PKR ${Number(course.price_pkr).toLocaleString()}`}</span></div><EnrollmentReviewForm enrollmentId={String(enrollment.id)} studentId={studentId} coursePrice={course?.price_pkr === null || course?.price_pkr === undefined ? null : Number(course.price_pkr)} currentStatus={String(enrollment.status)} receipts={receipts as Array<{ id: string; receipt_number: string; amount: string | number; currency: string; student_id: string }>}/></article>;
          })}</div> : <div className="course-admin-empty"><strong>No enrolment requests yet.</strong><span>Student requests will appear here after they choose a published course.</span></div>}
        </section>
        <footer className="student-footer"><span>Course access is controlled by D8 administrators and the database.</span><Link href="/admin">Back to admin overview</Link></footer>
      </div>
    </section><nav className="mobile-student-nav" aria-label="Admin shortcuts"><Link href="/admin"><PortalIcon name="overview"/>Overview</Link><Link href="/admin/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/courses"><PortalIcon name="exams"/>Public view</Link><Link href="/contact"><PortalIcon name="announcements"/>Support</Link></nav>
  </main>;
}
