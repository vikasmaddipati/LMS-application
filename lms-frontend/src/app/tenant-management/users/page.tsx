// src/app/tenant-management/users/page.tsx
import React from "react";
import UserTable from "@/components/tenant-management/users/UserTable";
import UserFilters from "@/components/tenant-management/users/UserFilters";
import BulkUserActions from "@/components/tenant-management/users/BulkUserActions";

export default function GlobalUserDirectory() {
  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Global User Directory</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage millions of users across all tenant organizations.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700">
            Import CSV
          </button>
          <a href="/tenant-management/users/create" className="inline-flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-md text-sm font-medium hover:bg-primary-700 transition-colors shadow-sm">
            + Invite User
          </a>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
        <UserFilters />
      </div>

      {/* Bulk Actions Toolbar */}
      <BulkUserActions />

      {/* Main Virtualized Table */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
        <UserTable />
      </div>
    </section>
  );
}
