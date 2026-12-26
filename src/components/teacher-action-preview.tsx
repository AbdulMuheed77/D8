"use client";

import { useState, type FormEvent } from "react";

const courses = ["Full-Stack Web Foundations", "Applied English & IELTS", "Freelancing & UI Craft", "Python Programming"];

export function TeacherActionPreview({ kind }: { kind: "lecture" | "exam" }) {
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState(courses[0]);
  const [details, setDetails] = useState("");
  const [preview, setPreview] = useState(false);
  const isLecture = kind === "lecture";

  function preparePreview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) return;
    setPreview(true);
  }

  return <form className="teacher-action-form" onSubmit={preparePreview}>
    <label htmlFor="teacher-action-title">{isLecture ? "Lecture title" : "Assessment title"}</label>
    <input id="teacher-action-title" value={title} maxLength={120} onChange={(event) => { setTitle(event.target.value); setPreview(false); }} placeholder={isLecture ? "e.g. Introduction to responsive layouts" : "e.g. Module 1 knowledge check"}/>
    <label htmlFor="teacher-action-course">Course path</label>
    <select id="teacher-action-course" value={course} onChange={(event) => { setCourse(event.target.value); setPreview(false); }}>{courses.map((item) => <option key={item}>{item}</option>)}</select>
    <label htmlFor="teacher-action-details">{isLecture ? "Lesson notes or resource link" : "Instructions or assessment outline"}</label>
    <textarea id="teacher-action-details" rows={4} maxLength={800} value={details} onChange={(event) => { setDetails(event.target.value); setPreview(false); }} placeholder={isLecture ? "Add a short description or resource URL." : "Add instructions and a short outline for the assessment."}/>
    <div className="teacher-action-form-footer"><span>{details.length}/800 characters</span><button type="submit" className="home-button primary" disabled={!title.trim()}>Preview {isLecture ? "lecture" : "exam"} <span aria-hidden="true">&gt;</span></button></div>
    {preview && <div className="teacher-action-preview-result" role="status"><strong>Draft preview ready</strong><p><b>{title}</b> for {course}.</p><p>This draft is local to this page and was not uploaded or saved.</p>{details.trim() && <blockquote>{details}</blockquote>}</div>}
  </form>;
}
