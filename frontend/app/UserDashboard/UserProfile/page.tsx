"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import "./userprofile.css";
import toast from "react-hot-toast";

export default function UserProfilePage() {
  const { user } = useAuth();
  const [isEditing, setIsEditing] = useState(false);

  const [form, setForm] = useState({
    username: "James",
    email: "james@gmail.com",
    phone: "9876543210",
    school: "ABC School",
    grade: "8th",
    gender: "Male",
  });

  const handleChange = (e: any) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    toast.success("Profile updated");
    setIsEditing(false);
  };

  return (
    <div className="up-container">

      {/* HEADER TEXT */}
   <div className="up-header">
  <div>
    <h1 className="up-welcome">
      Welcome back, <span>{(user as any)?.name || (user as any)?.username || (user as any)?.registerNo || (user as any)?.email || ""}</span>
    </h1>

    <p className="up-subtitle">
      Experiential Learning of STEM covering basic Electronics, Code, etc.
    </p>
  </div>

</div>
  <div className="up-center">

<h2 className="up-title">My Profile</h2>
      {/* CARD */}
      <div className="up-card">

        <div className="up-row">
          <label>User Name</label>
          <span>:</span>
          <input value={form.username} readOnly />
        </div>

        <div className="up-row">
          <label>Email Address</label>
          <span>:</span>
          <input value={form.email} readOnly />
        </div>

        <div className="up-row">
          <label>Phone Number</label>
          <span>:</span>
          <input value={form.phone} readOnly />
        </div>

        <div className="up-row">
          <label>School</label>
          <span>:</span>
          <input value={form.school} readOnly />
        </div>

        <div className="up-row">
          <label>Current Grade</label>
          <span>:</span>
          <input value={form.grade} readOnly />
        </div>

        <div className="up-row">
          <label>Gender</label>
          <span>:</span>
          <input value={form.gender} readOnly />
        </div>

        {/* BUTTONS */}
        <div className="up-actions">
          <button
            className="up-btn outline"
            onClick={() => setIsEditing(true)}
          >
            Edit Profile
          </button>

          <button className="up-btn primary">
            Save
          </button>
        </div>
      </div>

      {/* EDIT MODAL */}
      {isEditing && (
        <div className="up-modal">
          <div className="up-modal-card">

            <h3>Edit Profile</h3>

            <div className="up-form">

              <input
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Email"
              />

              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Phone"
              />

              <input
                name="school"
                value={form.school}
                onChange={handleChange}
                placeholder="School"
              />

              <input
                name="grade"
                value={form.grade}
                onChange={handleChange}
                placeholder="Grade"
              />

              <input
                name="gender"
                value={form.gender}
                onChange={handleChange}
                placeholder="Gender"
              />

            </div>

            <div className="up-actions">
              <button
                className="up-btn outline"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </button>

              <button
                className="up-btn primary"
                onClick={handleSave}
              >
                Save
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
    </div>
  );
}