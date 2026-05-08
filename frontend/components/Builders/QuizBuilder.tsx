"use client";

import { useEffect, useState } from "react";
import {
  createQuizApi,
  getAllQuizzesApi,
  updateQuizApi,
  deleteQuizApi,
} from "../../api/quiz.api";

/* ================= TYPES ================= */

type Chapter = {
  id: number;
  name: string;
};

type Option = {
  option_text: string;
  is_correct: boolean;
};

type Question = {
  question_text: string;
  question_type: "mcq" | "true_false" | "short_answer" | "file_upload";
  marks: number;
  is_multiple: boolean;
  options: Option[];
};

/* ================= COMPONENT ================= */

export default function QuizBuilder({ chapters }: { chapters: Chapter[] }) {
  console.log("🔥 QuizBuilder LOADED");

  const [quizTitle, setQuizTitle] = useState("");
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [editingQuizId, setEditingQuizId] = useState<number | null>(null);

  /* ================= INIT ================= */

  useEffect(() => {
    console.log("📦 useEffect triggered");

    addQuestion();
    fetchQuizzes();
  }, []);

  /* ================= FETCH ================= */

  const fetchQuizzes = async () => {
    try {
      console.log("📡 Fetching quizzes...");
      const res = await getAllQuizzesApi();
      console.log("✅ Quizzes:", res);
      setQuizzes(res);
    } catch (err) {
      console.error("❌ Fetch error:", err);
    }
  };

  /* ================= QUESTION ================= */

  const addQuestion = () => {
    setQuestions([
      {
        question_text: "",
        question_type: "mcq",
        marks: 1,
        is_multiple: false,
        options: [{ option_text: "", is_correct: false }],
      },
    ]);
  };

  const updateQuestion = (field: keyof Question, value: any) => {
    const q = questions[0];
    if (!q) return;

    let updated = { ...q, [field]: value };

    if (field === "question_type") {
      if (value === "mcq") {
        updated.options = [{ option_text: "", is_correct: false }];
      }
      if (value === "true_false") {
        updated.options = [
          { option_text: "True", is_correct: false },
          { option_text: "False", is_correct: false },
        ];
      }
      if (value === "short_answer" || value === "file_upload") {
        updated.options = [];
      }
    }

    setQuestions([updated]);
  };

  /* ================= OPTIONS ================= */

  const updateOption = (index: number, value: string) => {
    const updated = [...questions];
    updated[0].options[index].option_text = value;
    setQuestions(updated);
  };

  const setCorrectOption = (index: number) => {
    const updated = [...questions];

    updated[0].options = updated[0].options.map((opt, i) => ({
      ...opt,
      is_correct: i === index,
    }));

    setQuestions(updated);
  };

  /* ================= SAVE ================= */

  const handleSaveQuiz = async () => {
    try {
      const payload = {
        chapter_id: selectedChapter,
        title: quizTitle,
        questions,
      };

      console.log("💾 Saving:", payload);

      if (editingQuizId) {
        await updateQuizApi(editingQuizId, payload);
        console.log("✏️ Updated");
      } else {
        await createQuizApi(payload);
        console.log("🆕 Created");
      }

      resetForm();
      fetchQuizzes();
    } catch (err) {
      console.error("❌ Save error:", err);
    }
  };

  const resetForm = () => {
    setEditingQuizId(null);
    setQuizTitle("");
    setSelectedChapter(null);
    addQuestion();
  };

  /* ================= DELETE ================= */

  const handleDeleteQuiz = async (id: number) => {
    try {
      console.log("🗑 Deleting:", id);
      await deleteQuizApi(id);
      fetchQuizzes();
    } catch (err) {
      console.error(err);
    }
  };

  /* ================= EDIT ================= */

  const handleEditQuiz = (quiz: any) => {
    console.log("✏️ Editing:", quiz);

    setEditingQuizId(quiz.quiz_id);
    setQuizTitle(quiz.title);
    setSelectedChapter(quiz.chapter_id);

    setQuestions(
      (quiz.questions || []).map((q: any) => ({
        ...q,
        options: q.options || [],
      }))
    );
  };

  /* ================= UI ================= */

  return (
    <div className="cr-form-wrap mt-6">
      <h2 className="cr-form-header__title">
        {editingQuizId ? "Edit Quiz" : "Create Quiz"}
      </h2>

      {/* CHAPTER */}
      <select
        className="cr-input"
        value={selectedChapter || ""}
        onChange={(e) => setSelectedChapter(Number(e.target.value))}
      >
        <option value="">Select Chapter</option>
        {chapters.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>

      {/* TITLE */}
      <input
        className="cr-input mt-2"
        placeholder="Quiz Title"
        value={quizTitle}
        onChange={(e) => setQuizTitle(e.target.value)}
      />

      {/* QUESTION */}
      {questions.map((q, i) => (
        <div key={i} className="qb-card">
          <input
            className="cr-input"
            placeholder="Question"
            value={q.question_text}
            onChange={(e) =>
              updateQuestion("question_text", e.target.value)
            }
          />

          {/* DROPDOWN */}
          <select
            className="cr-input mt-2"
            value={q.question_type}
            onChange={(e) =>
              updateQuestion("question_type", e.target.value)
            }
          >
            <option value="mcq">MCQ</option>
            <option value="true_false">True / False</option>
            <option value="short_answer">Short Answer</option>
            <option value="file_upload">File Upload</option>
          </select>

          {/* OPTIONS */}
          {(q.question_type === "mcq" ||
            q.question_type === "true_false") && (
            <div className="qb-options">
              {q.options.map((opt, oi) => (
                <div key={oi} className="qb-option-row">
                  <input
                    className="cr-input"
                    value={opt.option_text}
                    onChange={(e) =>
                      updateOption(oi, e.target.value)
                    }
                  />

                  <input
                    type="radio"
                    checked={opt.is_correct}
                    onChange={() => setCorrectOption(oi)}
                  />
                </div>
              ))}
            </div>
          )}

          {/* SHORT */}
          {q.question_type === "short_answer" && (
            <div className="text-sm mt-2">Short Answer Input</div>
          )}

          {/* FILE */}
          {q.question_type === "file_upload" && (
            <div className="text-sm mt-2">File Upload Input</div>
          )}
        </div>
      ))}

      {/* SAVE */}
      <button className="cr-btn mt-3" onClick={handleSaveQuiz}>
        {editingQuizId ? "Update Quiz" : "Create Quiz"}
      </button>

      {/* LIST */}
      <div className="mt-6">
        <h3>Quizzes</h3>

        {quizzes.length === 0 ? (
          <div>No quizzes found</div>
        ) : (
          quizzes.map((q, i) => (
            <div key={q.quiz_id} className="cr-course-card mt-2">
              <div>{i + 1}. {q.title}</div>

              <div className="cr-course-card__actions">
                <button
                  className="cr-btn cr-btn--outline"
                  onClick={() => handleEditQuiz(q)}
                >
                  Edit
                </button>

                <button
                  className="cr-btn cr-btn--ghost-red"
                  onClick={() => handleDeleteQuiz(q.quiz_id)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}