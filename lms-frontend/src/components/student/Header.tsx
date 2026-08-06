"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { FaBell, FaMoon, FaSun } from "react-icons/fa";
import { useTheme } from "next-themes";
import { useAuth } from "@/context/AuthContext";
import GlobalSearchBar from "../layout/GlobalSearchBar";
import UserAvatar from "../ui/UserAvatar";

export default function Header() {
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <header className="flex items-center justify-between bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-2 md:px-6">
      {/* Global Interactive Search */}
      <GlobalSearchBar />

      <div className="flex items-center space-x-4">
        <button className="relative" aria-label="Notifications">
          <FaBell className="text-gray-600 dark:text-gray-300" />
          <span className="absolute -top-1 -right-1 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
          </span>
        </button>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 cursor-pointer transition-colors"
          aria-label="Toggle theme"
          title="Toggle Light / Dark Mode"
        >
          {mounted && (theme === "dark" ? <FaSun className="text-yellow-400" /> : <FaMoon className="text-indigo-600" />)}
        </button>

        <Link href="/student/profile" className="flex items-center space-x-2">
          <UserAvatar user={user} size="sm" />
          <span className="hidden md:inline text-gray-800 dark:text-gray-200 font-bold text-xs">
            {user ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Student Portal'}
          </span>
        </Link>
      </div>
    </header>
  );
}
