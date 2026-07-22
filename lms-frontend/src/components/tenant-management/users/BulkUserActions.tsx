"use client";
import React from "react";
import { CheckSquare, Ban, Trash2, Mail, ShieldAlert } from "lucide-react";

export default function BulkUserActions() {
  return (
    <div className="flex items-center justify-between bg-primary-50 dark:bg-primary-900/20 border border-primary-100 dark:border-primary-800 p-3 rounded-lg">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-6 h-6 rounded bg-primary-600 text-white text-xs font-bold">
          3
        </div>
        <span className="text-sm font-medium text-primary-900 dark:text-primary-100">
          Users selected
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm font-medium border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 shadow-sm">
          <CheckSquare size={14} className="text-green-600" /> Activate
        </button>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm font-medium border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 shadow-sm">
          <Ban size={14} className="text-orange-600" /> Suspend
        </button>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 text-sm font-medium border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 shadow-sm">
          <Mail size={14} className="text-blue-600" /> Resend Invite
        </button>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-gray-800 text-red-600 text-sm font-medium border border-gray-300 dark:border-gray-600 hover:bg-red-50 dark:hover:bg-red-900/20 shadow-sm">
          <Trash2 size={14} /> Delete
        </button>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white dark:bg-gray-800 text-purple-600 text-sm font-medium border border-gray-300 dark:border-gray-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 shadow-sm">
          <ShieldAlert size={14} /> Change Role
        </button>
      </div>
    </div>
  );
}
