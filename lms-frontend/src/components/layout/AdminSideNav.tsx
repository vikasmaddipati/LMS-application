"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

import {
  LayoutDashboard,
  Users,
  UserCheck,
  BookOpen,
  PieChart,
  Settings,
  LogOut,
  ChevronRight,
  ChevronLeft,
  User,
  Building2,
  Activity,
} from "lucide-react";

const navItems = [
  { href: "/admin", icon: LayoutDashboard, label: "Institute Dashboard" },
  { href: "/admin/tenants", icon: Building2, label: "Institutions & Tenants" },
  { href: "/admin/teachers", icon: UserCheck, label: "Manage Teachers" },
  { href: "/admin/students", icon: Users, label: "Manage Students" },
  { href: "/admin/courses", icon: BookOpen, label: "Courses" },
  { href: "/admin/reports", icon: PieChart, label: "Reports" },
  { href: "/admin/health", icon: Activity, label: "System Health & Audit" },
  { href: "/admin/settings", icon: Settings, label: "Institute Settings" },
  { href: "/admin/profile", icon: User, label: "My Profile" },
];

export default function AdminSideNav() {
  const [collapsed, setCollapsed] = useState(false);
  const { logout } = useAuth();
  const pathname = usePathname();
  
  return (
    <nav
      className={`bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 flex flex-col h-full ${
        collapsed ? "w-16" : "w-64"
      }`}
      aria-label="Admin Navigation"
    >
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        {!collapsed && <span className="font-bold text-lg text-primary-600 dark:text-primary-400">Admin Portal</span>}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1 px-2">
          {navItems.map((item) => {
            const isDashboard = item.href === "/admin";
            const isActive = isDashboard
              ? (pathname === "/admin" || pathname === "/admin/")
              : (pathname === item.href || pathname.startsWith(`${item.href}/`));

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                    isActive
                      ? "bg-primary-600 text-white dark:bg-primary-600 dark:text-white font-semibold shadow-sm"
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-700/60 dark:hover:text-white font-medium"
                  }`}
                  title={collapsed ? item.label : ""}
                >
                  <item.icon
                    size={20}
                    className={`shrink-0 transition-colors ${
                      isActive
                        ? "text-white"
                        : "text-gray-500 group-hover:text-primary-600 dark:text-gray-400 dark:group-hover:text-white"
                    }`}
                  />
                  {!collapsed && <span className="text-sm">{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <button 
          onClick={() => logout()}
          className="flex items-center gap-3 px-3 py-2.5 w-full text-left text-gray-700 dark:text-gray-200 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400 rounded-lg transition-colors group cursor-pointer" 
          title={collapsed ? "Sign out" : ""}
        >
          <LogOut size={20} className="shrink-0 group-hover:text-red-600 dark:group-hover:text-red-400" />
          {!collapsed && <span className="font-medium text-sm">Sign out</span>}
        </button>
      </div>

    </nav>
  );
}
