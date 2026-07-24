"use client";
// src/components/layout/Header.tsx
"use client";
import React from "react";
import Link from "next/link";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useAuth } from "@/context/AuthContext";

export default function Header() {
  const { theme, setTheme } = useTheme();
  const { user } = useAuth();
  
  const getInitials = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    if (user?.firstName) {
      return user.firstName.substring(0, 2).toUpperCase();
    }
    return "JD";
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b bg-background px-4 shadow-sm sm:px-6">
      <Link href="/" className="text-xl font-bold text-primary-600 dark:text-primary-400">
        {user ? `${user.firstName || 'User'}'s Workspace` : 'Enterprise LMS'}
      </Link>

      {/* Search Bar Placeholder */}
      <div className="flex flex-1 items-center gap-4 md:ml-auto md:w-auto md:justify-end">
        <div className="w-full max-w-sm hidden sm:block">
          <input
            type="search"
            placeholder="Search orgs, users..."
            className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          />
        </div>
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="rounded-full p-2 hover:bg-muted"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        {/* User Profile Dropdown Placeholder */}
        <div className="relative">
          <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-xs font-bold shadow-sm">
            {getInitials()}
          </div>
          <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-background bg-green-500"></span>
        </div>
      </div>
    </header>
  );
}
