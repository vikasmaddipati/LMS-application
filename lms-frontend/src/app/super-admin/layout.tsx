"use client";

import React from "react";
import { Server, Users, Settings, Activity, FileText, LogOut, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import RoleGuard from "@/components/auth/RoleGuard";

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();
  const isLoginPage = pathname === "/super-admin/login";

  const handleLogout = () => {
    try {
      logout("/super-admin/login");
    } catch {
      sessionStorage.removeItem("lms_access_token");
      sessionStorage.removeItem("lms_token");
      sessionStorage.removeItem("lms_refresh_token");
      sessionStorage.removeItem("lms_user");
      router.push("/super-admin/login");
    }
  };

  if (isLoginPage) {
    return <div className="min-h-screen bg-slate-950">{children}</div>;
  }

  return (
    <RoleGuard allowedRoles={["SUPER_ADMIN"]}>
      <div className="flex h-screen bg-gray-50 dark:bg-gray-900 font-sans">
        {/* Super Admin Sidebar */}
        <div className="w-64 bg-indigo-950 text-white flex flex-col justify-between border-r border-indigo-900 shrink-0">
          <div>
            <div className="p-6 border-b border-indigo-900">
              <h1 className="text-xl font-extrabold flex items-center gap-2">
                <Server size={24} className="text-indigo-400" />
                LMS Platform
              </h1>
              <p className="text-indigo-400 text-xs mt-1 uppercase tracking-wider font-bold flex items-center gap-1">
                <ShieldCheck size={14} /> Super Admin Console
              </p>
            </div>
            
            <nav className="p-4 space-y-2">
              <Link
                href="/super-admin"
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-xs ${
                  pathname === "/super-admin" || pathname === "/super-admin/"
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-indigo-200 hover:bg-indigo-900/60 hover:text-white"
                }`}
              >
                <Users size={18} className={pathname === "/super-admin" || pathname === "/super-admin/" ? "text-white" : "text-indigo-400"} />
                Tenants (Institutes)
              </Link>
              <Link
                href="/super-admin/billing"
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-xs ${
                  pathname === "/super-admin/billing" || pathname.startsWith("/super-admin/billing/")
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-indigo-200 hover:bg-indigo-900/60 hover:text-white"
                }`}
              >
                <FileText size={18} className={pathname === "/super-admin/billing" || pathname.startsWith("/super-admin/billing/") ? "text-white" : "text-indigo-400"} />
                Billing & ERP
              </Link>
              <Link
                href="/super-admin/telemetry"
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-xs ${
                  pathname === "/super-admin/telemetry" || pathname.startsWith("/super-admin/telemetry/")
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-indigo-200 hover:bg-indigo-900/60 hover:text-white"
                }`}
              >
                <Activity size={18} className={pathname === "/super-admin/telemetry" || pathname.startsWith("/super-admin/telemetry/") ? "text-white" : "text-indigo-400"} />
                System Telemetry
              </Link>
              <Link
                href="/super-admin/settings"
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-bold text-xs ${
                  pathname === "/super-admin/settings" || pathname.startsWith("/super-admin/settings/")
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-indigo-200 hover:bg-indigo-900/60 hover:text-white"
                }`}
              >
                <Settings size={18} className={pathname === "/super-admin/settings" || pathname.startsWith("/super-admin/settings/") ? "text-white" : "text-indigo-400"} />
                Global Integrations
              </Link>
            </nav>
          </div>

          {/* Sidebar Footer with Logout Button */}
          <div className="p-4 border-t border-indigo-900 space-y-2">
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-950/40 hover:bg-red-900/60 text-red-300 rounded-xl text-xs font-bold transition-all border border-red-800/40 cursor-pointer"
            >
              <LogOut size={16} /> Lock Console / Logout
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </RoleGuard>
  );
}

