import React from "react";
import { Users, BookOpen, Clock, Activity } from "lucide-react";
import OrgCard from "@/components/tenant-management/OrgCard";

export default function AdminDashboard() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Global University Overview</h1>
          <p className="text-gray-500 mt-1">Manage your institution's teachers, students, and courses.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <OrgCard title="Total Students" value="12,450" />
        <OrgCard title="Total Teachers" value="342" />
        <OrgCard title="Active Courses" value="156" />
        <OrgCard title="Completion Rate" value="78%" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Enrollments */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold">Recent Enrollments</h2>
            <a href="/admin/students" className="text-sm font-medium text-primary-600 hover:text-primary-700">View all</a>
          </div>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((_, idx) => (
              <div key={idx} className="flex justify-between items-center pb-4 border-b border-gray-100 dark:border-gray-700 last:border-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700"></div>
                  <div>
                    <h4 className="font-medium text-sm">Student {idx + 1}</h4>
                    <p className="text-xs text-gray-500 mt-0.5">Enrolled in: Introduction to Computer Science</p>
                  </div>
                </div>
                <span className="text-xs text-gray-400">Just now</span>
              </div>
            ))}
          </div>
        </div>

        {/* System Health / Quick Links */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
            <h2 className="text-lg font-bold mb-4">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-4">
              <a href="/admin/teachers" className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-900/50 flex flex-col items-center justify-center text-center gap-2 group transition-colors">
                <div className="w-10 h-10 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center group-hover:scale-110 transition-transform"><UserCheck size={20}/></div>
                <span className="text-sm font-medium">Add Teacher</span>
              </a>
              <a href="/admin/students" className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-900/50 flex flex-col items-center justify-center text-center gap-2 group transition-colors">
                <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform"><Users size={20}/></div>
                <span className="text-sm font-medium">Invite Students</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
