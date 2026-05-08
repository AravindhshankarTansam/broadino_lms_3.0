"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import {
  LayoutList,
  Plus,
  Pencil,
  Trash2,
  X,
  ChevronDown, 
  ChevronUp
} from "lucide-react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";

import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";

import { CSS } from "@dnd-kit/utilities";

import { useRouter } from "next/navigation";
import "./CourseModules.css";

import {
  getModulesByCourseApi,
  createModuleApi,
  updateModuleApi,
  deleteModuleApi,
} from "@/api/module.api";
import { getChaptersByModuleApi } from "@/api/chapter.api";

/* ================= TYPES ================= */
type Module = {
  module_id: number;
  module_name: string;
  order_index: number;
};

/* ================= COMPONENT ================= */
export default function CourseModulesPage() {
const params = useParams();

const [courseId, setCourseId] = useState<number | null>(null);

useEffect(() => {
  const courseSlugId = params?.courseSlugId as string;

  if (!courseSlugId) return;

  const match = courseSlugId.match(/-(\d+)$/);

  if (match) {
    const parsed = Number(match[1]);

    if (!isNaN(parsed)) {
      // console.log("Setting courseId:", parsed);
      setCourseId(parsed);
    }
  }
}, [params]);
  const [modules, setModules] = useState<Module[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [editId, setEditId] = useState<number | null>(null);
  const [activeModule, setActiveModule] = useState<number | null>(null);
const [chapterName, setChapterName] = useState("");
const router = useRouter();
const [lessonMap, setLessonMap] = useState<Record<number, any[]>>({});
const [openModuleId, setOpenModuleId] = useState<number | null>(null);

const SortableModule = ({ module, children }: any) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: module.module_id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
      {children}
    </div>
  );
};
const sensors = useSensors(
  useSensor(PointerSensor, {
    activationConstraint: {
      distance: 5,
    },
  })
);

const handleDragEnd = async (event: any) => {
  const { active, over } = event;

  if (!over || active.id === over.id) return;

  const oldIndex = modules.findIndex(m => m.module_id === active.id);
  const newIndex = modules.findIndex(m => m.module_id === over.id);

  const newOrder = arrayMove(modules, oldIndex, newIndex);

  // 🔥 Update UI immediately
  setModules(newOrder);

  // 🔥 Update DB order_index
  try {
    await Promise.all(
      newOrder.map((mod, index) =>
        updateModuleApi(mod.module_id, {
          order_index: index + 1,
        })
      )
    );
  } catch (err) {
    console.error("Reorder failed", err);
  }
};


  /* ================= FETCH ================= */
const fetchModules = async () => {
  try {
    if (!courseId) return;

    const res = await getModulesByCourseApi(courseId);

    // console.log("FULL RESPONSE:", res);

    setModules(res.data || res);
  } catch (err) {
    console.error("FETCH ERROR:", err);
  }
};
const fetchLessons = async (moduleId: number) => {
  try {
    const res: any = await getChaptersByModuleApi(moduleId);
    const data = res.data || res;

    setLessonMap((prev) => ({
      ...prev,
      [moduleId]: data,
    }));
  } catch (err) {
    console.error("Lesson fetch error:", err);
  }
};

useEffect(() => {
  if (!courseId || isNaN(courseId)) return;
  // console.log("Fetching modules for:", courseId);
  fetchModules();
}, [courseId]);

  /* ================= SAVE ================= */
  const handleSave = async () => {
    if (!name.trim()) return;
    if (!courseId) return;

    try {
      if (editId) {
        await updateModuleApi(editId, { module_name: name });
      } else {
        await createModuleApi({
          course_id: courseId,
          module_name: name,
          order_index: modules.length + 1,
        });
      }

      setName("");
      setEditId(null);
      setShowForm(false);
      fetchModules();
    } catch (err) {
      console.error("Save failed:", err);
    }
  };

  /* ================= DELETE ================= */
  const handleDelete = async (id: number) => {
    try {
      await deleteModuleApi(id);
      fetchModules();
    } catch (err) {
      console.error("Delete failed:", err);
    }
  };

  /* ================= UI ================= */
  return (
    <div className="cr-page">
      {/* HEADER */}
      <div className="cr-page__header cr-page__header--glass">
        <h1 className="cr-page__title cr-page__title--purple">
          <LayoutList className="w-6 h-6" />
          Course Modules
        </h1>

        <button
          onClick={() => setShowForm(true)}
          className="cr-btn cr-btn--primary cr-btn--pill"
        >
          <Plus className="w-4 h-4" /> Add Module
        </button>
      </div>
      {/* FORM */}
      {showForm && (
        <div className="cr-form-wrap">
          <div className="cr-form-header">
            <h2 className="cr-form-header__title">
              {editId ? "Edit Module" : "Add Module"}
            </h2>
            <button onClick={() => setShowForm(false)}>
              <X />
            </button>
          </div>

          <div className="cr-form-grid">
            <div className="cr-field">
              <label className="cr-label">Module Name</label>
              <input
                className="cr-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>

            <div className="cr-form-actions">
              <button
                onClick={handleSave}
                className="cr-btn cr-btn--primary"
              >
                {editId ? "Update" : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* LIST */}
     <div className="cr-list">
  {modules.length === 0 ? (
    <div className="text-center text-zinc-500 py-10">
      No modules found
    </div>
  ) : (

    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={modules.map(m => m.module_id)}
        strategy={verticalListSortingStrategy}
      >
        {modules.map((m) => (
          <SortableModule key={m.module_id} module={m}>

            {/* 🔥 KEEP YOUR EXISTING CARD */}
            <div className="cr-course-card">

              {/* 🔥 TOP ROW */}
              <div className="module-row">

                <div
                  className="cr-course-card__body"
                  onClick={async () => {
                    if (openModuleId === m.module_id) {
                      setOpenModuleId(null);
                    } else {
                      setOpenModuleId(m.module_id);

                      if (!lessonMap[m.module_id]) {
                        await fetchLessons(m.module_id);
                      }
                    }
                  }}
                  style={{ cursor: "pointer" }}
                >
                  <div className="module-header-left">
                    <h3 className="cr-course-card__title">
                      {m.order_index}. {m.module_name}
                    </h3>

                    <span className="dropdown-icon">
                      {openModuleId === m.module_id ? (
                        <ChevronUp size={18} />
                      ) : (
                        <ChevronDown size={18} />
                      )}
                    </span>
                  </div>
                </div>

                <div className="cr-course-card__actions">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(
                        `/AdminDashboard/courses/${params.courseSlugId}/modules/${m.module_id}/addlesson`
                      );
                    }}
                    className="cm-btn cm-btn--chapter cm-btn--sm"
                  >
                    <Plus /> Add Lesson
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditId(m.module_id);
                      setName(m.module_name);
                      setShowForm(true);
                    }}
                    className="cr-btn cr-btn--outline cr-btn--sm"
                  >
                    <Pencil />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(m.module_id);
                    }}
                    className="cr-btn cr-btn--ghost-red cr-btn--sm"
                  >
                    <Trash2 />
                  </button>
                </div>

              </div>

              {/* DROPDOWN */}
              {openModuleId === m.module_id && (
                <div className="lesson-dropdown">
                  {lessonMap[m.module_id]?.length > 0 ? (
                    lessonMap[m.module_id].map((lesson: any, index: number) => (
                      <div key={lesson.chapter_id} className="lesson-dropdown-item">
                        Lesson {index + 1}: {lesson.chapter_name}
                      </div>
                    ))
                  ) : (
                    <div className="lesson-dropdown-item">
                      No lessons added
                    </div>
                  )}
                </div>
              )}

            </div>

          </SortableModule>
        ))}
      </SortableContext>
    </DndContext>

  )}
</div>
    </div>
  );
}