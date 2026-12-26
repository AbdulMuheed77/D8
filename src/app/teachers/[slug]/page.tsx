import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { courses } from "@/lib/courses";
import { instructors } from "@/lib/teachers";

export function generateStaticParams() {
  return instructors.map((teacher) => ({ slug: teacher.slug }));
}

export default function TeacherDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  return <Suspense fallback={<div className="teacher-detail-loading">Loading teacher profile...</div>}><TeacherDetailContent params={params}/></Suspense>;
}

async function TeacherDetailContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const teacher = instructors.find((item) => item.slug === slug);
  if (!teacher) notFound();
  const relatedCourses = courses.filter((course) => course.teacher === teacher.name);

  return <main className="teacher-public-detail"><header className="catalog-header"><Link href="/" className="catalog-brand"><span className="brand-mark">Q</span> QalamGah</Link><nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/courses">Courses</Link><Link href="/about">About</Link><Link className="current" href="/teachers">Teachers</Link><Link href="/results">Results</Link><Link href="/verify">Verify certificate</Link></nav><Link className="catalog-signin" href="/sign-in">Sign in</Link></header><div className="teacher-detail-width"><div className="course-breadcrumb"><Link href="/teachers">Teachers</Link><span aria-hidden="true">/</span><span>{teacher.name}</span></div><section className="teacher-detail-hero"><div className="teacher-detail-copy"><p className="home-eyebrow">{teacher.focus}</p><h1>{teacher.name}</h1><p className="teacher-detail-subject">{teacher.subject}</p><p>{teacher.description}</p><p className="teacher-detail-note">Instructor information is provided for course discovery. Teacher schedules and contact details are not published on this page.</p><Link className="home-button primary" href="/courses">Explore learning paths <span aria-hidden="true">&gt;</span></Link></div><div className="teacher-detail-photo"><Image src={teacher.image} alt={teacher.name} fill priority sizes="(max-width: 700px) 90vw, 42vw"/></div></section><section className="teacher-detail-courses"><div className="section-heading"><div><p className="home-eyebrow">COURSE AREAS</p><h2>Learning paths with {teacher.name.split(" ")[0]}.</h2></div><Link className="section-link" href="/courses">See all courses <span aria-hidden="true">&gt;</span></Link></div>{relatedCourses.length > 0 ? <div className="teacher-related-grid">{relatedCourses.map((course) => <article key={course.slug}><span>{course.area}</span><h3>{course.title}</h3><p>{course.description}</p><div><small>{course.length}</small><small>{course.level}</small></div><Link href={`/courses/${course.slug}`}>View course <span aria-hidden="true">&gt;</span></Link></article>)}</div> : <p>No public course path is currently listed for this teacher.</p>}</section><section className="teacher-detail-method"><p className="home-eyebrow">TEACHING APPROACH</p><h2>Learn it, practise it, make it yours.</h2><p>Each learning path is organized around clear foundations, guided practice, and useful next steps.</p></section><footer className="catalog-footer"><Link href="/">QalamGah Academy</Link><span>Learn with purpose.</span><Link href="/teachers">Meet all teachers</Link></footer></div></main>;
}
