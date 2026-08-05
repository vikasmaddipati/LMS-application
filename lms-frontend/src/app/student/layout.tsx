"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/layout/Header";
import StudentSideNav from "@/components/layout/StudentSideNav";
import LiveClassNotificationListener from "@/components/notifications/LiveClassNotificationListener";
import { useAuth } from "@/context/AuthContext";

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && user) {
      const role = (user.role || user.userRole || "").toUpperCase();
      const isInstructorRole = role === "INSTRUCTOR" || role === "TEACHER" || role === "ADMIN" || role === "SUPER_ADMIN";
      if (isInstructorRole) {
        console.warn(`[Workspace Isolation Guard] Instructor user ${user.id} attempted to access Student route. Redirecting to /instructor...`);
        router.replace("/instructor");
      }
    }
  }, [user, isLoading, router]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 font-sans">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <StudentSideNav />
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </main>
      </div>
      <LiveClassNotificationListener />
    </div>
  );
}
