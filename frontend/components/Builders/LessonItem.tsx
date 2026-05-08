"use client";

import React from "react";
import {
  LayoutList,
  ChevronUp,
  ChevronDown,
  Plus,
  Pencil,
  Trash2,
  GripVertical,
  Eye,
} from "lucide-react";

const getQuizTypeLabel = (type: string) => {
  switch (type) {
    case "mcq":
      return "MCQ";
    case "truefalse":
      return "True/False";
    case "short_answer":
      return "Short Answer";
    case "file_upload":
      return "File Upload";
    default:
      return "Unknown";
  }
};

const LessonItem = ({
  l,
  index,
  dragHandleProps,
  openLessonId,
  setOpenLessonId,
  setViewerQuiz,
  setUploadModalLessonId,
  setViewerToken,
  setViewerMaterial,
  getQuestionsByQuizApi,
  deleteQuizApi,
  deleteChapterApi,
  setLessons,
  setLessonName,
  setLocalMaterials,
  setQuizzes,
  setEditingId,
  setShowForm,
  toast,
}: any) => {
  const isOpen = openLessonId === l.id;

  // ✅ ONLY UI toggle (NO API CALL HERE)
  const handleToggle = () => {
    setOpenLessonId(isOpen ? null : l.id);
  };

  // ✅ EDIT HANDLER (moved out)
  const handleEdit = async (e: any) => {
    e.stopPropagation();

    setLessonName(l.lessonName);
    setLocalMaterials(l.localMaterials);

    if (l.quiz_id) {
      const questions = await getQuestionsByQuizApi(l.quiz_id);

      const mapped = questions.map((q: any) => ({
        id: q.question_id,
        type:
          q.question_type === "true_false"
            ? "truefalse"
            : q.question_type,
        question: q.question_text,
        marks: q.marks,
        is_multiple: false,
        options:
          q.options?.map((o: any) => ({
            text: o.option_text,
            is_correct: o.is_correct,
          })) || [],
      }));

      setQuizzes(mapped);
    } else {
      setQuizzes(l.quizzes);
    }

    setEditingId(l.id);
    setShowForm(true);
    setOpenLessonId(null);
  };

  // ✅ DELETE HANDLER
  const handleDelete = async (e: any) => {
    e.stopPropagation();

    try {
      if (l.quiz_id) await deleteQuizApi(l.quiz_id);
      if (l.chapterId) await deleteChapterApi(l.chapterId);

      setLessons((prev: any) =>
        prev.filter((x: any) => x.id !== l.id)
      );

      toast.success("Lesson deleted");
    } catch (err) {
      console.error(err);
      toast.error("Delete failed");
    }
  };

  return (
    <div className="lesson-wrapper">
      <div className="lesson-item">
        {/* LEFT */}
        <div
          className="lesson-left"
          onClick={handleToggle}
          style={{ cursor: "pointer", flex: 1 }}
        >
           <GripVertical
            className="drag-handle-icon"
            title="Drag to reorder"
            {...dragHandleProps}
            />
          <div className="lesson-info">
            <div className="lesson-title">
              Lesson {index + 1}: {l.lessonName}
            </div>

            <div className="lesson-sub">
              {l.chapterId ? (
                <>
                  {l.apiMaterials.length} material{l.apiMaterials.length !== 1 ? "s" : ""}
                  {" · "}
                  {l.quiz_count || 0} quiz{(l.quiz_count || 0) !== 1 ? "es" : ""}
                  {" · saved"}
                </>
              ) : (
                <>
                  {l.localMaterials.length} material{l.localMaterials.length !== 1 ? "s" : ""}
                  {" · "}
                  {l.quizzes.length} quiz{l.quizzes.length !== 1 ? "es" : ""}
                  {" · draft"}
                </>
              )}
            </div>
          </div>

          {isOpen ? (
            <ChevronUp size={16} style={{ marginLeft: 8, color: "#94117A" }} />
          ) : (
            <ChevronDown size={16} style={{ marginLeft: 8, color: "#94117A" }} />
          )}
        </div>

        {/* ACTIONS */}
        <div className="lesson-actions">
          {l.chapterId && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setUploadModalLessonId(l.id);
              }}
              className="upload-btn"
            >
              <Plus size={12} /> Upload
            </button>
          )}

          <button onClick={handleEdit}>
            <Pencil className="w-4 h-4" />
          </button>

          <button onClick={handleDelete}>
            <Trash2 className="w-4 h-4 text-red-500" />
          </button>
        </div>
      </div>

      {/* DROPDOWN */}
      {isOpen && (
        <div className="lesson-dropdown">
          {/* MATERIALS */}
          {l.chapterId && (
            <div className="lesson-dropdown-section">
              <strong>Materials ({l.apiMaterials.length})</strong>

              {l.apiMaterials.map((m: any) => (
                <div key={m.material_id} className="lesson-dropdown-item">
                  <span>{m.material_name}</span>

                  {m.is_downloadable && (
                    <span className="download-badge">Downloadable</span>
                  )}

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setViewerToken(m.file_token);
                      setViewerMaterial(m);
                    }}
                  >
                    <Eye size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* QUIZZES */}
          <div className="lesson-dropdown-section">
            <strong>Quiz Questions ({l.quizzes.length})</strong>

            {l.quizzes.map((q: any, qi: number) => (
            <div key={q.id} className="lesson-dropdown-item">
                <span>
                Q{qi + 1}: {q.question}
                <span className="quiz-type-badge">
                    {getQuizTypeLabel(q.type)}
                </span>
                </span>

               <button
                    onClick={(e) => {
                        e.stopPropagation();
                        setViewerQuiz(q);
                    }}
                    >
                    <Eye size={14} />
                    </button>
            </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default React.memo(LessonItem);