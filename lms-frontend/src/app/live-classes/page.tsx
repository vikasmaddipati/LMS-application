"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function GlobalLiveClassesRedirectPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    const role = (user?.role || user?.userRole || "").toUpperCase();
    if (role === "INSTRUCTOR" || role === "TEACHER" || role === "ADMIN" || role === "SUPER_ADMIN") {
      router.replace("/instructor/live");
    } else {
      router.replace("/student/live-classes");
    }
  }, [user, isLoading, router]);

  return (
    <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center font-sans">
      <div className="text-center space-y-3">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs font-bold text-gray-400">Loading Live Virtual Classroom...</p>
      </div>
    </div>
  );
}
