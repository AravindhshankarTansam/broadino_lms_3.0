"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  UserPlus,
  BookOpen,
  List,
  Users,
  Bell,
  Menu,
  X,
  Layers,
  ChevronDown,
  ChevronUp,
  CheckCircle2
} from "lucide-react";

import "./BroadinoSidebar.css";



import { useAuth } from "@/context/AuthContext";

export default function BroadinoSidebar() {
  const { user, ADMIN_ROLES } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false); // 🔥 STATE
  const [expanded, setExpanded] = useState<string | null>(null);

  const isAdmin = user?.role && ADMIN_ROLES.includes(user.role);
  const homeHref = isAdmin ? "/AdminDashboard/Admin" : "/dashboard";

  const toggleExpand = (label: string) => {
    setExpanded(expanded === label ? null : label);
  };

  const userRole = user?.role?.toLowerCase() || "";

  let NAV = [];
  if (userRole === "superadmin") {
    NAV = [
      { label: "Home", href: homeHref, icon: Home },
      {
        label: "Hierarchy",
        icon: Layers,
        children: [
          { label: "Organization", href: "/AdminDashboard/Organizations" },
        ],
      },
      { label: "Category", href: "/AdminDashboard/CategoryCreation", icon: List },
      { label: "Courses", href: "/AdminDashboard/Coursecreations", icon: BookOpen },
      { label: "Assign Course", href: "/AdminDashboard/AssignCourse", icon: CheckCircle2 },
      { label: "Alerts", href: "/AdminDashboard/Alerts", icon: Bell },
    ];
  } else if (userRole === "admin") {
    NAV = [
      { label: "Home", href: homeHref, icon: Home },
      { label: "Add User", href: "/AdminDashboard/AddUser", icon: UserPlus },
      { label: "Assign Course", href: "/AdminDashboard/AssignCourse", icon: BookOpen },
    ];
  } else {
    NAV = [
      { label: "Home", href: homeHref, icon: Home },
    ];
  }

  return (
    <>
      {/* 🔥 HAMBURGER BUTTON */}
      <button className="bsb__toggle" onClick={() => setOpen(true)}>
        <Menu size={22} />
      </button>

      {/* 🔥 OVERLAY */}
      {open && <div className="bsb__overlay" onClick={() => setOpen(false)} />}

      {/* SIDEBAR */}
      <aside className={`bsb ${open ? "open" : ""}`}>

        {/* CLOSE BUTTON */}
        <button className="bsb__close" onClick={() => setOpen(false)}>
          <X size={20} />
        </button>

        {/* LOGO */}
        <div className="bsb__logo">
          <img
            src="/images/broadino-img.png"
            alt="Broadino Logo"
            className="bsb__logo-img"
          />
        </div>

        {/* NAV */}
        <nav className="bsb__nav">
          {NAV.map((item) => {
            const { label, href, icon: Icon, children } = item;

            if (children) {
              const isExpanded = expanded === label;
              const hasActiveChild = children.some(child =>
                pathname === child.href || pathname.startsWith(child.href + "/")
              );

              return (
                <div key={label} className="bsb__group">
                  <button
                    onClick={() => toggleExpand(label)}
                    className={`bsb__item bsb__item--dropdown ${isExpanded || hasActiveChild ? "bsb__item--active-light" : ""}`}
                  >
                    <Icon className="bsb__item-icon" size={16} />
                    <span className="flex-1">{label}</span>
                    {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>

                  {isExpanded && (
                    <div className="bsb__subnav">
                      {children.map((child) => {
                        const childActive = pathname === child.href || pathname.startsWith(child.href + "/");
                        return (
                          <Link
                            key={child.label}
                            href={child.href}
                            onClick={() => setOpen(false)}
                            className={`bsb__subitem ${childActive ? "bsb__subitem--active" : ""}`}
                          >
                            {child.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            const active = href ? (pathname === href || pathname.startsWith(href + "/")) : false;

            return (
              <Link
                key={label}
                href={href || "#"}
                onClick={() => setOpen(false)} // 🔥 CLOSE ON CLICK
                className={`bsb__item ${active ? " bsb__item--active" : ""
                  }`}
              >
                {/* <Icon className="bsb__item-icon" size={16} /> */}
                {label}
              </Link>
            );
          })}
        </nav>
      </aside>
    </>
  );
}