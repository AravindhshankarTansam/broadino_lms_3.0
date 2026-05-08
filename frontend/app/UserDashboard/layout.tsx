"use client";

import StemBackground from "@/components/backgrounds/page";
import UserSidebar from "@/components/dashboard/Usersidebar";
import UserHeader from "@/components/dashboard/UserHeader";

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="admin-layout">

      {/* BACKGROUND */}
      <StemBackground />

      <div className="admin-layout__content">

        {/* SIDEBAR */}
        <UserSidebar />

        {/* MAIN */}
        <div className="admin-layout__main">

          {/* HEADER */}
          <UserHeader />

          {/* CONTENT */}
          <div style={{ padding: "16px 24px" }}>
            {children}
          </div>

        </div>
      </div>
    </div>
  );
}