"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

type Student = {
  id: string;
  student_number: string | null;
  full_name: string;
  city: string | null;
  learning_mode: "online" | "campus" | null;
  status: string;
  is_onboarded: boolean;
  created_at: string;
};

export function StudentDirectory({ students }: { students: Student[] }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const filtered = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    return students.filter((student) => {
      const matchesStatus = status === "all" || student.status === status;
      const matchesQuery = !term || [student.full_name, student.student_number, student.city]
        .some((value) => value?.toLocaleLowerCase().includes(term));
      return matchesStatus && matchesQuery;
    });
  }, [query, status, students]);

  return <div className="admin-content">
    <div className="admin-detail-breadcrumb">Admin workspace <span>/</span> Students</div>
    <section className="admin-section-hero"><div><p className="home-eyebrow">STUDENT ACCESS</p><h1>Student accounts</h1><p>Review account status and onboarding. Only admin-visible profile fields are shown.</p></div></section>
    <section className="admin-metric-grid" aria-label="Student account totals">
      <article><div><span>Total accounts</span><strong>{students.length}</strong><small>Latest 200 student profiles</small></div></article>
      <article><div><span>Pending review</span><strong>{students.filter((student) => student.status === "pending").length}</strong><small>Not yet active</small></div></article>
      <article><div><span>Active</span><strong>{students.filter((student) => student.status === "active").length}</strong><small>Current account status</small></div></article>
    </section>
    <section className="admin-detail-panel">
      <div className="teacher-section-heading"><div><p className="home-eyebrow">ACCOUNT DIRECTORY</p><h2>Find a student</h2></div><span className="admin-record-status">LIVE DATA</span></div>
      <div className="admin-student-filters"><label>Search student<input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name, student number, or city"/></label><label>Account status<select value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All statuses</option><option value="pending">Pending</option><option value="active">Active</option><option value="paused">Paused</option><option value="blocked">Blocked</option><option value="rejected">Rejected</option></select></label></div>
      {filtered.length ? <div className="admin-student-table-wrap"><table className="admin-student-table"><thead><tr><th>Student</th><th>Location</th><th>Learning mode</th><th>Onboarding</th><th>Status</th><th></th></tr></thead><tbody>{filtered.map((student) => <tr key={student.id}><td><strong>{student.full_name || "Name not provided"}</strong><small>{student.student_number || "No student number"}</small></td><td>{student.city || "—"}</td><td>{student.learning_mode || "—"}</td><td>{student.is_onboarded ? "Complete" : "Incomplete"}</td><td><span className={`admin-account-status is-${student.status}`}>{student.status}</span></td><td><Link href={`/admin/students/${student.id}`}>Open account</Link></td></tr>)}</tbody></table></div> : <div className="admin-record-empty"><div><span className="admin-record-status">NO MATCHING RECORDS</span><h2>{students.length ? "No students match those filters." : "No student accounts yet."}</h2><p>Student profiles appear here after an account is created and onboarding is submitted.</p></div></div>}
    </section>
  </div>;
}
