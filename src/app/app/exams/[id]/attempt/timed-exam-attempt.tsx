"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  answerExamAttemptAction,
  getExamAttemptAction,
  reportExamTabLeaveAction,
  startExamAttemptAction,
  type ExamAttemptState,
} from "./actions";

export function TimedExamAttempt({ examId, title }: { examId: string; title: string }) {
  const [attempt, setAttempt] = useState<ExamAttemptState | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [clockOffsetMs, setClockOffsetMs] = useState(0);
  const [localNow, setLocalNow] = useState(0);
  const questionIdRef = useRef<string | undefined>(undefined);

  const acceptState = useCallback((next: ExamAttemptState) => {
    if (questionIdRef.current !== next.questionId) setSelectedOption(null);
    questionIdRef.current = next.questionId;
    setAttempt(next);
    setLocalNow(Date.now());
    if (next.serverNow) setClockOffsetMs(Date.parse(next.serverNow) - Date.now());
  }, []);

  const start = async () => {
    setBusy(true);
    setMessage("");
    const result = await startExamAttemptAction(examId);
    if (result.ok) acceptState(result.state);
    else setMessage(result.message);
    setBusy(false);
  };

  useEffect(() => {
    if (attempt?.status !== "in_progress") return;
    const timer = window.setInterval(() => setLocalNow(Date.now()), 250);
    return () => window.clearInterval(timer);
  }, [attempt?.status]);

  const activeAttemptId = attempt?.attemptId;
  const activeAttemptStatus = attempt?.status;
  useEffect(() => {
    if (!activeAttemptId || activeAttemptStatus !== "in_progress") return;
    let timer = 0;
    let active = true;
    const poll = async () => {
      if (!active) return;
      const result = await getExamAttemptAction(activeAttemptId);
      if (!active) return;
      if (result.ok) {
        acceptState(result.state);
        setMessage("");
      } else setMessage(result.message);
      timer = window.setTimeout(poll, 1200);
    };
    timer = window.setTimeout(poll, 1200);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [activeAttemptId, activeAttemptStatus, acceptState]);

  useEffect(() => {
    if (!activeAttemptId || activeAttemptStatus !== "in_progress") return;
    const onVisibilityChange = async () => {
      if (document.visibilityState !== "hidden") return;
      const result = await reportExamTabLeaveAction(activeAttemptId);
      if (result.ok) acceptState(result.state);
      else setMessage(result.message);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [activeAttemptId, activeAttemptStatus, acceptState]);

  const remainingSeconds = useMemo(() => {
    if (!attempt?.deadlineAt) return null;
    return Math.max(0, Math.ceil((Date.parse(attempt.deadlineAt) - (localNow + clockOffsetMs)) / 1000));
  }, [attempt?.deadlineAt, localNow, clockOffsetMs]);

  const submitAnswer = async () => {
    if (!attempt?.questionId || selectedOption === null) return;
    setBusy(true);
    setMessage("");
    const result = await answerExamAttemptAction(attempt.attemptId, attempt.questionId, selectedOption);
    if (result.ok) acceptState(result.state);
    else setMessage(result.message);
    setBusy(false);
  };

  if (!attempt) return <section className="timed-attempt-card"><p className="home-eyebrow">SERVER-TIMED ASSESSMENT</p><h2>Ready to begin?</h2><p>{title}</p><ul><li>Only the current question is sent to your browser.</li><li>Your attempt resumes on this signed-in device session.</li><li>Changing tabs is recorded. Reaching the exam’s tab-leave limit submits it.</li><li>Each question has its own time limit. A short network grace window is included.</li></ul>{message && <p className="form-error" role="alert">{message}</p>}<button type="button" onClick={start} disabled={busy}>{busy ? "Checking exam…" : "Start or resume exam"}</button></section>;

  if (attempt.status !== "in_progress") return <section className="timed-attempt-card timed-attempt-complete"><p className="home-eyebrow">ASSESSMENT SUBMITTED</p><h2>{attempt.status === "tab_submitted" ? "Attempt submitted after tab changes" : attempt.status === "expired" ? "Time is up" : "Attempt complete"}</h2><p className="timed-attempt-score">{attempt.score ?? 0} marks <span>·</span> {attempt.passed ? "Pass" : "Below pass mark"}</p><p>Your score was calculated by the exam service and saved to your attempt history.</p><div className="timed-attempt-actions"><Link className="home-button primary" href={`/app/exams/${examId}/result?attempt=${attempt.attemptId}`}>View result</Link><Link className="home-button secondary" href={`/app/exams/${examId}`}>Back to exam details</Link></div></section>;

  return <section className="timed-attempt-card" aria-labelledby="timed-question-title">
    <div className="timed-attempt-status"><span>Question {attempt.questionIndex} of {attempt.totalQuestions}</span><strong className={remainingSeconds !== null && remainingSeconds <= 10 ? "is-urgent" : ""} aria-live="off">{remainingSeconds === null ? "--:--" : `${Math.floor(remainingSeconds / 60).toString().padStart(2, "0")}:${(remainingSeconds % 60).toString().padStart(2, "0")}`}</strong></div>
    <div className="timed-attempt-progress" aria-label={`Question ${attempt.questionIndex} of ${attempt.totalQuestions}`}><span style={{ width: `${Math.min(100, ((attempt.questionIndex ?? 1) / Math.max(1, attempt.totalQuestions)) * 100)}%` }}/></div>
    <p className="home-eyebrow">CURRENT QUESTION</p><h2 id="timed-question-title">{attempt.prompt}</h2>
    <fieldset className="timed-attempt-options"><legend>Choose one answer</legend>{(attempt.options ?? []).map((option, index) => <label key={`${attempt.questionId}-${index}`} className={selectedOption === index + 1 ? "is-selected" : ""}><input type="radio" name="exam-answer" value={index + 1} checked={selectedOption === index + 1} onChange={() => setSelectedOption(index + 1)}/><span>{option}</span></label>)}</fieldset>
    {message && <p className="form-error" role="alert">{message}</p>}
    {attempt.tabSwitchWarnings ? <p className="timed-attempt-warning" role="status">Tab leave recorded {attempt.tabSwitchWarnings} time{attempt.tabSwitchWarnings === 1 ? "" : "s"}.</p> : null}
    <button type="button" onClick={submitAnswer} disabled={busy || selectedOption === null}>{busy ? "Saving answer…" : attempt.questionIndex === attempt.totalQuestions ? "Submit final answer" : "Lock answer and continue"}</button>
    <p className="timed-attempt-resume-note">Answers already locked are saved. Refreshing the page will let you resume the current question.</p>
  </section>;
}
