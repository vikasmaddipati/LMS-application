import React from "react";
import Header from "@/components/layout/Header";
import InstructorSideNav from "@/components/layout/InstructorSideNav";
import RoleGuard from "@/components/auth/RoleGuard";

export default function InstructorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={["INSTRUCTOR", "TEACHER", "ADMIN", "SUPER_ADMIN"]}>
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 font-sans">
        <Header />
        <div className="flex flex-1 overflow-hidden">
          <InstructorSideNav />
          <main className="flex-1 overflow-y-auto p-4 md:p-8">
            {children}
          </main>
        </div>
      </div>
    </RoleGuard>
  );
}
