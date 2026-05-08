"use client";

import { useState } from "react";
import "./profile.css";
import toast from "react-hot-toast";

export default function AdminProfilePage() {
  const [isEditing, setIsEditing] = useState(false);

  const [form, setForm] = useState({
    username: "parkerjamesadmin",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const [errors, setErrors] = useState<any>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    // clear error when typing
    setErrors((prev: any) => ({
      ...prev,
      [name]: "",
    }));
  };

  // VALIDATION FUNCTION
  const validate = () => {
    const newErrors: any = {};

    // EMAIL VALIDATION
    if (!form.email) {
      newErrors.email = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      newErrors.email = "Invalid email format";
    }

    // PHONE VALIDATION (10 digits)
    if (!form.phone) {
      newErrors.phone = "Phone number is required";
    } else if (!/^[0-9]{10}$/.test(form.phone)) {
      newErrors.phone = "Phone must be 10 digits";
    }

    return newErrors;
  };

  const handleSave = () => {
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    console.log("Saved Data:", form);

    toast.success("Profile updated successfully");

    setIsEditing(false);
  };

  return (
    <div className="ap-container">

      {/* HEADER */}
      <div className="ap-header">
        <h2>My Profile</h2>
        <span>Learning Management System</span>
      </div>

      {/* MAIN CARD */}
      <div className="ap-card">

        <h3 className="ap-card-title">Personal Information</h3>

        <div className="ap-form">

          <div className="ap-row">
            <label>User Name</label>
            <span>:</span>
            <input value={form.username} readOnly />
          </div>

          <div className="ap-row">
            <label>First Name</label>
            <span>:</span>
            <input value={form.firstName} readOnly />
          </div>

          <div className="ap-row">
            <label>Last Name</label>
            <span>:</span>
            <input value={form.lastName} readOnly />
          </div>

          <div className="ap-row">
            <label>Email address</label>
            <span>:</span>
            <input value={form.email} readOnly />
          </div>

          <div className="ap-row">
            <label>Phone Number</label>
            <span>:</span>
            <input value={form.phone} readOnly />
          </div>

        </div>

        <div className="ap-actions">
          <button
            className="ap-btn outline"
            onClick={() => setIsEditing(true)}
          >
            Edit Profile
          </button>
        </div>

      </div>

      {/* EDIT POPUP */}
      {isEditing && (
        <div className="ap-modal">
          <div className="ap-modal-content">

            <h3>Edit Profile</h3>

            <div className="ap-form">

              <input
                name="firstName"
                placeholder="First Name"
                value={form.firstName}
                onChange={handleChange}
              />

              <input
                name="lastName"
                placeholder="Last Name"
                value={form.lastName}
                onChange={handleChange}
              />

              <input
                name="email"
                placeholder="Email"
                value={form.email}
                onChange={handleChange}
              />
              {errors.email && (
                <p className="ap-error">{errors.email}</p>
              )}

              <input
                name="phone"
                placeholder="Phone"
                value={form.phone}
                onChange={handleChange}
              />
              {errors.phone && (
                <p className="ap-error">{errors.phone}</p>
              )}

            </div>

            <div className="ap-actions">
              <button
                className="ap-btn outline"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </button>

              <button
                className="ap-btn primary"
                onClick={handleSave}
              >
                Save
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}