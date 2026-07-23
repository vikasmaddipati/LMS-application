import React from "react";
import { Server, Users, Settings, Activity, FileText } from "lucide-react";
import Link from "next/link";

export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      {/* Super Admin Sidebar */}
      <div className="w-64 bg-indigo-900 text-white flex flex-col">
        <div className="p-6 border-b border-indigo-800">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Server size={24} className="text-indigo-400" />
            LMS Platform
          </h1>
          <p className="text-indigo-400 text-xs mt-1 uppercase tracking-wider font-semibold">Super Admin</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <Link href="/super-admin" className="flex items-center gap-3 px-4 py-3 bg-indigo-800/50 text-white rounded-lg transition-colors font-medium">
            <Users size={18} className="text-indigo-300" />
            Tenants (Institutes)
          </Link>
          <Link href="/super-admin/billing" className="flex items-center gap-3 px-4 py-3 text-indigo-200 hover:bg-indigo-800/50 hover:text-white rounded-lg transition-colors font-medium">
            <FileText size={18} className="text-indigo-300" />
            Billing & ERP
          </Link>
          <Link href="/super-admin/telemetry" className="flex items-center gap-3 px-4 py-3 text-indigo-200 hover:bg-indigo-800/50 hover:text-white rounded-lg transition-colors font-medium">
            <Activity size={18} className="text-indigo-300" />
            System Telemetry
          </Link>
          <Link href="/super-admin/settings" className="flex items-center gap-3 px-4 py-3 text-indigo-200 hover:bg-indigo-800/50 hover:text-white rounded-lg transition-colors font-medium">
            <Settings size={18} className="text-indigo-300" />
            Global Integrations
          </Link>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        {children}
      </div>
    </div>
  );
}
