"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth, getRolePrefix } from "@/context/AuthContext";

export default function GlobalResourcesRedirectPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    const prefix = getRolePrefix(user?.role);
    if (prefix === "instructor") {
      router.replace("/instructor/resources");
    } else {
      router.replace("/student");
    }
  }, [router, user, isLoading]);

  return (
    <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center font-sans">
      <div className="text-center space-y-3">
        <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        <p className="text-xs font-bold text-gray-400">Loading Academic Resources...</p>
      </div>
    </div>
  );
}
