"use client";
// src/components/tenant-management/OrgFilters.tsx
import React, { useState } from "react";
import { Search, Filter, Calendar } from "lucide-react";

export default function OrgFilters() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<string[]>([]);
  const [plan, setPlan] = useState<string[]>([]);

  // Placeholder handlers – will be wired to API later
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Search box */}
      <div className="relative">
        <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input
          type="text"
          placeholder="Search organizations…"
          value={search}
          onChange={handleSearchChange}
          className="pl-8 pr-4 py-1.5 rounded-md border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      {/* Status filter chips */}
      <div className="flex items-center gap-1">
        <Filter className="text-gray-500" size={18} />
        <button
          onClick={() => setStatus(["Active"])}
          className="px-2 py-0.5 rounded-full bg-primary-100 text-primary-700 text-xs"
        >
          Active
        </button>
        <button
          onClick={() => setStatus(["Disabled"])}
          className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 text-xs"
        >
          Disabled
        </button>
      </div>

      {/* Plan filter chips */}
      <div className="flex items-center gap-1">
        <button
          onClick={() => setPlan(["Free"])}
          className="px-2 py-0.5 rounded-full bg-green-100 text-green-800 text-xs"
        >
          Free
        </button>
        <button
          onClick={() => setPlan(["Pro"])}
          className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-xs"
        >
          Pro
        </button>
        <button
          onClick={() => setPlan(["Enterprise"])}
          className="px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 text-xs"
        >
          Enterprise
        </button>
      </div>

      {/* Date range placeholder */}
      <button className="flex items-center gap-1 px-3 py-1.5 rounded-md border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm">
        <Calendar size={16} className="text-gray-500" />
        <span>Last 30 days</span>
      </button>
    </div>
  );
}
