"use client";

import { useState, useTransition } from "react";
import { markAllAnnouncementsReadAction, markAnnouncementReadAction } from "./actions";

export type AnnouncementItem = { id: string; title: string; body: string; category: string; is_pinned: boolean; created_at: string };

export function AnnouncementsList({ items, readIds }: { items: AnnouncementItem[]; readIds: string[] }) {
  const [read, setRead] = useState(() => new Set(readIds));
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [view, setView] = useState("all");
  const [notice, setNotice] = useState("");
  const [pending, startTransition] = useTransition();
  const visible = items.filter((item) => {
    const matchesQuery = `${item.title} ${item.body}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase());
    const matchesCategory = category === "all" || item.category === category;
    const isRead = read.has(item.id);
    return matchesQuery && matchesCategory && (view === "all" || (view === "read" ? isRead : !isRead));
  });

  function markOne(id: string) {
    startTransition(async () => {
      const result = await markAnnouncementReadAction(id);
      setNotice(result.message);
      if (result.ok) setRead((old) => new Set(old).add(id));
    });
  }

  function markAll() {
    startTransition(async () => {
      const result = await markAllAnnouncementsReadAction();
      setNotice(result.message);
      if (result.ok) setRead((old) => new Set([...old, ...items.map((item) => item.id)]));
    });
  }

  return <>
    <section className="announcements-feature"><div className="announcement-feature-mark">D8</div><div><p className="home-eyebrow">STUDENT UPDATES</p><h2>Stay close to what comes next.</h2><p>Read important academy notices and keep track of what you have seen.</p></div><span className="announcement-ribbon" aria-hidden="true"/></section>
    <div className="announcement-controls"><label>Search notices<input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search title or message"/></label><label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option>{["general", "courses", "exams", "payments", "community"].map((item) => <option value={item} key={item}>{item}</option>)}</select></label><label>Read status<select value={view} onChange={(event) => setView(event.target.value)}><option value="all">All notices</option><option value="unread">Unread</option><option value="read">Read</option></select></label><button type="button" onClick={markAll} disabled={pending || items.length === 0}>Mark all as read</button></div>
    {notice && <p className="announcement-action-notice" role="status">{notice}</p>}
    <div className="announcement-list-heading"><h2>Academy notices</h2><span>{visible.length} shown · {items.filter((item) => !read.has(item.id)).length} unread</span></div>
    {visible.length === 0 ? <div className="announcement-empty"><h3>{items.length ? "No notices match this filter" : "No announcements yet"}</h3><p>{items.length ? "Change your search or read-status filters." : "Published academy updates will appear here."}</p></div> : <div className="announcement-list">{visible.map((item, index) => <article className={`announcement-card ${read.has(item.id) ? "is-read" : "is-unread"}`} key={item.id}><span className="announcement-index">{String(index + 1).padStart(2, "0")}</span><div className="announcement-copy"><div className="announcement-meta"><span>{item.category}</span><time dateTime={item.created_at}>{new Date(item.created_at).toLocaleDateString("en-PK", { dateStyle: "medium", timeZone: "Asia/Karachi" })}</time>{item.is_pinned && <span>Pinned</span>}</div><h3>{item.title}</h3><p>{item.body}</p></div><button type="button" className="announcement-read-button" onClick={() => markOne(item.id)} disabled={pending || read.has(item.id)}>{read.has(item.id) ? "Read" : "Mark read"}</button></article>)}</div>}
  </>;
}
