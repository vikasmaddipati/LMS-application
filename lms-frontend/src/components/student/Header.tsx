"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { FaBell, FaMoon, FaSun } from "react-icons/fa";
import { User, Settings, LogOut } from "lucide-react";
import { useTheme } from "next-themes";
import { useAuth, getRolePrefix } from "@/context/AuthContext";
import GlobalSearchBar from "../layout/GlobalSearchBar";
import UserAvatar from "../ui/UserAvatar";
import { usePathname } from "next/navigation";

export default function Header() {
  const { theme, setTheme } = useTheme();
  const { user, logout } = useAuth();
  const [mounted, setMounted] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const rolePrefix = getRolePrefix(user?.role);

  return (
    <header className="flex items-center justify-between bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-2 md:px-6 z-30 relative">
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

        <div className="relative" ref={profileRef}>
          <button 
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center space-x-2 focus:outline-none rounded-full ring-2 ring-transparent focus:ring-indigo-500 transition-all"
          >
            <UserAvatar user={user} size="sm" />
            <span className="hidden md:inline text-gray-800 dark:text-gray-200 font-bold text-xs">
              {user ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Student Portal'}
            </span>
          </button>

          {profileOpen && mounted && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 rounded-xl shadow-lg py-1 border border-gray-200 dark:border-gray-700 z-50 transform origin-top-right transition-all">
              <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                  {user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : 'User'}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                  {user?.email || ''}
                </p>
              </div>
              
              <div className="py-1">
                <Link
                  href={`/${rolePrefix}/profile`}
                  className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  onClick={() => setProfileOpen(false)}
                >
                  <User className="mr-2.5 h-4 w-4 text-gray-500 dark:text-gray-400" />
                  My Profile
                </Link>
                <Link
                  href={`/${rolePrefix}/settings`}
                  className="flex items-center px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  onClick={() => setProfileOpen(false)}
                >
                  <Settings className="mr-2.5 h-4 w-4 text-gray-500 dark:text-gray-400" />
                  Account Settings
                </Link>
              </div>
              
              <div className="border-t border-gray-100 dark:border-gray-700 py-1">
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    if (logout) logout();
                  }}
                  className="w-full flex items-center px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
                >
                  <LogOut className="mr-2.5 h-4 w-4" />
                  Sign out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
