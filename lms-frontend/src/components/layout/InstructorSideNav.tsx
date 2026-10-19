"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

import {
  LayoutDashboard,
  Video,
  Users,
  CheckSquare,
  BarChart,
  Settings,
  LogOut,
  ChevronRight,
  ChevronLeft,
  BookOpen,
  Calendar,
  MessageSquare,
  Bell,
  FileText,
  BrainCircuit,
  GraduationCap,
  FolderOpen,
  UserCheck
} from "lucide-react";

const navItems = [
  { href: "/instructor", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/instructor/courses", icon: BookOpen, label: "Courses" },
  { href: "/instructor/students", icon: Users, label: "Students" },
  { href: "/instructor/assignments", icon: CheckSquare, label: "Assignments" },
  { href: "/instructor/attendance", icon: CheckSquare, label: "Attendance" },
  { href: "/instructor/examinations", icon: FileText, label: "Examinations" },
  { href: "/instructor/gradebook", icon: GraduationCap, label: "Gradebook" },
  { href: "/instructor/coaching", icon: UserCheck, label: "1-on-1 Coaching" },
  { href: "/instructor/live", icon: Video, label: "Live Classes" },
  { href: "/instructor/webinars", icon: Video, label: "Webinars" },
  { href: "/instructor/calendar", icon: Calendar, label: "Calendar" },
  { href: "/instructor/messages", icon: MessageSquare, label: "Messages" },
  { href: "/instructor/reports", icon: BarChart, label: "Reports" },
  { href: "/instructor/resources", icon: FolderOpen, label: "Resources" },
  { href: "/instructor/ai-assistant", icon: BrainCircuit, label: "AI Assistant" },
  { href: "/instructor/settings", icon: Settings, label: "Settings" },
];

export default function InstructorSideNav() {
  const [collapsed, setCollapsed] = useState(false);
  const { logout } = useAuth();
  const pathname = usePathname();
  
  return (
    <nav
      className={`bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 transition-all duration-300 flex flex-col h-full ${
        collapsed ? "w-16" : "w-64"
      }`}
      aria-label="Instructor Navigation"
    >
      <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between sticky top-0 bg-white dark:bg-gray-900 z-10">
        {!collapsed && <span className="font-bold text-lg text-primary-600 dark:text-primary-400">Instructor Hub</span>}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-4 scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-gray-700">
        <ul className="space-y-1 px-2">
          {navItems.map((item) => {
            const isDashboard = item.href === "/instructor";
            const isActive = isDashboard
              ? (pathname === "/instructor" || pathname === "/instructor/")
              : (pathname === item.href || pathname.startsWith(`${item.href}/`));

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 group ${
                    isActive 
                      ? "bg-primary-600 text-white dark:bg-primary-600 dark:text-white font-semibold shadow-sm" 
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-white font-medium"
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
          <LogOut size={20} className="shrink-0 text-gray-500 group-hover:text-red-600 dark:group-hover:text-red-400" />
          {!collapsed && <span className="font-medium text-sm">Sign out</span>}
        </button>
      </div>

    </nav>
  );
}
