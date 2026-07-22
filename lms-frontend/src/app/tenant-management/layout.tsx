// src/app/tenant-management/layout.tsx
import React from "react";
import Header from "@/components/layout/Header";
import SideNav from "@/components/layout/SideNav";
import Footer from "@/components/layout/Footer";

export default function TenantManagementLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-gray-50 dark:bg-gray-900 font-sans">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <SideNav />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          {children}
        </main>
      </div>
      <Footer />
    </div>
  );
}
