"use client";
// src/components/layout/SideNav.tsx
import React, { useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  Home,
  Briefcase,
  Users,
  CreditCard,
  FileText,
  Settings,
  LogOut,
  ChevronRight,
  ChevronLeft,
  Building,
} from "lucide-react";

const navItems = [
  { href: "/tenant-management", icon: Home, label: "Dashboard" },
  { href: "/tenant-management/organizations", icon: Building, label: "Organizations" },
  { href: "/tenant-management/users", icon: Users, label: "Users" },
  { href: "/tenant-management/billing", icon: CreditCard, label: "Billing" },
  { href: "/tenant-management/reports", icon: FileText, label: "Reports" },
  { href: "/tenant-management/settings", icon: Settings, label: "Settings" },
];

export default function SideNav() {
  const [collapsed, setCollapsed] = useState(false);
  const { logout } = useAuth();
  return (
    <nav
      className={`bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 ${
        collapsed ? "w-16" : "w-64"
      }`}
      aria-label="Main navigation"
    >
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="p-2 m-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
        aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
      >
        {collapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
      </button>
      <ul className="mt-4 space-y-1">
        {navItems.map((item) => (
          <li key={item.href}>
            <Link
              href={item.href}
              className="flex items-center gap-3 px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
            >
              <item.icon size={20} />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          </li>
        ))}
        <li className="mt-8">
          <button
            onClick={() => logout()}
            className="flex items-center gap-3 px-4 py-2 w-full text-left text-gray-700 dark:text-gray-200 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 rounded cursor-pointer"
          >
            <LogOut size={20} />
            {!collapsed && <span>Sign out</span>}
          </button>
        </li>
      </ul>
    </nav>
  );
}
