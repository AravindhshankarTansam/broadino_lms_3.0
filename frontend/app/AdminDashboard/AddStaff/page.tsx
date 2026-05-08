"use client";

import { useState } from "react";
import "./addstaff.css";
import { Pencil, Trash2, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";

type Staff = {
  id: number;
  name: string;
  email: string;
  phone: string;
  course: string;
  image?: string;
};

export default function AddStaffPage() {
  const [staffs, setStaffs] = useState<Staff[]>([]);
  const [open, setOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [isEdit, setIsEdit] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    course: "",
    password: "",
    image: "",
  });

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setPreview(url);

    setForm((prev) => ({
      ...prev,
      image: url,
    }));
  };
  const handleEdit = (staff: Staff) => {
    setOpen(true);
    setIsEdit(true);
    setEditId(staff.id);

    setForm({
      name: staff.name,
      email: staff.email,
      phone: staff.phone,
      course: staff.course,
      password: "", // don't prefill password
      image: staff.image || "",
    });

    setPreview(staff.image || null);
  };

  const handleSubmit = () => {
    if (!form.name || !form.email || !form.phone || !form.password) {
      toast.error("All fields required");
      return;
    }

    if (isEdit && editId !== null) {
      // ✏️ UPDATE
      setStaffs((prev) =>
        prev.map((s) =>
          s.id === editId
            ? {
              ...s,
              name: form.name,
              email: form.email,
              phone: form.phone,
              course: form.course,
              image: form.image,
            }
            : s
        )
      );

      toast.success("Staff updated successfully");
    } else {
      // ➕ ADD
      const newStaff: Staff = {
        id: Date.now(),
        name: form.name,
        email: form.email,
        phone: form.phone,
        course: form.course,
        image: form.image,
      };

      setStaffs((prev) => [...prev, newStaff]);
      toast.success("Staff added successfully");
    }

    // RESET
    setOpen(false);
    setIsEdit(false);
    setEditId(null);

    setForm({
      name: "",
      email: "",
      phone: "",
      course: "",
      password: "",
      image: "",
    });

    setPreview(null);
  };
  const handleDelete = (id: number) => {
    setStaffs((prev) => prev.filter((s) => s.id !== id));
    toast.success("Deleted successfully");
  };

  return (
    <div className="as-container">

      {/* HEADER */}
      <div className="as-header">
        <h2>Staff Management</h2>

        <button
          className="as-add-btn"
          onClick={() => {
            setOpen(true);
            setIsEdit(false);
            setEditId(null);

            setForm({
              name: "",
              email: "",
              phone: "",
              course: "",
              password: "",
              image: "",
            });

            setPreview(null);
          }}
        >
          + Add Staff
        </button>
      </div>

      {/* TABLE */}
      <div className="as-card">
        <table className="as-table">
          <thead>
            <tr>
              <th>S No</th>
              <th>Name</th>
              <th>E-mail</th>
              <th>Mobile number</th>
              <th>Course</th>
              <th>Profile</th>
              <th>Action</th>
            </tr>
          </thead>

          <tbody>
            {staffs.map((s, i) => (
              <tr key={s.id}>
                <td>{i + 1}</td>
                <td>{s.name}</td>
                <td>{s.email}</td>
                <td>{s.phone}</td>
                <td>{s.course}</td>

                <td>
                  {s.image ? (
                    <img src={s.image} className="as-avatar" />
                  ) : (
                    <div className="as-toggle" />
                  )}
                </td>

                <td className="as-actions">
                  <Pencil size={16} onClick={() => handleEdit(s)} />
                  <Trash2 size={16} onClick={() => handleDelete(s.id)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MODAL */}
      {open && (
        <div className="as-modal">
          <div className="as-modal-card">

            <h3>{isEdit ? "Edit Admin" : "Add New Admin"}</h3>

            <div className="as-form-grid">

              <input
                name="name"
                placeholder="Full Name"
                value={form.name}
                onChange={handleChange}
              />

              <input
                name="email"
                placeholder="Email address"
                value={form.email}
                onChange={handleChange}
              />

              <input
                name="phone"
                placeholder="Mobile Number"
                value={form.phone}
                onChange={handleChange}
              />

              <select
                name="course"
                value={form.course}
                onChange={handleChange}
              >
                <option value="">Courses</option>
                <option>STEM Basic</option>
                <option>Robotics</option>
                <option>IoT</option>
              </select>

              {/* PASSWORD */}
              <div className="as-password-wrapper">
                <input
                  name="password"
                  placeholder="Password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={handleChange}
                />

                <span
                  className="as-eye"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </span>
              </div>

              {/* IMAGE UPLOAD */}
              <div className="as-upload">
                <label>Profile Image</label>

                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="as-file-input"
                />

                {preview ? (
                  <img src={preview} className="as-preview" />
                ) : (
                  <div className="as-upload-box">No image selected</div>
                )}
              </div>

            </div>

            {/* ACTION BUTTONS */}
            <div className="as-modal-actions">
              <button className="as-cancel" onClick={() => setOpen(false)}>
                Cancel
              </button>

              <button className="as-submit" onClick={handleSubmit}>
                {isEdit ? "Update" : "Add"}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}