"use client";
import React, { useState } from "react";
import { Search, Filter, SlidersHorizontal, Download } from "lucide-react";

export default function UserFilters() {
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState("all");

  return (
    <div className="flex flex-col space-y-4">
      {/* Search and Advanced Filters Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-lg">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Search users by name, email, or ID (Press / to focus)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700">
            <SlidersHorizontal size={16} />
            Advanced Filters
          </button>
          <button className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700">
            <Download size={16} />
            Export
          </button>
        </div>
      </div>

      {/* Quick Filter Tabs */}
      <div className="flex items-center space-x-1 border-b border-gray-200 dark:border-gray-700 pb-px">
        {[
          { id: "all", label: "All Users" },
          { id: "active", label: "Active" },
          { id: "pending", label: "Pending Verification" },
          { id: "blocked", label: "Blocked / Suspended" },
          { id: "archived", label: "Archived" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? "border-primary-500 text-primary-600 dark:text-primary-400"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      
      {/* Active Filter Chips */}
      <div className="flex items-center gap-2 pt-2">
        <Filter size={16} className="text-gray-400" />
        <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">Active Filters:</span>
        <div className="inline-flex items-center px-2 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs">
          Role: Instructor <button className="ml-1 hover:text-blue-900">&times;</button>
        </div>
        <button className="text-xs text-primary-600 hover:underline">Clear all</button>
      </div>
    </div>
  );
}
