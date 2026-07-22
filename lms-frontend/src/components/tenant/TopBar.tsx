// src/components/tenant/TopBar.tsx
import Link from "next/link";
import { FaSearch, FaBell, FaUserCircle } from "react-icons/fa";
import React from "react";

export default function TopBar() {
  return (
    <header className="flex items-center justify-between bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-2 md:px-6">
      {/* Global Search */}
      <div className="flex items-center space-x-2">
        <FaSearch className="text-gray-500 dark:text-gray-300" />
        <input
          type="text"
          placeholder="Search organizations, users, domains..."
          className="bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-md px-3 py-1 w-64 focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>
      {/* Actions */}
      <div className="flex items-center space-x-4">
        <button className="relative">
          <FaBell className="text-gray-600 dark:text-gray-300" />
          <span className="absolute -top-1 -right-1 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
          </span>
        </button>
        <Link href="/admin/profile" className="flex items-center space-x-2">
          <FaUserCircle className="text-gray-600 dark:text-gray-300 text-2xl" />
          <span className="hidden md:inline text-gray-800 dark:text-gray-200">Admin</span>
        </Link>
      </div>
    </header>
  );
}
