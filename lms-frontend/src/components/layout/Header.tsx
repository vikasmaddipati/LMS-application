"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useAuth } from "@/context/AuthContext";
import GlobalSearchBar from "./GlobalSearchBar";
import UserAvatar from "@/components/ui/UserAvatar";

export default function Header() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const { user } = useAuth();
  
  useEffect(() => setMounted(true), []);

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b bg-background px-4 shadow-sm sm:px-6">
      <Link href="/" className="text-xl font-bold text-primary-600 dark:text-primary-400">
        {user ? `${user.firstName || 'User'}'s Workspace` : 'Enterprise LMS'}
      </Link>

      {/* Global Interactive Search & Theme Switcher */}
      <div className="flex flex-1 items-center gap-4 md:ml-auto md:w-auto md:justify-end">
        <GlobalSearchBar />

        <button
          onClick={toggleTheme}
          className="rounded-full p-2.5 hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 transition-colors cursor-pointer"
          aria-label="Toggle Theme"
          title="Toggle Light / Dark Mode"
        >
          {mounted && (theme === "dark" ? <Sun size={20} className="text-yellow-400" /> : <Moon size={20} className="text-indigo-600" />)}
        </button>

        {/* Dynamic User Avatar */}
        <UserAvatar user={user} size="sm" />
      </div>
    </header>
  );
}
