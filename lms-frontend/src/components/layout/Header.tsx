"use client";
// src/components/layout/Header.tsx
import React from "react";
import Link from "next/link";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export default function Header() {
  const { theme, setTheme } = useTheme();
  return (
    <header className="flex items-center justify-between bg-white dark:bg-gray-800 px-6 py-3 shadow-md">
      <Link href="/" className="text-2xl font-bold text-primary-600">
        LMS Admin
      </Link>
      <div className="flex items-center gap-4">
        {/* Global Search placeholder */}
        <input
          type="text"
          placeholder="Search orgs, users…"
          className="rounded-md border border-gray-300 bg-gray-50 dark:bg-gray-700 dark:border-gray-600 px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
        {/* Theme toggle */}
        <button
          aria-label="Toggle theme"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
        >
          {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
        </button>
        {/* User avatar placeholder */}
        <div className="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center text-white cursor-pointer" aria-label="User menu">
          JD
        </div>
      </div>
    </header>
  );
}
