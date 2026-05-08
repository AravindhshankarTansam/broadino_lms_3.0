"use client";

import React, { useEffect } from "react";
import Sidebar from "@/components/dashboard/Sidebar";
import Header from "@/components/dashboard/Header";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, checkAuth } = useAuth() as any; // add checkAuth
  const router = useRouter();

  // 🔐 Initial + continuous auth check
  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login"); // ✅ replace instead of push
    }
  }, [user, loading, router]);

  // 🔥 IMPORTANT: re-check when tab becomes active
  useEffect(() => {
    const handleFocus = async () => {
      await checkAuth(); // 🔥 revalidate session
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-12 h-12 bg-indigo-500 rounded-full"></div>
          <p className="text-sm text-zinc-500 font-medium">
            Checking session...
          </p>
        </div>
      </div>
    );
  }

  if (loading) {
  return (
    <div className="min-h-screen flex items-center justify-center">
      Loading...
    </div>
  );
}

// 🔥 CRITICAL: block layout until user exists
if (!user) {
  return null;
}

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content */}
      <div className="flex-1 flex flex-col ml-64">
        <Header />

        <main className="p-8">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}