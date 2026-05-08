"use client";

import { LayoutList, Plus, Trash2, Pencil, ChevronDown, ChevronUp, Eye, RefreshCw } from "lucide-react";
import "./Addlesson.css";
import LessonItem from "@/components/Builders/LessonItem";
// import * as pdfjsLib from "pdfjs-dist";
// pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js";
// import workerSrc from "pdfjs-dist/build/pdf.worker?url";
import { useState, useEffect,useRef } from "react";
import {
  DndContext,
  closestCenter,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { DraggableAttributes } from "@dnd-kit/core";
import type { SyntheticListenerMap } from "@dnd-kit/core/dist/hooks/utilities";
import { useSearchParams } from "next/navigation";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
//  Real API — same functions from your working MaterialPage
import {
  createMaterialApi,
  getMaterialsByChapterApi,
  deleteMaterialApi,
  updateMaterialApi,
  getMaterialFileUrl,
} from "@/api/material.api";

import {
  createChapterApi,
  updateChapterOrderApi,
  getChaptersByModuleApi,
  deleteChapterApi
}from "@/api/chapter.api";

import {
  createQuizApi,
  getAllQuizzesApi,
  getQuizByIdApi,
  getQuestionsByQuizApi,
  updateQuizApi,
  deleteQuizApi,
} from "@/api/quiz.api";
/* ─────────────────────────────────────────────
   PROPS
   Pass chapterId from parent (CourseModules or
   CoursesChapters) so uploads hit the right chapter.

   Example:
     <AddLessonPage chapterId={chapter.chapter_id} />
───────────────────────────────────────────── */
interface AddLessonPageProps {
  chapterId?: number | null;
  moduleId?: number;


  
}

/* ================= TYPES ================= */
type APIMaterial = {
  material_id: number;
  material_name: string;
  material_type: string;
  file_size_kb: number;
  is_downloadable: boolean;
  is_mandatory: boolean;
  file_token: string;
};

type LocalMaterial = {
  id: number;
  name: string;
  mandatory: boolean;
  downloadable: boolean;
  file?: File | null;
};



type Lesson = {
  id: number;
  lessonName: string;
  chapterId?: number;     
  quiz_id?: number;   // set when lesson maps to a real BE chapter
  quiz_count?: number; 
  localMaterials: LocalMaterial[];
  apiMaterials: APIMaterial[];
  quizzes: Quiz[];
};

type Quiz = {
  id: number;
  type: "mcq" | "truefalse" | "short_answer" | "file_upload";
  question: string;
  options: { text: string; is_correct: boolean }[];
  is_multiple: boolean;
  answer_text?: string;
  marks: number;
};

// 👇 ADD HERE (top-level, after imports)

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

/* ================= SORTABLE WRAPPER ================= */
type SortableItemProps = {
  id: number | string;
  children: (props: {
    attributes: DraggableAttributes;
    listeners?: SyntheticListenerMap;
  }) => React.ReactNode;
};

function SortableItem({ id, children }: SortableItemProps) {
  const { setNodeRef, transform, transition, attributes, listeners } =
    useSortable({ id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
    >
      {children({ attributes, listeners })}
    </div>
  );
}
/* ================= UPLOAD MODAL ================= */
// Extracted from your MaterialPage — identical API calls
function MaterialUploadModal({
  chapterId,
  onClose,
  onDone,
}: {
  chapterId: number;
  onClose: () => void;
  onDone: () => void;
}) {
  const [files, setFiles]     = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
  const selected = Array.from(e.target.files || []);

  const validFiles: File[] = [];
  const invalidFiles: string[] = [];

  selected.forEach((file) => {
    const ext = file.name.split(".").pop()?.toLowerCase();

    const normalAllowed = [
      "pdf", "jpg", "jpeg", "png", "webp",
      "mp4", "mov", "mkv"
    ];

    const scormRequired = ["ppt", "pptx", "doc", "docx"];

    if (normalAllowed.includes(ext!)) {
      validFiles.push(file);
    } else if (scormRequired.includes(ext!)) {
      invalidFiles.push(file.name);
    } else if (ext === "zip") {
      validFiles.push(file); // SCORM
    } else {
      invalidFiles.push(file.name);
    }
  });

  if (invalidFiles.length > 0) {
    alert(
      `❌ These files are not allowed:\n\n${invalidFiles.join("\n")}\n\n` +
      `👉 PPT/DOC must be uploaded as SCORM (.zip)`
    );
  }

  setFiles((prev) => [...prev, ...validFiles]);
};


  const removeFile = (i: number) =>
    setFiles((prev) => prev.filter((_, idx) => idx !== i));

  const handleUpload = async () => {
    if (!files.length) { setError("Select at least one file"); return; }

    const formData = new FormData();
    files.forEach((f) => formData.append("files", f));
    formData.append("chapter_id", String(chapterId));

    setLoading(true);
    setError("");
    try {
      await createMaterialApi(formData);
      setFiles([]);
      onDone();   // refresh list
      onClose();
    } catch (err: any) {
      setError(err.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cr-modal-overlay">
      <div className="cr-modal">
        <h3 className="cr-form-header__title">Upload Materials</h3>

       <input
  type="file"
  multiple
  accept=".pdf,.jpg,.jpeg,.png,.webp,.mp4,.mov,.mkv,.zip"
  onChange={handleFileSelect}
/>

        <div className="cr-upload__hint">
          PDF, video, image, or SCORM ZIP — select multiple files
        </div>

        {files.length > 0 && (
          <div className="cr-file-list">
            {files.map((file, i) => (
              <div key={i} className="cr-file-item">
                <span>📄 {file.name}</span>
                <button onClick={() => removeFile(i)}>✖</button>
              </div>
            ))}
          </div>
        )}

        {error && (
          <p style={{ color: "#e11d48", fontSize: 13, marginTop: 8 }}>{error}</p>
        )}

        <div className="cr-modal-actions">
          <button
            className="cr-btn cr-btn--primary"
            onClick={handleUpload}
            disabled={loading}
          >
            {loading ? "Uploading…" : "Upload All"}
          </button>
          <button
            className="cr-btn cr-btn--outline"
            onClick={() => { onClose(); setFiles([]); }}
          >
            Cancel
          </button>
        </div>

        <p className="cr-note">
  Supported: PDF, Image, Video, SCORM (.zip)<br/>
  ⚠ PPT / DOC must be converted to SCORM ZIP before upload
</p>
      </div>
    </div>
  );
}
function QuizViewer({
  quiz,
  onClose,
}: {
  quiz: any;
  onClose: () => void;
}) {
  return (
    <div className="viewer-overlay" onClick={onClose}>
      <div
        className="viewer-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="viewer-header">
          <h3>Quiz Preview</h3>
          <button className="viewer-close" onClick={onClose}>
            ✕
          </button>
        </div>

          <div className="viewer-body quiz-preview">

          <h4 className="quiz-question">
            {quiz.question}
          </h4>

          <div className="quiz-options">   {/* 🔥 ADD THIS WRAPPER */}
            {(quiz.options || []).map((opt: any, i: number) => (
              <div
                key={i}
                className={`quiz-option ${
                  opt.is_correct ? "correct" : ""
                }`}
              >
                <span className="option-index">
                  {String.fromCharCode(65 + i)}.
                </span>
                <span className="option-text">{opt.text}</span>
              </div>
            ))}
          </div>

          {quiz.type === "short_answer" && (
            <div className="quiz-short-answer">
              <div className="quiz-note">User will type their answer</div>

              <div className="quiz-input-preview">
                <input
                  type="text"
                  placeholder="User answer will appear here..."
                  disabled
                />
              </div>
            </div>
          )}
         {quiz.type === "file_upload" && (
        <div className="quiz-file-upload">
          <div className="quiz-note">User will upload a file</div>

          <div className="quiz-upload-preview">
            <button disabled className="upload-btn-preview">
              Upload File
            </button>
          </div>
        </div>
      )}

        </div>
              </div>
            </div>
          );
        }


function PDFViewer({ url }: { url: string }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isCancelled = false;

    const loadPDF = async () => {
      try {
        const pdfjsLib = await import("pdfjs-dist");

        pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.js";

        const pdf = await pdfjsLib.getDocument({
          url,
          withCredentials: true,
        }).promise;

        const container = containerRef.current!;
        container.innerHTML = ""; // 🔥 clear previous renders

        // 🔥 LOOP ALL PAGES
        for (let i = 1; i <= pdf.numPages; i++) {
          if (isCancelled) return;

          const page = await pdf.getPage(i);

          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d")!;

          const viewport = page.getViewport({ scale: 1.5 });

          canvas.height = viewport.height;
          canvas.width = viewport.width;

          container.appendChild(canvas);

          await page.render({
            canvasContext: ctx,
            viewport,
          } as any).promise;
        }

      } catch (err) {
        console.error("PDF error:", err);
      }
    };

    loadPDF();

    return () => {
      isCancelled = true; // 🔥 prevent duplicate render crash
    };
  }, [url]);

  return (
    <div
      ref={containerRef}
      style={{
        height: "100%",
        overflowY: "auto",   // 🔥 ENABLE SCROLL
        padding: "10px",
      }}
    />
  );
}
/* ================= VIEWER MODAL ================= */
// Same viewer logic from your MaterialPage
function MaterialViewer({
  token,
  material,
  onClose,
}: {
  token: string;
  material: APIMaterial;
  onClose: () => void;
}) {
  const url = getMaterialFileUrl(token);

  return (
    <div className="viewer-overlay" onClick={onClose}>
      <div
        className="viewer-modal"
        onClick={(e) => e.stopPropagation()} // prevent close when clicking inside
      >
        {/* HEADER */}
        <div className="viewer-header">
          <h3>{material.material_name}</h3>

          {/* ❌ CLOSE ICON */}
          <button className="viewer-close" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* CONTENT */}
       <div className="viewer-body">
            <div className="watermark">
              {Array.from({ length: 20 }).map((_, i) => (
                <span key={i}>
                  {localStorage.getItem("user_email") || "Confidential"} • Activity is monitored • Do Not Share
                </span>
              ))}
            </div>
            {material.material_type.startsWith("video") ? (
              <video
                controls
                controlsList="nodownload"
                disablePictureInPicture
                onContextMenu={(e) => e.preventDefault()}
              >
                <source src={url} type={material.material_type} />
              </video>

            ) : material.material_type.startsWith("image") ? (
             <div className="viewer-center">
                <img src={url} alt="preview" />
              </div>
            ) : material.material_type === "application/pdf" ? (
              <PDFViewer url={url} />

            ) : (
              <iframe src={url} />
            )}
      </div>
      </div>
    </div>
  );
}


/* ================= MAIN PAGE ================= */
export default function AddLessonPage({
  chapterId: propChapterId = null,
}: AddLessonPageProps) {
  // ── Form state ──
  const [lessonName,      setLessonName]      = useState("");
  const [localMaterials,  setLocalMaterials]  = useState<LocalMaterial[]>([]);
  const [quizzes,         setQuizzes]         = useState<Quiz[]>([]);
  const [quizSettings, setQuizSettings] = useState({
    title: "",
    is_mandatory: true,
    passing_percent: 50,
    total_marks: 0,
    max_attempts: 3,
    time_limit_seconds: 0,
    shuffle_questions: false,
    shuffle_options: false,
    allow_back_navigation: true,
  });
  // ── Page state ──
  const [lessons,          setLessons]          = useState<Lesson[]>([]);
  const [editingId,        setEditingId]        = useState<number | null>(null);
  const [showForm,         setShowForm]         = useState(false);
  const [openLessonId,     setOpenLessonId]     = useState<number | null>(null);

  // ── Modal / viewer state ──
  const [uploadModalLessonId, setUploadModalLessonId] = useState<number | null>(null);
  const [viewerToken,      setViewerToken]      = useState<string | null>(null);
  const [viewerMaterial,   setViewerMaterial]   = useState<APIMaterial | null>(null);
  const [viewerQuiz, setViewerQuiz] = useState<any>(null);
  const params = useParams();

  const moduleId = params?.moduleId ? Number(params.moduleId) : null;
// console.log("MODULE ID FROM URL:", moduleId);



    const loadQuizData = async (lesson: Lesson) => {
      if (!lesson.quiz_id) return;

      try {
        const quiz = await getQuizByIdApi(lesson.quiz_id);
        const questions = await getQuestionsByQuizApi(lesson.quiz_id);
        

        // map backend → frontend format
        const mappedQuizzes: Quiz[] = questions.map((q: any) => ({
          id: q.question_id,
          type:
            q.question_type === "true_false"
              ? "truefalse"
              : q.question_type,
          question: q.question_text,
          marks: q.marks,
          is_multiple: false, // you can improve later
          options:
            q.options?.map((o: any) => ({
              text: o.option_text,
              is_correct: o.is_correct,
            })) || [],
        }));

        setLessons((prev) =>
          prev.map((l) =>
            l.id === lesson.id
              ? { ...l, quizzes: mappedQuizzes }
              : l
          )
        );

      } catch (err) {
        console.error("Quiz load error:", err);
      }
    };

  /* ─── Fetch API materials for a lesson ─── */
const fetchApiMaterials = async (lessonId: number, cId: number) => {
  try {
    const res: any = await getMaterialsByChapterApi(cId);
    const fetched = res.data || [];

    setLessons((prev) =>
      prev.map((l) =>
        l.id === lessonId 
          ? { ...l, apiMaterials: fetched }
          : l
      )
    );
  } catch (err) {
    console.error("Fetch materials error:", err);
  }
};

const saveTimeout = useRef<any>(null);

const saveOrderToDB = (updatedLessons: Lesson[]) => {
  if (saveTimeout.current) clearTimeout(saveTimeout.current);

  saveTimeout.current = setTimeout(async () => {
    try {
      await Promise.all(
        updatedLessons.map((l, index) => {
          if (l.chapterId) {
            return updateChapterOrderApi(l.chapterId, index + 1);
          }
        })
      );
    } catch (err) {
      console.error("Order update failed", err);
    }
  }, 500);
};

useEffect(() => {
  const lesson = lessons.find(l => l.id === openLessonId);

  if (lesson?.quiz_id) {
    loadQuizData(lesson);
  }
}, [openLessonId]);

  useEffect(() => {
  if (!moduleId) return;

  const fetchChapters = async () => {
    try {
      const res: any = await getChaptersByModuleApi(moduleId);

      const data = res.data || [];

      const mappedLessons: Lesson[] = data.map((ch: any) => ({
        id: ch.chapter_id,
        lessonName: ch.chapter_name,
        chapterId: ch.chapter_id,
        quiz_id: ch.quiz_id,
        quiz_count: ch.quiz_count || 0, 
        localMaterials: [],
        apiMaterials: [],
        quizzes: [],
        
      }));

      setLessons(mappedLessons);

      //  ALSO LOAD MATERIALS
      mappedLessons.forEach((l) => {
        if (l.chapterId) {
          fetchApiMaterials(l.id, l.chapterId);
        }
      });

    } catch (err) {
      console.error("Fetch chapters error:", err);
    }
  };

  fetchChapters();
}, [moduleId]);

  /* ─── Auto-fetch when lessons list grows ─── */
// useEffect(() => {
//   lessons.forEach((l) => {
//     if (l.chapterId) fetchApiMaterials(l.id, l.chapterId);
//   });
// }, [lessons]);

  /* ================= LOCAL MATERIAL HANDLERS ================= */
  const addLocalMaterial = () =>
    setLocalMaterials((prev) => [
      ...prev, { id: Date.now(), name: "", mandatory: true,  downloadable: false,file: null },
    ]);

  const deleteLocalMaterial = (id: number) =>
    setLocalMaterials((prev) => prev.filter((m) => m.id !== id));

  const handleLocalMaterialName = (id: number, name: string) =>
    setLocalMaterials((prev) => prev.map((m) => (m.id === id ? { ...m, name } : m)));

  const handleLocalMandatory = (id: number, checked: boolean) =>
    setLocalMaterials((prev) => prev.map((m) => (m.id === id ? { ...m, mandatory: checked } : m)));
  const handleDownloadable = (id: number, checked: boolean) =>
    setLocalMaterials((prev) =>
      prev.map((m) => (m.id === id ? { ...m, downloadable: checked } : m))
    );

  const handleLocalFileChange = (id: number, file: File) =>
    setLocalMaterials((prev) => prev.map((m) => (m.id === id ? { ...m, file } : m)));

const addQuiz = () =>
  setQuizzes((prev) => [
    ...prev,
    {
      id: Date.now(),
      type: "mcq",
      question: "",
      options: [{ text: "", is_correct: false }],
      is_multiple: false,
      marks: 1,
    },
  ]);

  const deleteQuiz = (id: number) =>
    setQuizzes((prev) => prev.filter((q) => q.id !== id));

  const updateQuiz = (id: number, data: Partial<Quiz>) =>
    setQuizzes((prev) => prev.map((q) => (q.id === id ? { ...q, ...data } : q)));

  /* ================= FORM RESET ================= */
  const resetForm = () => {
    setLessonName("");
    setLocalMaterials([]);
    setQuizzes([]);
    setEditingId(null);
    setShowForm(false);
  };

  /* ================= SAVE LESSON ================= */
const handleSaveLesson = async () => {
  if (!lessonName.trim()) return;

  try {
    let chapterId = propChapterId;

    if (!moduleId) {
      alert("Module ID missing");
      return;
    }

    // 1️⃣ CREATE CHAPTER
    if (!chapterId) {
      const res = await createChapterApi({
        module_id: moduleId,
        chapter_name: lessonName,
      });

      chapterId = res.chapter_id;
    }

    // 2️⃣ UPLOAD MATERIALS
    if (chapterId && localMaterials.length > 0) {
      const formData = new FormData();

      localMaterials.forEach((m) => {
        if (m.file) {
          formData.append("files", m.file);
          formData.append("is_downloadable", String(m.downloadable));
          formData.append("is_mandatory", String(m.mandatory));
        }
      });

      formData.append("chapter_id", String(chapterId));

      await createMaterialApi(formData);
    }
      //  Duplicate option validation
      const hasDuplicateOptions = quizzes.some(q => {
        if (q.type === "mcq" || q.type === "truefalse") {
          const texts = (q.options || []).map(o => o.text.trim());

          return new Set(texts).size !== texts.length;
        }
        return false;
      });

      if (hasDuplicateOptions) {
        toast.error("Options must be unique for each question");
        return;
      }

            const hasEmptyOptions = quizzes.some(q => {
        if (q.type === "mcq" || q.type === "truefalse") {
          return q.options.some(o => !o.text.trim());
        }
        return false;
      });

      if (hasEmptyOptions) {
        toast.error("Option text cannot be empty");
        return;
      }
          // PREPARE QUIZ
    let quizId: number | undefined;

    if (chapterId && quizzes.length > 0) {
      const totalMarks = quizzes.reduce(
        (sum, q) => sum + (q.marks || 1),
        0
      );

      const quizPayload = {
        chapter_id: chapterId,
        title: quizSettings.title || "Assessment",
        is_mandatory: quizSettings.is_mandatory,
        passing_percent: quizSettings.passing_percent,
        max_attempts: quizSettings.max_attempts,
        time_limit_seconds: quizSettings.time_limit_seconds,
        shuffle_questions: quizSettings.shuffle_questions,
        shuffle_options: quizSettings.shuffle_options,
        allow_back_navigation: quizSettings.allow_back_navigation,
        total_marks: totalMarks,

        questions: quizzes.map((q, index) => ({
          question_text: q.question,
          question_type:
            q.type === "truefalse" ? "true_false" : q.type,
          marks: q.marks || 1,
          order_index: index,
          is_multiple: q.is_multiple,

          // ✅ FIXED: only send options when required
          options:
            q.type === "mcq" || q.type === "truefalse"
              ? (q.options || []).map((opt) => ({
                  option_text: opt.text,
                  is_correct: opt.is_correct,
                }))
              : undefined,
        })),
      };

      console.log(
        "📤 FINAL QUIZ PAYLOAD:",
        JSON.stringify(quizPayload, null, 2)
      );

      if (editingId) {
        const existingLesson = lessons.find((l) => l.id === editingId);

        if (existingLesson?.quiz_id) {
          await updateQuizApi(existingLesson.quiz_id, quizPayload);
          quizId = existingLesson.quiz_id;
          console.log("✏️ Quiz updated");
        }
      } else {
        const res = await createQuizApi(quizPayload);
        quizId = res.quiz_id;
        console.log("✅ Quiz created");
      }
    }

    // 4️⃣ SAVE LESSON STATE
    const newLesson: Lesson = {
      id: editingId || Date.now(),
      lessonName,
      chapterId,
      quiz_id: quizId,
      localMaterials: [],
      apiMaterials: [],
      quizzes,
    };

    if (editingId) {
      setLessons((prev) =>
        prev.map((l) => (l.id === editingId ? newLesson : l))
      );
    } else {
      setLessons((prev) => [...prev, newLesson]);
    }

      toast.success("Lesson saved");

      //  REFETCH FROM BACKEND
      const res: any = await getChaptersByModuleApi(moduleId);

      const data = res.data || [];

      const mappedLessons: Lesson[] = data.map((ch: any) => ({
        id: ch.chapter_id,
        lessonName: ch.chapter_name,
        chapterId: ch.chapter_id,
        quiz_id: ch.quiz_id,
        quiz_count: ch.quiz_count || 0,
        localMaterials: [],
        apiMaterials: [],
        quizzes: [],
      }));

      setLessons(mappedLessons);

      // 🔥 ALSO FETCH MATERIALS
      mappedLessons.forEach((l) => {
        if (l.chapterId) {
          fetchApiMaterials(l.id, l.chapterId);
        }
      });

      resetForm();

  } catch (err) {
    console.error("❌ ERROR:", err);
    toast.error("Save failed");
  }
};
  /* ================= API MATERIAL DELETE ================= */
const handleApiMaterialDelete = async (
  lessonId: number,
  cId: number,
  materialId: number
) => {
  if (!confirm("Delete this material?")) return;

  try {
    await deleteMaterialApi(materialId);

    toast.success("Material deleted");

    await fetchApiMaterials(lessonId, cId); // refresh from DB
  } catch (err) {
    console.error(err);
    toast.error("Delete failed");
  }
};

  /* ================= API MATERIAL REPLACE ================= */
  const handleApiMaterialReplace = async (lessonId: number, cId: number, materialId: number, file: File) => {
    const formData = new FormData();
    formData.append("files", file);
    try {
      await updateMaterialApi(materialId, formData);
      await fetchApiMaterials(lessonId, cId);
    } catch (err: any) {
      alert(err.message || "Replace failed");
    }
  };

  /* ================= UI ================= */
  return (
    <div className="cr-page">

      {/* HEADER — unchanged */}
      <div className="cr-page__header cr-page__header--glass">
        <h1 className="cr-page__title cr-page__title--purple">
          <LayoutList /> Create New Lesson
        </h1>
        <button
          onClick={() => {
            setShowForm(true);
            setEditingId(null);
            setLessonName("");
            setLocalMaterials([]);
            setQuizzes([]);
          }}
          className="cr-btn cr-btn--pill"
        >
          <Plus /> Add Lesson
        </button>
      </div>

      {/* FORM — unchanged structure */}
      {showForm && (
        <div className="cr-form-wrap">
          <div className="cr-form-header">
            <h2 className="cr-form-header__title">
              {editingId ? "Edit Lesson" : "Lesson Details"}
            </h2>
            <button onClick={resetForm} className="lesson-cancel-btn">Cancel</button>
          </div>

          <div className="cr-form-grid" style={{ gridTemplateColumns: "1fr" }}>

            {/* LESSON NAME */}
            <div className="cr-field">
              <label className="cr-label">Lesson Name</label>
              <input
                className="cr-input"
                placeholder="Enter lesson name"
                value={lessonName}
                onChange={(e) => setLessonName(e.target.value)}
              />
            </div>

            {/* MATERIALS */}
            <div className="cr-field">
              <label className="cr-label">Chapter Materials</label>
              <div className="lesson-materials">
                {localMaterials.map((m, i) => (
                  <div key={m.id} className="lesson-material-card">
                    <div className="lesson-material-header">
                      <span>Material {i + 1}</span>
                      <Trash2 className="lesson-delete" onClick={() => deleteLocalMaterial(m.id)} />
                    </div>
                    <div className="lesson-material-body">
                      <input
                        placeholder="Material Name"
                        className="cr-input"
                        value={m.name}
                        onChange={(e) => handleLocalMaterialName(m.id, e.target.value)}
                      />
                      <label className="lesson-toggle">
                        <input
                          type="checkbox"
                          checked={m.mandatory}
                          onChange={(e) => handleLocalMandatory(m.id, e.target.checked)}
                        />
                        Mandatory
                      </label>
                      <label className="lesson-toggle">
                        <input
                          type="checkbox"
                          checked={m.downloadable}
                          onChange={(e) => handleDownloadable(m.id, e.target.checked)}
                        />
                        Downloadable
                      </label>
                      <label className="upload-btn">
                        {m.file ? m.file.name : "Upload File"}
                        <input
                          type="file"
                          hidden
                          onChange={(e) => {
                            if (!e.target.files?.[0]) return;

                            const file = e.target.files[0];
                            const ext = file.name.split(".").pop()?.toLowerCase();

                            const invalid = ["ppt", "pptx", "doc", "docx"];

                            if (invalid.includes(ext!)) {
                              alert("⚠ PPT/DOC must be uploaded as SCORM ZIP (.zip)");
                              return;
                            }

                            handleLocalFileChange(m.id, file);
                          }}
                        />
                      </label>
                      <p className="material-warning">
                        ⚠ PPT / DOC must be uploaded as SCORM (.zip)
                      </p>
                    </div>
                  </div>
                ))}
                <button onClick={addLocalMaterial} className="cr-btn cr-btn--primary">
                  <Plus /> Add Material
                </button>
              </div>
            </div>

            {/* QUIZZES */}
{/* QUIZZES */}
            <div className="cr-field">
              <label className="cr-label">Add Quizzes</label>

              <div className="lesson-materials">
              <div className="quiz-settings-card">
  <h3 className="quiz-title">Quiz Settings</h3>

  <div className="quiz-grid">

    <div className="field">
      <label>Quiz Title</label>
      <input
        className="cr-input"
        value={quizSettings.title}
        onChange={(e) =>
          setQuizSettings({ ...quizSettings, title: e.target.value })
        }
      />
    </div>

    <div className="field">
      <label>Passing %</label>
      <input
        type="number"
        className="cr-input"
        value={quizSettings.passing_percent}
        onChange={(e) =>
          setQuizSettings({
            ...quizSettings,
            passing_percent: Number(e.target.value),
          })
        }
      />
    </div>

    <div className="field">
      <label>Max Attempts</label>
      <input
        type="number"
        className="cr-input"
        value={quizSettings.max_attempts}
        onChange={(e) =>
          setQuizSettings({
            ...quizSettings,
            max_attempts: Number(e.target.value),
          })
        }
      />
    </div>

    <div className="field">
      <label>Time Limit (sec)</label>
      <input
        type="number"
        className="cr-input"
        value={quizSettings.time_limit_seconds}
        onChange={(e) =>
          setQuizSettings({
            ...quizSettings,
            time_limit_seconds: Number(e.target.value),
          })
        }
      />
    </div>

  </div>

  <div className="quiz-toggles">
    <label className="quiz-toggle-item"><input type="checkbox" checked={quizSettings.is_mandatory} onChange={(e)=>setQuizSettings({...quizSettings,is_mandatory:e.target.checked})}/> Mandatory</label>
    <label className="quiz-toggle-item"><input type="checkbox" checked={quizSettings.shuffle_questions} onChange={(e)=>setQuizSettings({...quizSettings,shuffle_questions:e.target.checked})}/> Shuffle Questions</label>
    <label className="quiz-toggle-item"><input type="checkbox" checked={quizSettings.shuffle_options} onChange={(e)=>setQuizSettings({...quizSettings,shuffle_options:e.target.checked})}/> Shuffle Options</label>
    <label className="quiz-toggle-item"><input type="checkbox" checked={quizSettings.allow_back_navigation} onChange={(e)=>setQuizSettings({...quizSettings,allow_back_navigation:e.target.checked})}/> Allow Back</label>
  </div>
</div>
                {quizzes.map((q, index) => (
                  <div key={q.id} className="lesson-material-card quiz-builder-card">
                    <div className="lesson-material-header">
                      <span>
                        Quiz {index + 1}
                        <span className="quiz-type-badge">
                          {q.type}
                        </span>
                      </span>

                      <Trash2
                        className="lesson-delete"
                        onClick={() => deleteQuiz(q.id)}
                      />
                    </div>

                    <div className="lesson-material-body">

                      {/* TYPE */}
                      <label className="cr-label">Question Type</label>
                      <select
                        className="cr-input"
                        value={q.type}
                        onChange={(e) =>
                          updateQuiz(q.id, {
                            type: e.target.value as any,
                            options:
                              e.target.value === "mcq"
                                ? [{ text: "", is_correct: false }]
                                : e.target.value === "truefalse"
                                ? [
                                    { text: "True", is_correct: false },
                                    { text: "False", is_correct: false },
                                  ]
                                : [],
                          })
                        }
                      >
                        <option value="mcq">Multiple Choice</option>
                        <option value="truefalse">True / False</option>
                        <option value="short_answer">Short Answer</option>
                        <option value="file_upload">File Upload</option>
                      </select>

                      {/* QUESTION */}
                      <label className="cr-label">Question</label>
                      <input
                        className="cr-input"
                        placeholder="Enter your question"
                        value={q.question}
                        onChange={(e) =>
                          updateQuiz(q.id, { question: e.target.value })
                        }
                      />

                      {/* MARKS */}
                      <label className="cr-label">Marks</label>
                      <input
                        type="number"
                        className="cr-input"
                        value={q.marks}
                        onChange={(e) =>
                          updateQuiz(q.id, { marks: Number(e.target.value) })
                        }
                      />

                      {/* MULTIPLE CORRECT */}
                      {q.type === "mcq" && (
                        <label className="lesson-toggle">
                          <input
                            type="checkbox"
                            checked={q.is_multiple}
                            onChange={(e) =>
                              updateQuiz(q.id, { is_multiple: e.target.checked })
                            }
                          />
                          Allow multiple correct answers
                        </label>
                      )}

                      {/* OPTIONS */}
                      {(q.type === "mcq" || q.type === "truefalse") && (
                        <>
                          <label className="cr-label">Options & Correct Answer</label>

                          {q.options.map((opt, i) => (
                            <div key={i} className="qb-option-row">
                              <input
                                className="cr-input"
                                placeholder={`Option ${i + 1}`}
                                value={opt.text}
                                onChange={(e) => {
                                  const updated = [...q.options];
                                  updated[i].text = e.target.value;
                                  updateQuiz(q.id, { options: updated });
                                }}
                              />

                              <input
                                className="qb-option-correct"
                                type={q.is_multiple ? "checkbox" : "radio"}
                                title="Mark as correct answer"
                                checked={opt.is_correct}
                                onChange={(e) => {
                                  let updated;

                                  if (q.is_multiple) {
                                    updated = [...q.options];
                                    updated[i].is_correct = e.target.checked;
                                  } else {
                                    updated = q.options.map((o, idx) => ({
                                      ...o,
                                      is_correct: idx === i,
                                    }));
                                  }

                                  updateQuiz(q.id, { options: updated });
                                }}
                              />
                            </div>
                          ))}

                          {q.type === "mcq" && (
                            <button
                              className="link-btn"
                              onClick={() =>
                                updateQuiz(q.id, {
                                  options: [
                                    ...q.options,
                                    { text: "", is_correct: false },
                                  ],
                                })
                              }
                            >
                              + Add Option
                            </button>
                          )}
                        </>
                      )}

                      {/* SHORT ANSWER */}
                      {q.type === "short_answer" && (
                        <div className="quiz-meta-note">
                           Manual evaluation required
                        </div>
                      )}

                      {/* FILE */}
                      {q.type === "file_upload" && (
                        <div className="quiz-meta-note">
                           File upload — manual grading
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                <button onClick={addQuiz} className="cr-btn cr-btn--primary">
                  <Plus /> Add Quiz
                </button>
              </div>
            </div>
          </div>

          <div className="lesson-save-wrap">
            <button
              onClick={handleSaveLesson}
              className="lesson-save-btn"
            disabled={
                !lessonName.trim() ||
                quizzes.some(q =>
                  (q.type === "mcq" || q.type === "truefalse") &&
                  q.options.filter(o => o.is_correct).length === 0
                )
              }
            >
              {editingId ? "Update Lesson" : "Save Lesson"}
            </button>
          </div>
        </div>
      )}

  {lessons.length > 0 && (
  <DndContext
    collisionDetection={closestCenter}
 onDragEnd={(event) => {
  const { active, over } = event;
  if (!over || active.id === over.id) return;

  const oldIndex = lessons.findIndex((l) => l.id === active.id);
  const newIndex = lessons.findIndex((l) => l.id === over.id);

  const updated = arrayMove(lessons, oldIndex, newIndex);

  // ⚡ update UI instantly
  setLessons(updated);

  // 🔥 save to DB (non-blocking)
  saveOrderToDB(updated);
}}
  >
    <SortableContext
      items={lessons.map((l) => l.id)}
      strategy={verticalListSortingStrategy}
    >
      <div className="lesson-list">
        {lessons.map((l, index) => (
          <SortableItem key={l.id} id={l.id}>
            {({ attributes, listeners }) => (
            <LessonItem
              l={l}
              index={index}
              dragHandleProps={{ ...attributes, ...listeners }}
              openLessonId={openLessonId}
              setOpenLessonId={setOpenLessonId}
              setViewerQuiz={setViewerQuiz}
              loadQuizData={loadQuizData}
              fetchApiMaterials={fetchApiMaterials}
              setUploadModalLessonId={setUploadModalLessonId}
              setViewerToken={setViewerToken}
              setViewerMaterial={setViewerMaterial}
              handleApiMaterialReplace={handleApiMaterialReplace}
              handleApiMaterialDelete={handleApiMaterialDelete}
              getMaterialFileUrl={getMaterialFileUrl}
              getQuestionsByQuizApi={getQuestionsByQuizApi}
              deleteQuizApi={deleteQuizApi}
              deleteChapterApi={deleteChapterApi}
              setLessons={setLessons}
              setLessonName={setLessonName}
              setLocalMaterials={setLocalMaterials}
              setQuizzes={setQuizzes}
              setEditingId={setEditingId}
              setShowForm={setShowForm}
              toast={toast}
            />
            )}
          </SortableItem>
        ))}
      </div>
    </SortableContext>
  </DndContext>
)}

      {/* Empty state */}
      {lessons.length === 0 && !showForm && (
        <div className="lesson-empty-state">
          <LayoutList size={32} style={{ color: "#d4b4e8", marginBottom: 8 }} />
          <p>No lessons yet. Click <strong>+ Add Lesson</strong> to create one.</p>
        </div>
      )}

      {/* ── Upload Modal ── */}
      {uploadModalLessonId !== null && (() => {
        const lesson = lessons.find((l) => l.id === uploadModalLessonId);
        if (!lesson?.chapterId) return null;
        return (
          <MaterialUploadModal
            chapterId={lesson.chapterId}
            onClose={() => setUploadModalLessonId(null)}
            onDone={() => fetchApiMaterials(lesson.id, lesson.chapterId!)}
          />
        );
      })()}

      {/* ── File Viewer ── */}
      {viewerToken && viewerMaterial && (
        <MaterialViewer
          token={viewerToken}
          material={viewerMaterial}
          onClose={() => { setViewerToken(null); setViewerMaterial(null); }}
        />
      )}

      {viewerQuiz && (
      <QuizViewer
        quiz={viewerQuiz}
        onClose={() => setViewerQuiz(null)}
      />
      )}

    </div>
  );
}