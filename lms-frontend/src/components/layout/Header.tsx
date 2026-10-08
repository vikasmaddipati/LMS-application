"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { useThemeContext } from "@/context/ThemeContext";
import { useAuth, getRolePrefix } from "@/context/AuthContext";
import GlobalSearchBar from "./GlobalSearchBar";
import UserProfileDropdown from "@/components/ui/UserProfileDropdown";

export default function Header() {
  const { theme, toggleTheme } = useThemeContext();
  const [mounted, setMounted] = useState(false);
  const { user } = useAuth();
  const pathname = usePathname();

  useEffect(() => setMounted(true), []);

  const displayRole = (user?.role || user?.userRole || "STUDENT").toUpperCase();
  const isAdmin = pathname.startsWith("/admin") || pathname.startsWith("/super-admin") || displayRole === "ADMIN" || displayRole === "SUPER_ADMIN";
  const isInstructor = !isAdmin && (pathname.startsWith("/instructor") || displayRole === "INSTRUCTOR" || displayRole === "TEACHER");

  const homeHref = isAdmin ? "/admin" : isInstructor ? "/instructor" : "/student";
  const defaultLabel = isAdmin ? "Admin Console" : isInstructor ? "Instructor Hub" : "Student Portal";
  const headerTitle = mounted && user ? `${user.firstName || (isAdmin ? 'Admin' : isInstructor ? 'Instructor' : 'Student')}'s ${defaultLabel}` : "Enterprise LMS";

  const rolePrefix = getRolePrefix(user?.role);

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 px-4 shadow-sm sm:px-6 transition-colors duration-200">
      <Link href={homeHref} className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
        {headerTitle}
      </Link>

      {/* Global Interactive Search & Theme Switcher */}
      <div className="flex flex-1 items-center gap-4 md:ml-auto md:w-auto md:justify-end">
        <GlobalSearchBar />

        <button
          onClick={toggleTheme}
          className="rounded-full p-2.5 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 transition-all cursor-pointer border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/80 shadow-xs"
          aria-label="Toggle Theme"
          title={`Switch to ${mounted && theme === "dark" ? "Light" : "Dark"} Mode`}
        >
          {mounted && (theme === "dark" ? (
            <Sun size={20} className="text-amber-400 animate-pulse" />
          ) : (
            <Moon size={20} className="text-indigo-600" />
          ))}
        </button>

        {/* Dynamic User Profile Dropdown */}
        <UserProfileDropdown size="sm" />
      </div>
    </header>
  );
}

