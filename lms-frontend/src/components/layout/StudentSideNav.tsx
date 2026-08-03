"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import {
  BookOpen,
  LayoutDashboard,
  Calendar,
  MessageSquare,
  Award,
  CreditCard,
  Settings,
  LogOut,
  ChevronRight,
  ChevronLeft,
  Trophy,
  ShoppingCart,
} from "lucide-react";

const navItems = [
  { href: "/student", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/student/marketplace", icon: ShoppingCart, label: "Marketplace" },
  { href: "/student/my-learning", icon: BookOpen, label: "My Courses" },
  { href: "/student/calendar", icon: Calendar, label: "Calendar" },
  { href: "/student/chat", icon: MessageSquare, label: "Messages" },
  { href: "/student/achievements", icon: Trophy, label: "Achievements" },
  { href: "/student/certificates", icon: Award, label: "Certificates" },
  { href: "/student/billing", icon: CreditCard, label: "Billing" },
  { href: "/student/settings", icon: Settings, label: "Settings" },
];

export default function StudentSideNav() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { logout } = useAuth();
  
  return (
    <nav
      className={`bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 flex flex-col h-full ${
        collapsed ? "w-16" : "w-64"
      }`}
      aria-label="Student Navigation"
    >
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        {!collapsed && <span className="font-bold text-lg text-indigo-600 dark:text-indigo-400">Student Portal</span>}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1.5 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 cursor-pointer"
          aria-label={collapsed ? "Expand" : "Collapse"}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1 px-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href === "/student/settings" && pathname === "/student/profile");
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group ${
                    isActive
                      ? "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-bold"
                      : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-indigo-600 dark:hover:text-white font-medium"
                  }`}
                  title={collapsed ? item.label : ""}
                >
                  <item.icon size={20} className={`shrink-0 ${isActive ? "text-indigo-600 dark:text-indigo-400" : "group-hover:text-indigo-600 dark:group-hover:text-white"}`} />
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
          className="flex items-center gap-3 px-3 py-2.5 w-full text-left text-gray-700 dark:text-gray-200 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400 rounded-lg transition-colors group"
          title={collapsed ? "Sign out" : ""}
        >
          <LogOut size={20} className="shrink-0 group-hover:text-red-600 dark:group-hover:text-red-400" />
          {!collapsed && <span className="font-medium text-sm">Sign out</span>}
        </button>
      </div>
    </nav>
  );
}
