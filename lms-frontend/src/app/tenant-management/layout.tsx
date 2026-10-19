// src/app/tenant-management/layout.tsx
import React from "react";
import Header from "@/components/layout/Header";
import SideNav from "@/components/layout/SideNav";
import RoleGuard from "@/components/auth/RoleGuard";

export default function TenantManagementLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={["ADMIN", "SUPER_ADMIN"]}>
      <div className="flex min-h-screen flex-col bg-gray-50 dark:bg-gray-900 font-sans">
        <Header />
        <div className="flex flex-1 overflow-hidden">
          <SideNav />
          <main className="flex-1 overflow-y-auto p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </RoleGuard>
  );
}
