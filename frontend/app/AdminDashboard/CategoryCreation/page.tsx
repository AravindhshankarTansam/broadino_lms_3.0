"use client";

import React, { useState, useEffect } from "react";
import { Search, Plus, Pencil, Trash2, X, Check, AlertTriangle } from "lucide-react";
import { getCategoriesApi, createCategoryApi, updateCategoryApi, deleteCategoryApi } from "@/api/category.api";
import "./Categorycreation.css";

/* ─── Types ──────────────────────────────────────────────── */
interface Category {
  id: number;
  name: string;
}

type ToastType = "success" | "error" | "warning";

interface ToastState {
  open: boolean;
  message: string;
  type: ToastType;
}

/* ─── Add / Edit modal — Figma screen 11 ────────────────── */
function CategoryModal({
  initial,
  onSave,
  onClose,
}: {
  initial: string;
  onSave: (v: string) => void;
  onClose: () => void;
}) {
  const [value, setValue] = useState(initial);
  const isEdit = Boolean(initial);

  return (
    <div className="bcat-overlay" onClick={onClose}>
      <div className="bcat-modal" onClick={(e) => e.stopPropagation()}>
        {/* Title */}
        <h2 className="bcat-modal__title">
          {isEdit ? "Edit Category" : "Add Category"}
        </h2>

        {/* Input — plain rounded, matches Figma */}
        <input
          autoFocus
          className="bcat-modal__input"
          placeholder="Category Name"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && value.trim() && onSave(value.trim())}
        />

        {/* Buttons */}
        <div className="bcat-modal__actions">
          <button onClick={onClose} className="bcat-btn bcat-btn--cancel">
            Cancel
          </button>
          <button
            disabled={!value.trim()}
            onClick={() => onSave(value.trim())}
            className="bcat-btn bcat-btn--save"
          >
            {isEdit ? "Update" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Delete confirm modal ───────────────────────────────── */
function DeleteModal({
  name,
  onConfirm,
  onCancel,
}: {
  name: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="bcat-overlay" onClick={onCancel}>
      <div className="bcat-modal" onClick={(e) => e.stopPropagation()}>
        <div className="bcat-modal__warn-icon">
          <AlertTriangle size={26} />
        </div>
        <h2 className="bcat-modal__title">Delete Category</h2>
        <p className="bcat-modal__warn-body">
          Are you sure you want to delete <b>"{name}"</b>?<br />
          This action cannot be undone.
        </p>
        <div className="bcat-modal__actions">
          <button onClick={onCancel}  className="bcat-btn bcat-btn--cancel">Cancel</button>
          <button onClick={onConfirm} className="bcat-btn bcat-btn--delete">Delete</button>
        </div>
      </div>
    </div>
  );
}

/* ─── MAIN PAGE ──────────────────────────────────────────── */
export default function CategoryCreationPage() {
  const [categories,    setCategories]    = useState<Category[]>([]);
  const [search,        setSearch]        = useState("");
  const [loading,       setLoading]       = useState(true);
  const [modalOpen,     setModalOpen]     = useState(false);
  const [editTarget,    setEditTarget]    = useState<Category | null>(null);
  const [deleteTarget,  setDeleteTarget]  = useState<Category | null>(null);
  const [saving,        setSaving]        = useState(false);
  const [toast,         setToast]         = useState<ToastState>({ open: false, message: "", type: "success" });

  /* ── Toast helper ─────────────────────────────────── */
  const showToast = (message: string, type: ToastType = "success") => {
    setToast({ open: true, message, type });
    setTimeout(() => setToast((t) => ({ ...t, open: false })), 3000);
  };

  /* ── Fetch ────────────────────────────────────────── */
  const fetchCategories = async () => {
    try {
      const res: any = await getCategoriesApi();
      setCategories(
        res.map((c: any) => ({ id: c.category_id, name: c.category_name }))
      );
    } catch (err: any) {
      showToast(err.message || "Failed to fetch", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  /* ── Filter ───────────────────────────────────────── */
  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  /* ── Save (create or update) ──────────────────────── */
  const handleSave = async (name: string) => {
    setSaving(true);
    try {
      if (editTarget) {
        await updateCategoryApi(editTarget.id, name);
        showToast("Category updated");
      } else {
        await createCategoryApi(name);
        showToast("Category added");
      }
      await fetchCategories();
      setModalOpen(false);
      setEditTarget(null);
    } catch (err: any) {
      showToast(err.message || "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  /* ── Delete ───────────────────────────────────────── */
  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCategoryApi(deleteTarget.id);
      showToast("Category deleted", "error");
      await fetchCategories();
    } catch (err: any) {
      showToast(err.message || "Delete failed", "error");
    }
    setDeleteTarget(null);
  };

  /* ── Open add modal ───────────────────────────────── */
  const openAdd = () => { setEditTarget(null); setModalOpen(true); };

  /* ── Open edit modal ──────────────────────────────── */
  const openEdit = (cat: Category) => { setEditTarget(cat); setModalOpen(true); };

  /* ── Render ───────────────────────────────────────── */
  return (
    <div className="bcat-page">

      {/* ── Row 1: page title + add button ── */}
      <div className="bcat-header">
        <h1 className="bcat-header__title">Course Categories</h1>
        <button className="bcat-btn bcat-btn--add" onClick={openAdd}>
          <Plus size={15} />
          Add Category
        </button>
      </div>

      {/* ── Row 2: search bar (centred, Figma style) ── */}
      <div className="bcat-search-row">
        <div className="bcat-search">
          <Search className="bcat-search__icon" size={16} />
          <input
            className="bcat-search__input"
            placeholder="Search Categories"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="bcat-search__clear" onClick={() => setSearch("")}>
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      {/* ── Row 3: table ── */}
      <div className="bcat-table-wrap">
        {loading ? (
          <div className="bcat-loading">Loading…</div>
        ) : (
          <table className="bcat-table">
            {/* Purple header row — exact Figma */}
            <thead>
              <tr className="bcat-table__head-row">
                <th className="bcat-table__th bcat-table__th--sno">S No</th>
                <th className="bcat-table__th">Category Name</th>
                <th className="bcat-table__th bcat-table__th--action">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={3} className="bcat-table__empty">
                    No categories found.
                  </td>
                </tr>
              ) : (
                filtered.map((cat, i) => (
                  <tr key={cat.id} className="bcat-table__row">
                    <td className="bcat-table__td bcat-table__td--sno">{i + 1}</td>
                    <td className="bcat-table__td">{cat.name}</td>
                    <td className="bcat-table__td bcat-table__td--action">
                      <button
                        className="bcat-action-btn bcat-action-btn--edit"
                        onClick={() => openEdit(cat)}
                        title="Edit"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        className="bcat-action-btn bcat-action-btn--del"
                        onClick={() => setDeleteTarget(cat)}
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {/* ── Modals ── */}
      {modalOpen && (
        <CategoryModal
          initial={editTarget?.name ?? ""}
          onSave={handleSave}
          onClose={() => { setModalOpen(false); setEditTarget(null); }}
        />
      )}
      {deleteTarget && (
        <DeleteModal
          name={deleteTarget.name}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {/* ── Toast ── */}
      {toast.open && (
        <div className={`bcat-toast bcat-toast--${toast.type}`}>
          {toast.type === "success" && <Check size={14} />}
          {toast.type === "error"   && <Trash2 size={14} />}
          {toast.type === "warning" && <AlertTriangle size={14} />}
          {toast.message}
        </div>
      )}
    </div>
  );
}