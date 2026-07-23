import React from "react";
import { Server, Users, Settings, Activity, FileText, LogOut, ShieldCheck } from "lucide-react";
import Link from "next/link";

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900 font-sans">
      {/* Super Admin Sidebar */}
      <div className="w-64 bg-indigo-950 text-white flex flex-col justify-between border-r border-indigo-900">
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
            <Link href="/super-admin" className="flex items-center gap-3 px-4 py-3 bg-indigo-900/60 hover:bg-indigo-900 text-white rounded-xl transition-colors font-bold text-xs">
              <Users size={18} className="text-indigo-400" />
              Tenants (Institutes)
            </Link>
            <Link href="/super-admin/billing" className="flex items-center gap-3 px-4 py-3 text-indigo-200 hover:bg-indigo-900/60 hover:text-white rounded-xl transition-colors font-bold text-xs">
              <FileText size={18} className="text-indigo-400" />
              Billing & ERP
            </Link>
            <Link href="/super-admin/telemetry" className="flex items-center gap-3 px-4 py-3 text-indigo-200 hover:bg-indigo-900/60 hover:text-white rounded-xl transition-colors font-bold text-xs">
              <Activity size={18} className="text-indigo-400" />
              System Telemetry
            </Link>
            <Link href="/super-admin/settings" className="flex items-center gap-3 px-4 py-3 text-indigo-200 hover:bg-indigo-900/60 hover:text-white rounded-xl transition-colors font-bold text-xs">
              <Settings size={18} className="text-indigo-400" />
              Global Integrations
            </Link>
          </nav>
        </div>

        {/* Sidebar Footer with Logout Link */}
        <div className="p-4 border-t border-indigo-900 space-y-2">
          <Link href="/super-admin/login" className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-red-950/40 hover:bg-red-900/60 text-red-300 rounded-xl text-xs font-bold transition-all border border-red-800/40">
            <LogOut size={16} /> Lock Console / Logout
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        {children}
      </div>
    </div>
  );
}
