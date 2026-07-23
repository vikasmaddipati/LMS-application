"use client";
import React from "react";
import { PieChart, TrendingUp, Download, BarChart2, Users } from "lucide-react";

export default function AdminReportsPage() {
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Reports & Analytics</h1>
          <p className="text-gray-500 mt-1">Institutional performance, completion metrics, and revenue analytics.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border rounded-lg text-sm font-medium hover:bg-gray-50">
          <Download size={16} /> Export PDF Report
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <span className="text-xs font-bold text-gray-500 uppercase">Avg Course Completion Rate</span>
          <p className="text-3xl font-bold text-green-600 mt-2">88.4%</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <span className="text-xs font-bold text-gray-500 uppercase">Active Quiz Engagement</span>
          <p className="text-3xl font-bold text-indigo-600 mt-2">94.1%</p>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <span className="text-xs font-bold text-gray-500 uppercase">Teacher Satisfaction Index</span>
          <p className="text-3xl font-bold text-purple-600 mt-2">4.9 / 5.0</p>
        </div>
      </div>
    </div>
  );
}
