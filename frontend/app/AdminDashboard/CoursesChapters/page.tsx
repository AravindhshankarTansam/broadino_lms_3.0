"use client";

import { LayoutList, Plus, Pencil, Trash2, X } from "lucide-react";
import "./CoursesChapters.css";
import { useState } from "react";

type Chapter = {
  id: number;
  name: string;
};

export default function CoursesChaptersPage() {
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [editId, setEditId] = useState<number | null>(null);

  /* ================= ADD / UPDATE ================= */
  const handleSave = () => {
    if (!name.trim()) return;

    if (editId) {
      // UPDATE
      setChapters((prev) =>
        prev.map((c) =>
          c.id === editId ? { ...c, name } : c
        )
      );
    } else {
      // CREATE
      setChapters((prev) => [
        ...prev,
        { id: Date.now(), name },
      ]);
    }

    setName("");
    setEditId(null);
    setShowForm(false);
  };

  /* ================= DELETE ================= */
  const handleDelete = (id: number) => {
    setChapters((prev) => prev.filter((c) => c.id !== id));
  };

  /* ================= EDIT ================= */
  const handleEdit = (chapter: Chapter) => {
    setEditId(chapter.id);
    setName(chapter.name);
    setShowForm(true);
  };

  return (
    <div className="cr-page">
      {/* HEADER */}
      <div className="cr-page__header cr-page__header--glass">
        <h1 className="cr-page__title cr-page__title--purple">
          <LayoutList className="w-6 h-6" />
          Course Chapters
        </h1>

        <button
          onClick={() => {
            setShowForm(true);
            setEditId(null);
            setName("");
          }}
          className="cr-btn cr-btn--primary cr-btn--pill"
        >
          <Plus className="w-4 h-4" /> Add Chapter
        </button>
      </div>

      {/* FORM */}
      {showForm && (
        <div className="cr-form-wrap">
          <div className="cr-form-header">
            <h2 className="cr-form-header__title">
              {editId ? "Edit Chapter" : "Add Chapter"}
            </h2>

            <button onClick={() => setShowForm(false)}>
              <X />
            </button>
          </div>

          <div className="cr-form-grid">
            <div className="cr-field">
              <label className="cr-label">Chapter Name</label>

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
        {chapters.length === 0 ? (
          <div className="text-center text-zinc-500 py-10">
            No chapters added
          </div>
        ) : (
          chapters.map((c, i) => (
            <div key={c.id} className="cr-course-card">
              <div className="cr-course-card__body">
                <h3 className="cr-course-card__title">
                  {i + 1}. {c.name}
                </h3>
              </div>

              <div className="cr-course-card__actions">
                <button
                  onClick={() => handleEdit(c)}
                  className="cr-btn cr-btn--outline cr-btn--sm"
                >
                  <Pencil className="w-3.5 h-3.5" /> Edit
                </button>

                <button
                  onClick={() => handleDelete(c.id)}
                  className="cr-btn cr-btn--ghost-red cr-btn--sm"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}