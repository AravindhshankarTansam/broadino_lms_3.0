"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  BarChart3,
  ClipboardList,
  PlayCircle,
} from "lucide-react";
import "./Usersidebar.css";

const NAV = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    href: "/UserDashboard/Dashboard",
  },
  {
    label: "Courses",
    icon: BookOpen,
    href: "/UserDashboard/Mycourse",
  },
  {
    label: "Overview",
    icon: BarChart3,
    href: "/UserDashboard/Overview",
  },
  {
    label: "Quiz",
    icon: ClipboardList,
    href: "/UserDashboard/UserQuiz",
  },
  {
    label: "Course Player",
    icon: PlayCircle,
    href: "/UserDashboard/CoursePlayer",
  },
];

export default function UserSidebar() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <aside className="usd-sidebar">
      {/* LOGO */}
      <div className="usd-logo">
        <img src="/images/broadino-img.png" alt="logo" />
      </div>

      {/* NAV */}
      <nav className="usd-nav">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;

          return (
            <div
              key={item.label}
              className={`usd-nav-item ${active ? "active" : ""}`}
              onClick={() => router.push(item.href)}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </div>
          );
        })}
      </nav>
    </aside>
  );
}