import Link from "next/link";
import { notFound } from "next/navigation";
import { PortalIcon } from "@/components/portal-icon";
import { AcademyVideoUpload } from "@/components/academy-video";
import { requireActiveAdmin } from "@/lib/auth/guards";
import { ChapterCreateForm, CourseStatusForm, LectureCreateForm } from "../course-forms";

export const instant = false;

export default async function AdminCourseDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
  if (!configured) return <main className="admin-dashboard teacher-dashboard"><section className="teacher-main"><div className="admin-content"><h1>Database not configured</h1><p>Connect the D8 Supabase project before editing live course records.</p><Link href="/admin/courses">Back to courses</Link></div></section></main>;
  const { supabase } = await requireActiveAdmin();
  const { data: course, error } = await supabase.from("academy_courses").select("id,slug,title,description,subject,duration_label,delivery_mode,level,teacher_name,price_pkr,status").eq("id", id).maybeSingle();
  if (error || !course) notFound();
  const { data: chapters, error: chaptersError } = await supabase.from("academy_chapters").select("id,title,description,position").eq("course_id", course.id).order("position");
  const chapterRows = chapters ?? [];
  const chapterIds = chapterRows.map((chapter) => chapter.id);
  const lectureResult = chapterIds.length ? await supabase.from("academy_lectures").select("id,chapter_id,title,description,position,duration_seconds,is_preview,video_status,video_provider").in("chapter_id", chapterIds).order("position") : { data: [], error: null };
  const lectures = lectureResult.data ?? [];
  const lessonCount = lectures.length;

  return <main className="admin-dashboard teacher-dashboard"><aside className="teacher-sidebar"><Link href="/" className="student-brand"><span className="brand-mark">D</span><span>D8 Institute<small>Administration</small></span></Link><p className="student-nav-label">ADMINISTRATION</p><nav aria-label="Admin navigation"><Link href="/admin"><PortalIcon name="overview"/>Overview</Link><Link className="student-nav-active" href="/admin/courses"><PortalIcon name="courses"/>Courses</Link><Link href="/admin/students"><PortalIcon name="profile"/>Students</Link><Link href="/admin/payments"><PortalIcon name="payments"/>Payments</Link><Link href="/admin/receipts"><PortalIcon name="certificates"/>Receipts</Link><Link href="/admin/exams"><PortalIcon name="exams"/>Exams</Link></nav><div className="sidebar-profile"><span className="student-avatar">D8</span><span><strong>Course workspace</strong><small>Live records</small></span></div></aside>
    <section className="teacher-main"><header className="student-topbar"><div className="student-breadcrumb"><Link href="/admin">Admin</Link><span>/</span><Link href="/admin/courses">Courses</Link><span>/</span>Manage</div><Link className="student-public-link" href={`/courses/${course.slug}`}>Public page <span aria-hidden="true">→</span></Link></header>
      <div className="admin-content academy-admin-courses"><Link className="student-back-link" href="/admin/courses">← All courses</Link><section className="admin-course-detail-hero"><div><p className="home-eyebrow">{course.subject}</p><h1>{course.title}</h1><p>{course.description || "Add a course description so students know what they will learn."}</p><div className="admin-course-detail-facts"><span>{course.duration_label || "Duration not set"}</span><span>{course.delivery_mode}</span><span>{course.level}</span>{course.teacher_name && <span>{course.teacher_name}</span>}</div></div><span className="admin-welcome-mark"><PortalIcon name="courses"/></span></section>
        <section className="course-admin-panel course-status-panel"><div className="course-admin-panel-head"><div><p className="home-eyebrow">PUBLISHING</p><h2>Course visibility</h2><p>Publishing makes this course available for student enrolment. Lessons stay protected by their enrolment access rules.</p></div><span className={`course-status ${course.status}`}>{course.status}</span></div><CourseStatusForm courseId={course.id} status={course.status as "draft" | "published" | "archived"}/></section>
        <section className="course-admin-panel"><div className="course-admin-panel-head"><div><p className="home-eyebrow">CURRICULUM</p><h2>Chapters and lessons</h2><p>{chapterRows.length} chapters · {lessonCount} lessons. Video files are not sent through Vercel.</p></div></div>
          {chaptersError && <p className="course-admin-state error" role="alert">Course chapters could not be loaded.</p>}
          <ChapterCreateForm courseId={course.id}/>
          {chapterRows.length ? <div className="course-chapter-admin-list">{chapterRows.map((chapter) => {
            const chapterLessons = lectures.filter((lecture) => lecture.chapter_id === chapter.id);
            return <article className="course-chapter-admin-card" key={chapter.id}><div className="course-chapter-admin-heading"><span>CHAPTER {String(chapter.position).padStart(2, "0")}</span><h3>{chapter.title}</h3>{chapter.description && <p>{chapter.description}</p>}</div>
              {chapterLessons.length ? <div className="course-lesson-admin-list">{chapterLessons.map((lecture) => <div className="course-lesson-admin-card" key={lecture.id}><div className="course-lesson-admin-heading"><span>LESSON {String(lecture.position).padStart(2, "0")}{lecture.is_preview ? " · PREVIEW" : ""}</span><h4>{lecture.title}</h4>{lecture.description && <p>{lecture.description}</p>}<small>{lecture.duration_seconds ? `${Math.round(lecture.duration_seconds / 60)} min` : "Duration not set"}</small></div><AcademyVideoUpload lectureId={lecture.id} initialStatus={lecture.video_status}/></div>)}</div> : <div className="course-admin-empty compact"><span>No lessons in this chapter yet.</span></div>}
              <LectureCreateForm chapterId={chapter.id}/>
            </article>;
          })}</div> : <div className="course-admin-empty"><strong>No chapters yet.</strong><span>Add a chapter above, then add lessons and videos.</span></div>}
        </section>
        <footer className="student-footer"><span>Video uploads require an approved provider account and server-side credentials.</span><Link href="/admin/courses">Back to courses</Link></footer>
      </div>
    </section><nav className="mobile-student-nav" aria-label="Admin shortcuts"><Link href="/admin"><PortalIcon name="overview"/>Overview</Link><Link href="/admin/courses"><PortalIcon name="courses"/>Courses</Link><Link href={`/courses/${course.slug}`}><PortalIcon name="exams"/>Public view</Link><Link href="/contact"><PortalIcon name="announcements"/>Support</Link></nav>
  </main>;
}
