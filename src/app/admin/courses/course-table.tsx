"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { courses } from "@/lib/courses";

export function AdminCourseTable() {
  const [query, setQuery] = useState("");
  const rows = useMemo(() => courses.filter((course) => `${course.title} ${course.area} ${course.teacher}`.toLowerCase().includes(query.trim().toLowerCase())), [query]);

  return <section className="admin-course-table-card"><div className="admin-course-table-heading"><div><p className="home-eyebrow">LOCAL CATALOGUE EXAMPLES</p><h2>Course records</h2></div><label className="admin-course-search"><span aria-hidden="true">Search</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search course, subject, or teacher" aria-label="Search course, subject, or teacher"/></label></div><p className="admin-course-table-note">These are static public catalogue examples. They are not editable or connected admin records.</p><div className="admin-course-table-wrap"><table><thead><tr><th>Course</th><th>Subject</th><th>Teacher</th><th>Length</th><th>Record state</th></tr></thead><tbody>{rows.map((course) => <tr key={course.slug}><td data-label="Course"><Link className="admin-course-row-link" href={`/admin/courses/${course.slug}`}><strong>{course.title}</strong><small>{course.level}</small></Link></td><td data-label="Subject">{course.area}</td><td data-label="Teacher">{course.teacher}</td><td data-label="Length">{course.length}</td><td data-label="Record state"><span className="admin-course-preview-status">Preview content</span></td></tr>)}</tbody></table>{rows.length === 0 && <div className="admin-course-empty">No catalogue examples match this search.</div>}</div><div className="admin-course-table-footer"><span>Showing {rows.length} of {courses.length} static course examples</span><button type="button" disabled>Add course (not connected)</button></div></section>;
}
