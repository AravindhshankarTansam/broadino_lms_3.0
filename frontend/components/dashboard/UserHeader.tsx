"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { ChevronDown, LogOut, User } from "lucide-react";
import { useRouter } from "next/navigation";
import "./UserHeader.css";

export default function UserHeader() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const router = useRouter();

  return (
    <header className="uhd-header">
      <div className="uhd-right">
        <div
          className="uhd-profile"
          onClick={() => setOpen(!open)}
        >
          <div className="uhd-avatar">
            {(user?.name?.[0] || user?.username?.[0] || user?.email?.[0] || user?.registerNo?.[0] || "U").toUpperCase()}
          </div>
          <span className="uhd-user-name" style={{ marginLeft: "8px", fontSize: "14px", fontWeight: 500 }}>
            {user?.name || user?.username || user?.registerNo || user?.email || "User"}
          </span>

          <ChevronDown size={16} />

          {open && (
            <div className="uhd-dropdown">
              <div
                className="uhd-item"
                onClick={(e) => {
                  e.stopPropagation();
                  router.push("/UserDashboard/UserProfile");
                }}
              >
                <User size={14} /> My Profile
              </div>

              <div
                className="uhd-item danger"
                onClick={(e) => {
                  e.stopPropagation();
                  logout();
                }}
              >
                <LogOut size={14} /> Logout
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}