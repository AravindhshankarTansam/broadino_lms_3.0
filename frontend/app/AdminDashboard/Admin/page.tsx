"use client";

import React, { useState, useEffect } from "react";
import {
  Users,
  Building2,
  BookOpen,
  ShieldCheck,
  TrendingUp,
  Plus,
  Settings,
  Bell,
  Search,
  UserPlus,
  Calendar,
  ArrowUpRight,
  CheckCircle2,
  RefreshCw,
  ClipboardList,
} from "lucide-react";
import "./AdminDashboard.css";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";

const AVATAR_COLORS = [
  "#94117a", "#4f46e5", "#0891b2", "#059669", "#d97706", "#dc2626"
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  if (!mounted) return null;

  const greeting = () => {
    const h = currentTime.getHours();
    if (h < 12) return "Good Morning";
    if (h < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const dateStr = currentTime.toLocaleDateString("en-IN", {
    weekday: "long", year: "numeric", month: "long", day: "numeric"
  });

  const stats = [
    {
      label: "Total Students",
      value: "1,284",
      change: "+12%",
      icon: <Users size={22} />,
      color: "#94117a",
      bg: "#fdf2f8",
    },
    {
      label: "Total Staff",
      value: "156",
      change: "+5%",
      icon: <ShieldCheck size={22} />,
      color: "#059669",
      bg: "#ecfdf5",
    },
    {
      label: "Active Courses",
      value: "84",
      change: "+8%",
      icon: <BookOpen size={22} />,
      color: "#4f46e5",
      bg: "#eef2ff",
    },
  ];

  const quickActions = [
    { label: "Add New User",       icon: <UserPlus size={20} />,    path: "/AddUser" },
    { label: "Staff Details",      icon: <Users size={20} />,       path: "/AddStaff" },
    { label: "Course Management",  icon: <BookOpen size={20} />,    path: "/Coursecreations" },
    { label: "Organizations",      icon: <Building2 size={20} />,   path: "/Organizations" },
  ];

  const recentActivity = [
    { id: 1, name: "Principal John",  action: "Assigned Math 101 to Grade 10", time: "2 hrs ago",  status: "success", color: "#94117a" },
    { id: 2, name: "Admin Sarah",     action: "Added New Institution: Green Valley", time: "5 hrs ago",  status: "info",    color: "#4f46e5" },
    { id: 3, name: "System",          action: "Backup completed successfully", time: "Yesterday",  status: "success", color: "#059669" },
    { id: 4, name: "Instructor Mike", action: "Updated course material: Physics", time: "Yesterday",  status: "info",    color: "#d97706" },
  ];

  return (
    <div className="admin-dashboard">

      {/* ── HERO BANNER ── */}
      <div className="adm-hero">
        <div className="adm-hero__blob" />
        <div className="adm-hero__content">
          <div className="adm-hero__eyebrow">
            <span />
            Admin Dashboard
          </div>
          <h1 className="adm-hero__title">
            {greeting()}, <em>{user?.name || "Admin"}</em>!
          </h1>
          <p className="adm-hero__subtitle">
            Here's an overview of your educational ecosystem today.
          </p>
        </div>

        <div className="adm-hero__actions">
          <div className="adm-hero__date">
            <Calendar size={13} /> {dateStr}
          </div>
          <button className="adm-hero__search">
            <Search size={14} />
            Search anything...
          </button>
          <div style={{ position: "relative", display: "inline-flex" }}>
            <button className="adm-hero__search" style={{ justifyContent: "center" }}>
              <Bell size={14} />
              Notifications
            </button>
            <span style={{
              position: "absolute",
              top: "-6px",
              right: "-6px",
              background: "#2b63a3ff",
              color: "white",
              fontSize: "10px",
              fontWeight: 700,
              width: "18px",
              height: "18px",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              lineHeight: 1,
            }}>0</span>
          </div>
        </div>
      </div>

      {/* ── SCOPE BANNER (Org / Institution) ── */}
      {(user?.organization || user?.institution) && (
        <div className="adm-scope">
          <span className="adm-scope__label">You are managing:</span>
          {user.organization && (
            <span className="adm-scope__badge adm-scope__badge--org">
              <Building2 size={13} />
              {user.organization.name}
            </span>
          )}
          {user.institution && (
            <span className="adm-scope__badge adm-scope__badge--inst">
              <ShieldCheck size={13} />
              {user.institution.name}
            </span>
          )}
        </div>
      )}

      {/* ── STATS ── */}
      <div className="adm-stats">
        {stats.map((s, i) => (
          <div key={i} className="adm-stat" style={{ "--stat-bg": s.bg } as React.CSSProperties}>
            <div className="adm-stat__icon" style={{ background: s.bg, color: s.color }}>
              {s.icon}
            </div>
            <div className="adm-stat__value">{s.value}</div>
            <div className="adm-stat__label">{s.label}</div>
            <span className="adm-stat__change adm-stat__change--up">
              <TrendingUp size={11} /> {s.change} this month
            </span>
          </div>
        ))}
      </div>

      {/* ── MAIN GRID ── */}
      <div className="adm-grid">

        {/* Quick Actions */}
        <div className="adm-card">
          <div className="adm-card__head">
            <span className="adm-card__title">
              <span className="adm-card__title-dot" />
              Quick Actions
            </span>
            <ArrowUpRight size={16} color="#94117a" />
          </div>
          <div className="adm-card__body">
            <div className="adm-actions-grid">
              {quickActions.map((a, i) => (
                <Link href={a.path} key={i} className="adm-action">
                  <div className="adm-action__icon">{a.icon}</div>
                  <span className="adm-action__label">{a.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="adm-card">
          <div className="adm-card__head">
            <span className="adm-card__title">
              <span className="adm-card__title-dot" style={{ background: "#4f46e5" }} />
              Recent Activity
            </span>
            <RefreshCw size={14} color="#94a3b8" style={{ cursor: "pointer" }} />
          </div>
          <div className="adm-card__body">
            <div className="adm-activity">
              {recentActivity.map((a) => (
                <div key={a.id} className="adm-activity-item">
                  <div
                    className="adm-activity-item__avatar"
                    style={{ background: a.color }}
                  >
                    {a.name[0]}
                  </div>
                  <div className="adm-activity-item__body">
                    <div className="adm-activity-item__text">
                      <strong>{a.name}</strong> {a.action}
                    </div>
                    <div className="adm-activity-item__meta">{a.time}</div>
                  </div>
                  <span className={`adm-activity-item__badge badge--${a.status}`}>
                    {a.status === "success" ? "Done" : "Updated"}
                  </span>
                </div>
              ))}
            </div>
            <button className="adm-load-more">Load more activity</button>
          </div>
        </div>

      </div>
    </div>
  );
}
