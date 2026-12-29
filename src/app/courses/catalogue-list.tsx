"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type CatalogueCourse = { id: string; slug: string; title: string; description: string; subject: string; duration_label: string; delivery_mode: string; level: string; teacher_name: string; price_pkr: number | null };

export function CatalogueList({ courses }: { courses: CatalogueCourse[] }) {
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("All courses");
  const areas = useMemo(() => ["All courses", ...new Set(courses.map((course) => course.subject))], [courses]);
  const visible = useMemo(() => courses.filter((course) => (area === "All courses" || course.subject === area) && `${course.title} ${course.description} ${course.teacher_name} ${course.subject}`.toLowerCase().includes(query.trim().toLowerCase())), [area, courses, query]);
  return <>
    <section className="catalog-intro"><div className="catalog-width"><p className="home-eyebrow">Find a path that fits</p><h1>Courses for your next step.</h1><p>Explore published learning paths from D8 Institute.</p><label className="catalog-search"><span aria-hidden="true">⌕</span><input value={query} onChange={(event) => setQuery(event.target.value)} type="search" placeholder="Search courses, skills, or teachers" aria-label="Search courses, skills, or teachers"/><kbd>Search</kbd></label></div></section>
    <section className="catalog-width catalog-results"><div className="catalog-filter-row"><div className="catalog-filters" aria-label="Filter by subject">{areas.map((item) => <button key={item} type="button" aria-pressed={area === item} onClick={() => setArea(item)}>{item}</button>)}</div><span className="catalog-count">{visible.length} {visible.length === 1 ? "course" : "courses"}</span></div>
      {visible.length ? <div className="catalog-grid">{visible.map((course) => <article className="catalog-card" key={course.id}><div className="catalog-image live-course-image"><span>{course.subject}</span></div><div className="catalog-card-body"><div className="catalog-meta"><span>{course.duration_label || "Duration to be announced"}</span><span>{course.delivery_mode}</span></div><h2>{course.title}</h2>{course.teacher_name && <p className="catalog-teacher">with {course.teacher_name}</p>}<p className="catalog-description">{course.description || "Course details will be updated by D8."}</p><div className="catalog-tags"><span>{course.level}</span>{course.price_pkr === null ? <span>Fee not set</span> : <span>PKR {Number(course.price_pkr).toLocaleString()}</span>}</div><div className="catalog-card-bottom"><span>{course.subject}</span><Link href={`/courses/${course.slug}`}>Explore path <span aria-hidden="true">→</span></Link></div></div></article>)}</div> : <div className="catalog-empty"><span aria-hidden="true">⌕</span><h2>{courses.length ? "No matching courses" : "No courses published yet"}</h2><p>{courses.length ? "Try another search or choose a different subject." : "D8 will publish course details here when they are ready."}</p>{courses.length > 0 && <button type="button" onClick={() => { setArea("All courses"); setQuery(""); }}>Clear filters</button>}</div>}
    </section>
  </>;
}
