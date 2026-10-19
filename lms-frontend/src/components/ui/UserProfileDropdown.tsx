"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { User, Lock, Palette, Bell, LogOut, ChevronDown, Shield } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import UserAvatar from "./UserAvatar";

interface UserProfileDropdownProps {
  size?: "xs" | "sm" | "md" | "lg";
}

export default function UserProfileDropdown({ size = "sm" }: UserProfileDropdownProps) {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close dropdown on Escape key
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  const displayRole = (user?.role || user?.userRole || "STUDENT").toUpperCase();
  const isSuperAdmin = pathname.startsWith("/super-admin") || displayRole === "SUPER_ADMIN" || displayRole === "SUPERADMIN";

  const handleLogout = () => {
    setIsOpen(false);
    logout(isSuperAdmin ? "/super-admin/login" : "/login");
  };
  const isAdmin = !isSuperAdmin && (pathname.startsWith("/admin") || displayRole === "ADMIN");
  const isInstructor = !isSuperAdmin && !isAdmin && (pathname.startsWith("/instructor") || displayRole === "INSTRUCTOR" || displayRole === "TEACHER");
  const isParent = !isSuperAdmin && !isAdmin && !isInstructor && (pathname.startsWith("/parent") || displayRole === "PARENT");
  const isPartner = !isSuperAdmin && !isAdmin && !isInstructor && !isParent && (pathname.startsWith("/partner") || displayRole === "PARTNER");

  const defaultName = isSuperAdmin
    ? "Super Admin"
    : isAdmin
    ? "Admin User"
    : isInstructor
    ? "Instructor User"
    : isParent
    ? "Parent User"
    : isPartner
    ? "Partner User"
    : "Student User";

  const displayName = user
    ? `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.name || defaultName
    : "Guest User";
  
  const displayEmail = user?.email || (
    isSuperAdmin ? "superadmin@lms.com" :
    isAdmin ? "admin@lms.com" :
    isInstructor ? "instructor@lms.com" :
    isParent ? "parent@lms.com" :
    isPartner ? "partner@lms.com" :
    "student@lms.com"
  );

  let profilePath = "/student/profile";
  let settingsPath = "/student/settings";
  let notificationsPath = "/student/notifications";

  if (isSuperAdmin) {
    profilePath = "/super-admin/profile";
    settingsPath = "/super-admin/settings";
    notificationsPath = "/super-admin/settings";
  } else if (isAdmin) {
    profilePath = "/admin/profile";
    settingsPath = "/admin/settings";
    notificationsPath = "/admin/settings?tab=notifications";
  } else if (isInstructor) {
    profilePath = "/instructor/profile";
    settingsPath = "/instructor/settings";
    notificationsPath = "/instructor/settings?tab=notifications";
  } else if (isParent) {
    profilePath = "/parent/profile";
    settingsPath = "/parent/settings";
    notificationsPath = "/parent/notifications";
  } else if (isPartner) {
    profilePath = "/partner/profile";
    settingsPath = "/partner/dashboard";
    notificationsPath = "/partner/dashboard";
  }

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Avatar Trigger Button */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer"
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label="User profile menu"
      >
        <UserAvatar user={user} size={size} showOnlineStatus />
        <span className="hidden md:flex items-center gap-1 text-xs font-bold text-gray-800 dark:text-gray-200 max-w-[130px] truncate">
          {displayName}
          <ChevronDown size={14} className={`transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
        </span>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div
          className="absolute right-0 mt-2 w-64 origin-top-right bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xl py-2 z-50 animate-in fade-in zoom-in-95 duration-150"
          role="menu"
          aria-orientation="vertical"
        >
          {/* User Details Header */}
          <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3">
            <UserAvatar user={user} size="md" showOnlineStatus={false} />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-black text-gray-900 dark:text-white truncate">
                {displayName}
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                {displayEmail}
              </p>
              <span className="inline-block mt-1 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800">
                {displayRole}
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="py-1">
            <Link
              href={profilePath}
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-gray-800 hover:text-indigo-600 dark:hover:text-white transition-colors"
              role="menuitem"
            >
              <User size={16} className="text-indigo-500" />
              <span>My Profile</span>
            </Link>

            <Link
              href={`${settingsPath}?tab=account`}
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-gray-800 hover:text-indigo-600 dark:hover:text-white transition-colors"
              role="menuitem"
            >
              <Lock size={16} className="text-emerald-500" />
              <span>Account Security</span>
            </Link>

            <Link
              href={`${settingsPath}?tab=appearance`}
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-gray-800 hover:text-indigo-600 dark:hover:text-white transition-colors"
              role="menuitem"
            >
              <Palette size={16} className="text-purple-500" />
              <span>Appearance & Theme</span>
            </Link>

            <Link
              href={notificationsPath}
              onClick={() => setIsOpen(false)}
              className="flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-gray-800 hover:text-indigo-600 dark:hover:text-white transition-colors"
              role="menuitem"
            >
              <Bell size={16} className="text-amber-500" />
              <span>Notifications</span>
            </Link>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-800 pt-1">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors text-left cursor-pointer"
              role="menuitem"
            >
              <LogOut size={16} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
