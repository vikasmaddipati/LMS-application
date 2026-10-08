import React from "react";
import Header from "@/components/layout/Header";
import StudentSideNav from "@/components/layout/StudentSideNav";
import LiveClassNotificationListener from "@/components/notifications/LiveClassNotificationListener";
import RoleGuard from "@/components/auth/RoleGuard";

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RoleGuard allowedRoles={["STUDENT", "ADMIN", "SUPER_ADMIN"]}>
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
    </RoleGuard>
  );
}
