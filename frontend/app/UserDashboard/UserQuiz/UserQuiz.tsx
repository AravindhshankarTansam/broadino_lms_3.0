"use client";

import { useState, useEffect, useRef } from "react";
import "./UserQuiz.css";

/* ================= TYPES ================= */

type QuizOption = {
  option_id: number;
  option_text: string;
  is_correct?: boolean;
};

type QuizQuestion = {
  question_id: number;
  question_text: string;
  question_type: "mcq" | "true_false" | "short_answer" | "file_upload";
  marks: number;
  options: QuizOption[];
};

type AttemptHistory = {
  attempt_number: number;
  score_percent: number | null;
  passed: boolean | null;
  status: "in_progress" | "submitted" | "evaluated";
};

type QuizMeta = {
  quiz_id: number;
  title: string;
  total_marks: number;
  passing_percent: number;
  max_attempts: number;
  time_limit_seconds: number | null;
  shuffle_questions: boolean;
  shuffle_options: boolean;
  allow_back_navigation: boolean;
  questions: QuizQuestion[];
};

type Props = {
  quiz: QuizMeta;
  attemptHistory?: AttemptHistory[];
  currentAttemptNumber?: number;
  onSubmit?: (answers: Record<number, number | null>) => void;
};

/* ================= HELPERS ================= */

function pad(n: number) {
  return n < 10 ? "0" + n : String(n);
}

function shuffleArray<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ================= COMPONENT ================= */

export default function UserQuiz({
  quiz,
  attemptHistory = [],
  currentAttemptNumber = 1,
  onSubmit,
}: Props) {
    if (!quiz) {
  return <div className="qz-empty">Loading quiz...</div>;
}
const questions: QuizQuestion[] = quiz?.shuffle_questions
  ? shuffleArray(quiz?.questions || [])
  : quiz?.questions || [];

  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number | null>>({});
  const [frozen, setFrozen] = useState<Record<number, boolean>>({});
  const [skipped, setSkipped] = useState<Record<number, boolean>>({});
const [timeLeft, setTimeLeft] = useState<number | null>(
  quiz?.time_limit_seconds ?? null
);
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ---- Timer ---- */
  useEffect(() => {
    if (timeLeft === null || submitted) return;
    if (timeLeft <= 0) {
      handleFinalSubmit();
      return;
    }
    const id = setInterval(() => setTimeLeft((t) => (t !== null ? t - 1 : null)), 1000);
    return () => clearInterval(id);
  }, [timeLeft, submitted]);

  /* ---- Toast ---- */
  function showToast(msg: string) {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2000);
  }

  /* ---- Select option ---- */
  function selectOption(questionId: number, optionId: number) {
    if (frozen[questionId]) {
      showToast("This answer is locked.");
      return;
    }
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    setFrozen((prev) => ({ ...prev, [questionId]: true }));
    showToast("Answer locked!");
  }

  /* ---- Navigation ---- */
  function goTo(index: number) {
    if (!quiz?.allow_back_navigation && index < current) {
      showToast("Back navigation is disabled.");
      return;
    }
    setCurrent(index);
  }

  function handleNext() {
    if (current < questions.length - 1) setCurrent((c) => c + 1);
  }

  function handlePrev() {
    if (!quiz?.allow_back_navigation) return;
    if (current > 0) setCurrent((c) => c - 1);
  }

  function handleSkip() {
    setSkipped((prev) => ({ ...prev, [questions[current].question_id]: true }));
    if (current < questions.length - 1) setCurrent((c) => c + 1);
    else showToast("You are on the last question.");
  }

  /* ---- Submit ---- */
  function openSubmit() {
    setShowModal(true);
  }

  function handleFinalSubmit() {
    setShowModal(false);
    setSubmitted(true);
    onSubmit?.(answers);
    showToast("Quiz submitted successfully!");
  }

  /* ---- Derived ---- */
  const q = questions[current];
  const totalQ = questions.length;
  const answeredCount = Object.keys(answers).length;
  const progress = Math.round(((current + 1) / totalQ) * 100);
  const isLast = current === totalQ - 1;
  const isFrozen = frozen[q?.question_id] ?? false;

 const options =
  quiz?.shuffle_options && q?.options
    ? shuffleArray(q.options)
    : q?.options ?? [];

  const timerStr =
    timeLeft !== null
      ? `${pad(Math.floor(timeLeft / 60))}:${pad(timeLeft % 60)}`
      : null;

  const timerWarning = timeLeft !== null && timeLeft <= 60;

  /* ---- Dot status ---- */
  function dotClass(i: number) {
    const qId = questions[i]?.question_id;
    if (i === current) return "qz-q-dot current";
    if (answers[qId] !== undefined && answers[qId] !== null) return "qz-q-dot answered";
    if (skipped[qId]) return "qz-q-dot skipped";
    return "qz-q-dot";
  }

  if (!q) return <div className="qz-empty">No questions found.</div>;

  return (
    <div className="qz-wrap">
      {/* ===== TOPBAR ===== */}
      <div className="qz-topbar">
        {/* <div className="qz-logo">
             <img src="/images/broadino-img.png" alt="logo" />
        </div> */}

        {timerStr && (
          <div className={`qz-timer ${timerWarning ? "warning" : ""}`}>
            <div className="qz-timer-dot" />
            {timerStr}
          </div>
        )}

        <div className="qz-attempts-badge">
          Attempts:{" "}
          <b>
            {currentAttemptNumber} / {quiz?.max_attempts}
          </b>
        </div>
      </div>

      {/* ===== MAIN ===== */}
      <div className="qz-main">
        {/* ===== SIDEBAR ===== */}
        <div className="qz-sidebar">
          {/* Question grid */}
          <div className="qz-sidebar-card">
            <div className="qz-sidebar-title">Questions</div>
            <div className="qz-q-grid">
              {questions.map((qs, i) => (
                <div
                  key={qs.question_id}
                  className={dotClass(i)}
                  onClick={() => goTo(i)}
                >
                  {i + 1}
                </div>
              ))}
            </div>
            <div className="qz-legend-wrap">
              <div className="qz-legend-row">
                <div className="qz-legend-dot answered" />
                Answered
              </div>
              <div className="qz-legend-row">
                <div className="qz-legend-dot current" />
                Current
              </div>
              <div className="qz-legend-row">
                <div className="qz-legend-dot" />
                Not visited
              </div>
              <div className="qz-legend-row">
                <div className="qz-legend-dot skipped" />
                Skipped
              </div>
            </div>
          </div>

          {/* Attempt history */}
          {attemptHistory.length > 0 && (
            <div className="qz-sidebar-card">
              <div className="qz-sidebar-title">Attempt history</div>
              <div className="qz-attempt-history">
                {attemptHistory.map((a) => (
                  <div className="qz-attempt-row" key={a.attempt_number}>
                    <span>Attempt {a.attempt_number}</span>
                    <span className={`score ${a.passed === false ? "fail" : ""}`}>
                      {a.score_percent !== null ? `${a.score_percent}%` : "—"}
                    </span>
                  </div>
                ))}
                <div className="qz-attempt-row current-attempt">
                  <span>Current</span>
                  <span className="score">—</span>
                </div>
              </div>
              <div className="qz-attempt-footer">
                Pass mark: {quiz?.passing_percent}% &nbsp;·&nbsp;{" "}
                {quiz?.max_attempts - currentAttemptNumber} left
              </div>
            </div>
          )}
        </div>

        {/* ===== CONTENT ===== */}
        <div className="qz-content">
          {/* Progress bar */}
          <div className="qz-progress-bar-wrap">
            <div className="qz-progress-label">
              <span>
                Question {current + 1} of {totalQ}
              </span>
              <span>{progress}%</span>
            </div>
            <div className="qz-progress-track">
              <div className="qz-progress-fill" style={{ width: `${progress}%` }} />
            </div>
          </div>

          {/* Question card */}
          <div className="qz-card">
            <div className="qz-q-meta">
              <span className="qz-q-num">Q{current + 1}</span>
              <span className="qz-q-type">
                {q.question_type === "mcq"
                  ? "Multiple choice"
                  : q.question_type === "true_false"
                  ? "True / False"
                  : q.question_type === "short_answer"
                  ? "Short answer"
                  : "File upload"}
              </span>
              <span className="qz-q-marks">
                {q.marks} {q.marks > 1 ? "marks" : "mark"}
              </span>
            </div>

            <div className="qz-question-text">{q.question_text}</div>

            {/* MCQ / True-False options */}
            {(q.question_type === "mcq" || q.question_type === "true_false") && (
              <div className="qz-options">
                {options.map((opt) => {
                  const isSelected = answers[q.question_id] === opt.option_id;
                  return (
                    <div
                      key={opt.option_id}
                      className={`qz-option ${isSelected ? "selected" : ""} ${
                        isFrozen ? "frozen" : ""
                      }`}
                      onClick={() => selectOption(q.question_id, opt.option_id)}
                    >
                      <div className="qz-option-circle">
                        <div className="qz-option-circle-inner" />
                      </div>
                      <span>{opt.option_text}</span>
                      {isSelected && isFrozen && (
                        <span className="qz-freeze-badge">locked</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Short answer */}
            {q.question_type === "short_answer" && (
              <div className="qz-short-answer">
                <textarea
                  className="qz-textarea"
                  placeholder="Type your answer here..."
                  disabled={isFrozen}
                  rows={4}
                  onChange={(e) => {
                    if (!isFrozen)
                      setAnswers((prev) => ({
                        ...prev,
                        [q.question_id]: null,
                      }));
                  }}
                />
                {!isFrozen && (
                  <button
                    className="qz-btn qz-btn-primary"
                    onClick={() =>
                      setFrozen((prev) => ({ ...prev, [q.question_id]: true }))
                    }
                  >
                    Lock answer
                  </button>
                )}
              </div>
            )}

            {/* File upload */}
            {q.question_type === "file_upload" && (
              <div className="qz-file-upload">
                <label className="qz-file-label">
                  <input type="file" className="qz-file-input" disabled={isFrozen} />
                  <div className="qz-file-inner">
                    <div className="qz-file-icon">&#128196;</div>
                    <span>Click to upload file</span>
                    <small>PDF, DOCX, PNG, JPG supported</small>
                  </div>
                </label>
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="qz-nav">
            {quiz?.allow_back_navigation && (
              <button
                className="qz-btn"
                onClick={handlePrev}
                disabled={current === 0}
              >
                &#8592; Previous
              </button>
            )}

            <button className="qz-skip-btn" onClick={handleSkip}>
              Skip for now
            </button>

            {!isLast && (
              <button className="qz-btn qz-btn-primary" onClick={handleNext}>
                Next &#8594;
              </button>
            )}

            {isLast && (
              <button className="qz-btn-submit" onClick={openSubmit}>
                Submit Quiz &#10003;
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ===== SUBMIT MODAL ===== */}
      {showModal && (
        <div className="qz-modal-overlay">
          <div className="qz-modal">
            <div className="qz-modal-icon">&#128220;</div>
            <h3>Submit quiz?</h3>
            <p>
              You have answered <strong>{answeredCount}</strong> of {totalQ}{" "}
              questions.
              <br />
              Once submitted, you cannot change your answers.
            </p>
            <div className="qz-modal-btns">
              <button className="qz-btn" onClick={() => setShowModal(false)}>
                Go back
              </button>
              <button className="qz-btn-submit" onClick={handleFinalSubmit}>
                Confirm submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ===== TOAST ===== */}
      {toast && <div className="qz-toast show">{toast}</div>}
    </div>
  );
}