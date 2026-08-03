"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { FaBell, FaMoon, FaSun } from "react-icons/fa";
import { useTheme } from "next-themes";
import { useAuth } from "@/context/AuthContext";
import GlobalSearchBar from "../layout/GlobalSearchBar";
import UserProfileDropdown from "../ui/UserProfileDropdown";

export default function Header() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { user } = useAuth();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const toggleTheme = () => {
    const current = resolvedTheme || theme;
    setTheme(current === "dark" ? "light" : "dark");
  };

  return (
    <header className="flex items-center justify-between bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-2 md:px-6">
      {/* Global Interactive Search */}
      <GlobalSearchBar />

      <div className="flex items-center space-x-4">
        <Link href="/student/notifications" className="relative p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors" aria-label="Notifications">
          <FaBell className="text-gray-600 dark:text-gray-300" />
          <span className="absolute -top-1 -right-1 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
          </span>
        </Link>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 cursor-pointer transition-colors"
          aria-label="Toggle theme"
          title="Toggle Light / Dark Mode"
        >
          {mounted && ((resolvedTheme || theme) === "dark" ? <FaSun className="text-yellow-400" /> : <FaMoon className="text-indigo-600" />)}
        </button>

        <UserProfileDropdown size="sm" />
      </div>
    </header>
  );
}

