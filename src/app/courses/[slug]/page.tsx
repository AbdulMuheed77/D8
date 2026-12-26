import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { courses } from "@/lib/courses";

export function generateStaticParams() {
  return courses.map(course => ({ slug: course.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = courses.find(item => item.slug === slug);
  return { title: course ? `${course.title} | QalamGah Academy` : "Course | QalamGah Academy", description: course?.description };
}

export default async function CourseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const course = courses.find(item => item.slug === slug);
  if (!course) notFound();

  return <main className="course-detail-page">
    <header className="catalog-header"><Link href="/" className="catalog-brand"><span className="brand-mark">Q</span> QalamGah</Link><nav aria-label="Main navigation"><Link href="/">Home</Link><Link className="current" href="/courses">Courses</Link><Link href="/#teachers">Teachers</Link></nav><Link className="catalog-signin" href="/sign-in">Sign in</Link></header>
    <div className="course-detail-width"><div className="course-breadcrumb"><Link href="/courses">Courses</Link><span aria-hidden="true">/</span><span>{course.title}</span></div>
      <section className="course-detail-hero"><div className="course-detail-copy"><span className="catalog-area detail-area">{course.area}</span><h1>{course.title}</h1><p className="detail-lede">{course.description}</p><div className="detail-facts"><span>{course.length}</span><span>{course.format}</span><span>{course.level}</span></div><div className="detail-actions"><Link className="home-button primary" href="/sign-in">Start learning <span aria-hidden="true">→</span></Link><Link className="home-button secondary" href="#curriculum">View course outline</Link><Link className="home-button secondary" href={`/checkout/${course.slug}`}>Preview enrolment</Link></div><p className="detail-note">Course fees are not confirmed. The enrolment preview does not collect payment.</p></div><div className="detail-image"><Image src={course.image} alt={`${course.teacher}, instructor for ${course.title}`} fill priority sizes="(max-width: 800px) 90vw, 48vw"/><div className="detail-instructor"><span className="instructor-dot"/><span><small>Course instructor</small><strong>{course.teacher}</strong></span></div><span className="bookmark" aria-hidden="true"/></div></section>
      <section className="course-detail-body"><article className="detail-main-column"><div className="detail-section-heading"><p className="home-eyebrow">What you will learn</p><h2>Skills you can build on.</h2><p>Work through core ideas in a clear order and use practice to make each one stick.</p></div><div className="outcome-list">{course.outcomes.map((outcome,index)=><div className="outcome-row" key={outcome}><span>{String(index+1).padStart(2,"0")}</span><p>{outcome}</p><b aria-hidden="true">✓</b></div>)}</div>
          <div className="curriculum-section" id="curriculum"><div className="detail-section-heading"><p className="home-eyebrow">Course outline</p><h2>One step at a time.</h2><p>{course.chapters.length} chapters in this learning path.</p></div><div className="chapter-list">{course.chapters.map((chapter,index)=><div className="chapter-row" key={chapter}><span className="chapter-number">{String(index+1).padStart(2,"0")}</span><span className="chapter-icon" aria-hidden="true">↗</span><strong>{chapter}</strong><span className="chapter-count">Learning chapter</span></div>)}</div></div>
        </article><aside className="course-detail-aside"><div className="detail-aside-card"><p className="home-eyebrow">Your learning path</p><h2>Build steady progress.</h2><p>Lessons and practice are arranged to help you move from foundations toward a finished course project.</p><div className="aside-divider"/><div className="aside-fact"><span>Length</span><strong>{course.length}</strong></div><div className="aside-fact"><span>Study format</span><strong>{course.format}</strong></div><div className="aside-fact"><span>Instructor</span><strong>{course.teacher}</strong></div><Link className="home-button primary aside-button" href="/sign-in">Sign in to continue</Link><p className="aside-footnote">Course fee and enrolment details will appear here once confirmed.</p></div><Link className="back-catalog" href="/courses">← Browse all courses</Link></aside></section>
    </div><footer className="catalog-footer"><Link href="/">QalamGah Academy</Link><span>Explore at your own pace.</span><Link href="/sign-in">Student sign in</Link></footer>
  </main>;
}
