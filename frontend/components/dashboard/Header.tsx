"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { ChevronDown, LogOut, User } from "lucide-react";
import "./Header.css";
import { useRouter } from "next/navigation";

export default function Header() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  const router = useRouter();

  return (
    <header className="bhd-header">
      <div className="bhd-right">
        {/* Profile */}
        <div className="bhd-profile" onClick={() => setOpen(!open)}>
          <div className="bhd-avatar">
            {user?.email?.[0]?.toUpperCase() || "U"}
          </div>

          <ChevronDown size={16} />

          {/* Dropdown */}
          {open && (
            <div className="bhd-dropdown">
              <div
                className="bhd-dropdown-item"
                onClick={() => router.push("/AdminDashboard/Profile")}
              >
                <User size={14} /> My Profile
              </div>

              <div
                className="bhd-dropdown-item bhd-dropdown-item--danger"
                onClick={logout}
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