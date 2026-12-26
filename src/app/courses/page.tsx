"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { courses } from "@/lib/courses";

const areas = ["All courses", "Technology", "Language", "Business", "Test preparation"];

export default function CoursesPage() {
  const [query, setQuery] = useState("");
  const [area, setArea] = useState("All courses");
  const visibleCourses = useMemo(() => courses.filter(course => (area === "All courses" || course.area === area) && `${course.title} ${course.description} ${course.teacher} ${course.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase().trim())), [area, query]);

  return <main className="catalog-page">
    <header className="catalog-header"><Link href="/" className="catalog-brand"><span className="brand-mark">Q</span> QalamGah</Link><nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/courses">Courses</Link><Link href="/about">About</Link><Link href="/teachers">Teachers</Link><Link href="/contact">Contact</Link><Link href="/faqs">FAQs</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/refund-policy">Refund policy</Link><Link href="/results">Results</Link><Link href="/verify">Verify certificate</Link></nav><Link className="catalog-signin" href="/sign-in">Sign in</Link></header>
    <section className="catalog-intro"><div className="catalog-width"><p className="home-eyebrow">Find a path that fits</p><h1>Courses for your next step.</h1><p>Explore practical learning paths, compare subjects, and choose where you want to begin.</p><label className="catalog-search"><span aria-hidden="true">âŒ•</span><input value={query} onChange={event => setQuery(event.target.value)} type="search" placeholder="Search courses, skills, or teachers" aria-label="Search courses, skills, or teachers"/><kbd>Search</kbd></label></div></section>
    <section className="catalog-width catalog-results"><div className="catalog-filter-row"><div className="catalog-filters" aria-label="Filter by subject">{areas.map(item => <button key={item} type="button" aria-pressed={area === item} onClick={() => setArea(item)}>{item}</button>)}</div><span className="catalog-count">{visibleCourses.length} {visibleCourses.length === 1 ? "course" : "courses"}</span></div>
      {visibleCourses.length ? <div className="catalog-grid">{visibleCourses.map(course => <article className="catalog-card" key={course.title}><div className="catalog-image"><Image src={course.image} alt={`${course.teacher}, course instructor`} fill sizes="(max-width: 700px) 90vw, 30vw"/><span className="catalog-area">{course.area}</span></div><div className="catalog-card-body"><div className="catalog-meta"><span>{course.length}</span><span>{course.format}</span></div><h2>{course.title}</h2><p className="catalog-teacher">with {course.teacher}</p><p className="catalog-description">{course.description}</p><div className="catalog-tags">{course.tags.map(tag => <span key={tag}>{tag}</span>)}</div><div className="catalog-card-bottom"><span>{course.level}</span><Link href={`/courses/${course.slug}`}>Explore path <span aria-hidden="true">â†’</span></Link></div></div></article>)}</div> : <div className="catalog-empty"><span aria-hidden="true">âŒ•</span><h2>No matching courses</h2><p>Try another search or choose a different subject.</p><button type="button" onClick={() => { setArea("All courses"); setQuery(""); }}>Clear filters</button></div>}
    </section><footer className="catalog-footer"><Link href="/">QalamGah Academy</Link><span>Explore at your own pace.</span><Link href="/sign-in">Student sign in</Link></footer>
  </main>;
}







