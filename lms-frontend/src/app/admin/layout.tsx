import React from "react";
import Header from "@/components/layout/Header";
import AdminSideNav from "@/components/layout/AdminSideNav";
import RoleGuard from "@/components/auth/RoleGuard";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={["ADMIN", "SUPER_ADMIN"]}>
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 font-sans">
        <Header />
        <div className="flex flex-1 overflow-hidden">
          <AdminSideNav />
          <main className="flex-1 overflow-y-auto p-4 md:p-8">
            {children}
          </main>
        </div>
      </div>
    </RoleGuard>
  );
}
