

"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  BookOpen,
  Plus,
  Pencil,
  Trash2,
  X,
  Upload,
  Image as ImageIcon,
  Video,
  AlertTriangle,
  LayoutList,
  Tag,
  DollarSign,
  FileText,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import "./Coursecreation.css";

import { 
  getCoursesApi, 
  createCourseApi, 
  updateCourseApi, 
  deleteCourseApi ,
  getCourseVideoTokenApi,
} from "@/api/course.api";
import { getImageUrl } from "@/utils/image";
import { getCategoriesApi } from "@/api/category.api";
import { useRouter } from "next/navigation";

/* ─── Types ─────────────────────────────────────────────── */
type Category = {
  category_id: number;
  category_name: string;
};

type Course = {
  course_id: number;
  course_name: string;
  slug?: string;
  category?: { category_id: number; name: string };
  description: string;
  pricing_type: "free" | "paid";
  price_amount: number | string;
  status: string;
  course_image_url?: string;
  course_video_available?: boolean;
  is_active: boolean;
};

type Toast = {
  open: boolean;
  message: string;
  type: "success" | "error" | "warning";
};

/* ─── Delete Dialog ─────────────────────────────────────── */
function DeleteDialog({
  name,
  onConfirm,
  onCancel,
}: {
  name: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="cr-overlay">
      <div className="cr-dialog cr-dialog--sm animate-in fade-in zoom-in duration-200">
        <div className="cr-dialog__icon cr-dialog__icon--warn">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h3 className="cr-dialog__title">Delete Course</h3>
        <p className="cr-dialog__body">
          Delete <span className="font-semibold">"{name}"</span>? This action cannot be undone.
        </p>
        <div className="cr-dialog__actions cr-dialog__actions--center">
          <button onClick={onCancel} className="cr-btn cr-btn--ghost">Cancel</button>
          <button onClick={onConfirm} className="cr-btn cr-btn--danger">Delete</button>
        </div>
      </div>
    </div>
  );
}

/* ─── Course Form ───────────────────────────────────────── */
function CourseForm({
  initial,
  categories,
  onSave,
  onCancel,
  saving,
  videoUrl,
  onPlayVideo,
}: {
  initial: any;
  categories: Category[];
  onSave: (formData: FormData) => Promise<void>;
  onCancel: () => void;
  saving: boolean;
   videoUrl?: string;
  onPlayVideo?: () => void;
}) {
  const [form, setForm] = useState({
    course_name: initial.course_name || "",
    category_id: initial.category?.category_id || 0,
    description: initial.description || "",
    pricing_type: initial.pricing_type || "free",
    price_amount: initial.price_amount || "",
    is_active: initial.is_active ?? true, 
  });

  const coverRef = useRef<HTMLInputElement>(null);
  const promoRef = useRef<HTMLInputElement>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [promoFile, setPromoFile] = useState<File | null>(null);




  const handleSave = async () => {
    const fd = new FormData();
    fd.append("course_name", form.course_name.trim());
    fd.append("category_id", String(form.category_id));
    fd.append("description", form.description || "");
    fd.append("pricing_type", form.pricing_type);
    
  // VALIDATION FIRST
if (form.pricing_type === "paid") {
  if (!form.price_amount) {
    alert("Price required for paid course");
    return;
  }
  fd.append("price_amount", String(form.price_amount));
}
    fd.append("is_active", String(form.is_active));

    if (coverFile) fd.append("course_image", coverFile);
    if (promoFile) fd.append("course_video", promoFile);

    await onSave(fd);
  };

  return (
    <div className="cr-form-wrap animate-in fade-in slide-in-from-top-2 duration-300">
      <div className="cr-form-header">
        <h2 className="cr-form-header__title">
          {initial.course_name ? "Edit Course" : "Add New Course"}
        </h2>
        <button onClick={onCancel} className="cr-icon-btn">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="cr-form-grid">
        {/* Left Side */}
        <div className="cr-form-left">
          <div className="cr-field">
            <label className="cr-label">Course Name <span className="cr-required">*</span></label>
            <input
              className="cr-input"
              value={form.course_name}
              onChange={(e) => setForm({ ...form, course_name: e.target.value })}
              placeholder="e.g. React Fundamentals"
            />
          </div>

          <div className="cr-field">
            <label className="cr-label">Category <span className="cr-required">*</span></label>
            <select
              className="cr-input cr-select"
              value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: Number(e.target.value) })}
            >
              <option value={0}>Select Category</option>
              {categories.map((cat) => (
                <option key={cat.category_id} value={cat.category_id}>
                  {cat.category_name}
                </option>
              ))}
            </select>
          </div>

          <div className="cr-field">
            <label className="cr-label">Description</label>
            <textarea
              className="cr-input cr-textarea"
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Full course description..."
            />
          </div>
          <div className="cr-field">
  <label className="cr-label">Course Status</label>

  <div className="cr-pricing-row">
    <label className={`cr-radio ${form.is_active ? "cr-radio--active" : ""}`}>
      <input
        type="radio"
        checked={form.is_active === true}
        onChange={() => setForm({ ...form, is_active: true })}
      />
      Active
    </label>

    <label className={`cr-radio ${!form.is_active ? "cr-radio--active" : ""}`}>
      <input
        type="radio"
        checked={form.is_active === false}
        onChange={() => setForm({ ...form, is_active: false })}
      />
      Inactive
    </label>
  </div>
</div>

         <div className="cr-field">
  <label className="cr-label">Pricing</label>

  <div className="cr-pricing-row">
    <label className={`cr-radio ${form.pricing_type === "free" ? "cr-radio--active" : ""}`}>
      <input
        type="radio"
        checked={form.pricing_type === "free"}
        onChange={() =>
          setForm({ ...form, pricing_type: "free", price_amount: "" })
        }
      />
      Free
    </label>

    <label className={`cr-radio ${form.pricing_type === "paid" ? "cr-radio--active" : ""}`}>
      <input
        type="radio"
        checked={form.pricing_type === "paid"}
        onChange={() =>
          setForm({ ...form, pricing_type: "paid" })
        }
      />
      Paid
    </label>
  </div>

  {/* 🔥 SHOW ONLY WHEN PAID */}
  {form.pricing_type === "paid" && (
    <div className="cr-price-input-wrap">
      <span className="cr-price-symbol">₹</span>
      <input
        type="number"
        className="cr-input cr-input--price"
        value={form.price_amount}
        onChange={(e) =>
          setForm({ ...form, price_amount: e.target.value })
        }
        placeholder="Enter price"
      />
    </div>
  )}
</div>

          <div className="cr-form-actions">
            <button onClick={onCancel} className="cr-btn cr-btn--ghost">Cancel</button>
            <button
              onClick={handleSave}
              disabled={saving || !form.course_name.trim() || form.category_id === 0}
              className="cr-btn cr-btn--primary"
            >
              {saving ? "Saving…" : initial.course_name ? "Update Course" : "Create Course"}
            </button>
          </div>
        </div>

        {/* Right Side - Uploads */}
        <div className="cr-form-right">
          <div className="cr-upload" onClick={() => coverRef.current?.click()}>
            <div className="cr-upload__icon"><ImageIcon className="w-6 h-6" /></div>
            <p className="cr-upload__title">Cover Image</p>
            {coverFile ? (
              <div className="cr-upload__chip">
                <span>{coverFile.name}</span>
                <button onClick={(e) => { e.stopPropagation(); setCoverFile(null); }} className="cr-upload__chip-del">
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <p className="cr-upload__hint">Click to upload PNG / JPG</p>
            )}
            <input 
              ref={coverRef} 
              type="file" 
              hidden 
              accept="image/*" 
              onChange={(e) => e.target.files?.[0] && setCoverFile(e.target.files[0])} 
            />
          </div>

            <div
  className="cr-upload cr-upload--video"
 onClick={() => {
 if (initial.course_video_available && !videoUrl && !promoFile) {
  onPlayVideo && onPlayVideo();
  return; // 🔥 STOP execution
} else if (!promoFile) {
    promoRef.current?.click();
  }
}}
>

  {/* 🔹 ADD MODE */}
  {!videoUrl && !promoFile && (
    <>
      <div className="cr-upload__icon cr-upload__icon--video">
        <Video className="w-6 h-6" />
      </div>
      <p className="cr-upload__title">Promo Video</p>
      <p className="cr-upload__hint">
        {initial.course_video_available ? "Click to Play Video" : "Click to upload video"}
      </p>
    </>
  )}

  {/* 🔹 FILE SELECTED */}
  {promoFile && (
    <div className="cr-upload__chip">
      <span>{promoFile.name}</span>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setPromoFile(null);
        }}
        className="cr-upload__chip-del"
      >
        <X className="w-3 h-3" />
      </button>
    </div>
  )}

  {/* 🔹 EXISTING VIDEO */}
  {videoUrl && !promoFile && (
    <div>
      <video key={videoUrl} controls width="100%">
        <source src={videoUrl} type="video/mp4" />
      </video>

      <button
        type="button"
        className="cr-btn cr-btn--outline mt-2"
        onClick={(e) => {
          e.stopPropagation();
          promoRef.current?.click();
        }}
      >
        Replace Video
      </button>
    </div>
  )}

  {/* 🔹 INPUT */}
  <input
    ref={promoRef}
    type="file"
    hidden
    accept="video/*"
    onChange={(e) => {
      if (e.target.files?.[0]) {
        setPromoFile(e.target.files[0]);
      }
    }}
  />
</div>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Component ────────────────────────────────────── */
export default function CourseCreationPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Course | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null);
  const [saving, setSaving] = useState(false);
  const router = useRouter();
   const [videoMap, setVideoMap] = useState<Record<number, string>>({});

  const [toast, setToast] = useState<Toast>({ open: false, message: "", type: "success" });

  const showToast = (message: string, type: Toast["type"] = "success") => {
    setToast({ open: true, message, type });
    setTimeout(() => setToast((t) => ({ ...t, open: false })), 3000);
  };

  // Fetch Courses and Categories
  const fetchData = async () => {
    try {
      const [coursesRes, categoriesRes] = await Promise.all([
        getCoursesApi(),
        getCategoriesApi(),
      ]);

      setCourses(coursesRes?.data || coursesRes || []);
      setCategories(categoriesRes?.data || categoriesRes || []);
    } catch (err) {
      console.error("Failed to fetch data:", err);
      showToast("Failed to load courses or categories", "error");
    } finally {
      setLoading(false);
    }
  };
const handlePlayVideo = async (courseId: number) => {
  try {
    const res = await getCourseVideoTokenApi(courseId);

    const token = res.token;

    const url = `${process.env.NEXT_PUBLIC_API_URL}/courses/file/${token}`;

    setVideoMap((prev) => ({
      ...prev,
      [courseId]: url,
    }));
  } catch (err) {
    console.error("Video error:", err);
  }
};
useEffect(() => {
  if (editTarget?.course_id && editTarget.course_video_available) {
    handlePlayVideo(editTarget.course_id);
  }
}, [editTarget]);

  useEffect(() => {
    fetchData();
  }, []);

  const handleAdd = () => {
    setEditTarget(null);
    setShowForm(true);
  };

  const handleEdit = (course: Course) => {
    setEditTarget(course);
    setShowForm(true);
  };

  const handleSave = async (formData: FormData) => {
    setSaving(true);
    try {
      if (editTarget) {
        await updateCourseApi(editTarget.course_id, formData);
        showToast("Course updated successfully");
      } else {
        await createCourseApi(formData);
        showToast("Course created successfully");
      }
      setShowForm(false);
      setEditTarget(null);
      fetchData();
    } catch (err: any) {
      showToast(err.message || "Save failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCourseApi(deleteTarget.course_id);
      showToast("Course deleted successfully", "error");
      setDeleteTarget(null);
      fetchData();
    } catch (err) {
      showToast("Delete failed", "error");
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-zinc-500">Loading courses and categories...</div>;
  }

  
  return (
    <div className="cr-page">
      <div className="cr-page__header">
        <div>
          <h1 className="cr-page__title">
            <BookOpen className="w-6 h-6 text-indigo-600" />
            Course Management
          </h1>
          <p className="cr-page__subtitle">Create, edit and manage your course catalogue.</p>
        </div>
        {!showForm && (
          <button onClick={handleAdd} className="cr-btn cr-btn--primary">
            <Plus className="w-4 h-4" /> Add Course
          </button>
        )}
      </div>

          {showForm && (
              <div className="cr-overlay-form">
                  <CourseForm
                      initial={editTarget || {}}
                      categories={categories}
                      onSave={handleSave}
                      onCancel={() => { setShowForm(false); setEditTarget(null); }}
                      saving={saving}
                      videoUrl={editTarget ? videoMap[editTarget.course_id] : ""}
                      onPlayVideo={() => editTarget && handlePlayVideo(editTarget.course_id)}
                  />
              </div>
          )}

      {!showForm && (
        <div className="cr-list">
          {courses.length === 0 ? (
            <div className="cr-empty">
              <BookOpen className="w-12 h-12 text-zinc-300 mx-auto mb-3" />
              <p className="cr-empty__title">No courses yet</p>
              <button onClick={handleAdd} className="cr-btn cr-btn--primary mt-4">
                <Plus className="w-4 h-4" /> Add your first course
              </button>
            </div>
          ) : (
            courses.map((course) => (
                
              <div key={course.course_id} className="cr-course-card">
                <div className="cr-course-card__thumb">
           {course.course_image_url ? (
  <img
    src={getImageUrl(course.course_image_url)}
    alt="course"
  />
) : (
  <div className="cr-course-card__thumb-placeholder">
    <BookOpen className="w-8 h-8 text-zinc-400" />
  </div>
)}

                </div>
                  {/* {videoMap[course.course_id] && (
  <div className="mt-6 flex justify-center">
   <video key={videoMap[course.course_id]} controls width="600">
      <source src={videoMap[course.course_id]} type="video/mp4" />
    </video>
  </div>
)} */}

                <div className="cr-course-card__body">
                 <div className="cr-course-card__meta">
  <span className="cr-badge cr-badge--cat">
    {course.category?.name || "Uncategorized"}
  </span>

  {/* 🔥 ACTIVE / INACTIVE */}
  <span
    className={`cr-badge ${
      course.is_active ? "cr-badge--active" : "cr-badge--inactive"
    }`}
  >
    {course.is_active ? "Active" : "Inactive"}
  </span>

  {/* 🔥 PRICING */}
  {/* <span
    className={`cr-badge ${
      course.pricing_type === "free"
        ? "cr-badge--free"
        : "cr-badge--paid"
    }`}
  >
    {course.pricing_type === "free"
      ? "Free"
      : `₹${course.price_amount}`}
  </span> */}
</div>
                  <h3 className="cr-course-card__title">{course.course_name}</h3>
                  {course.description && <p className="cr-course-card__overview">{course.description}</p>}
                </div>

              <div className="cr-actions-box">
  <button
    className="cr-action-btn edit"
    onClick={() => handleEdit(course)}
  >
    <Pencil size={14} /> Edit
  </button>

  <button
    className="cr-action-btn modules"
    onClick={() =>
        router.push(
                                    `/AdminDashboard/courses/${course.slug || course.course_name.toLowerCase().replace(/\s+/g, "-")}-${course.course_id}/modules`
                                  )                            
        }
  >
    <LayoutList size={14} /> Add Modules
  </button>

  <button
    className="cr-action-btn delete"
    onClick={() => setDeleteTarget(course)}
  >
    <Trash2 size={14} />
  </button>
</div>
              </div>
            ))
          )}
        </div>
      )}

      {deleteTarget && (
        <DeleteDialog
          name={deleteTarget.course_name}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {toast.open && (
        <div className={`cr-toast cr-toast--${toast.type}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}