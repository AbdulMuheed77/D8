"use client";

import { FormEvent, useState } from "react";

const topics = ["Courses", "Exams", "Student portal", "Academy support"];

export function FeedbackForm() {
  const [topic, setTopic] = useState(topics[0]);
  const [rating, setRating] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [previewed, setPreviewed] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPreviewed(true);
  }

  return <form className="feedback-form" onSubmit={handleSubmit}>
    <label className="feedback-label" htmlFor="feedback-topic">What is your feedback about?</label>
    <select id="feedback-topic" value={topic} onChange={(event) => { setTopic(event.target.value); setPreviewed(false); }}>
      {topics.map((item) => <option key={item}>{item}</option>)}
    </select>
    <fieldset className="feedback-rating"><legend>How was your experience?</legend><div>{[1, 2, 3, 4, 5].map((value) => <button type="button" key={value} aria-pressed={rating === value} onClick={() => { setRating(value); setPreviewed(false); }}><span aria-hidden="true">{value <= (rating ?? 0) ? "★" : "☆"}</span><span className="feedback-rating-label">{value}</span></button>)}</div><p>Select a rating to include in your preview.</p></fieldset>
    <label className="feedback-label" htmlFor="feedback-message">Tell us more</label>
    <textarea id="feedback-message" rows={5} maxLength={600} value={message} onChange={(event) => { setMessage(event.target.value); setPreviewed(false); }} placeholder="Share a suggestion or describe what could be better." />
    <div className="feedback-form-footer"><span>{message.length}/600 characters</span><button type="submit" className="home-button primary" disabled={!rating || !message.trim()}>Preview feedback <span aria-hidden="true">&gt;</span></button></div>
    {previewed && <div className="feedback-preview-result" role="status"><strong>Preview ready</strong><p>Your {topic.toLowerCase()} feedback ({rating}/5) is shown for review only. It was not sent or saved because the feedback service is not connected.</p><blockquote>{message}</blockquote></div>}
  </form>;
}
