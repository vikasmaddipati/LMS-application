import React from "react";
import { BookOpen, CheckCircle, Clock, Award, FileText, CalendarCheck } from "lucide-react";

export default function SummaryStats() {
  const stats = [
    { label: "In Progress", value: "4", icon: BookOpen, color: "text-blue-600", bg: "bg-blue-100 dark:bg-blue-900/30" },
    { label: "Completed", value: "12", icon: CheckCircle, color: "text-green-600", bg: "bg-green-100 dark:bg-green-900/30" },
    { label: "Learning Hours", value: "142h", icon: Clock, color: "text-purple-600", bg: "bg-purple-100 dark:bg-purple-900/30" },
    { label: "Certificates", value: "3", icon: Award, color: "text-yellow-600", bg: "bg-yellow-100 dark:bg-yellow-900/30" },
    { label: "Assignments Due", value: "2", icon: FileText, color: "text-red-600", bg: "bg-red-100 dark:bg-red-900/30" },
    { label: "Attendance", value: "94%", icon: CalendarCheck, color: "text-teal-600", bg: "bg-teal-100 dark:bg-teal-900/30" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {stats.map((stat, idx) => (
        <div key={idx} className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow group">
          <div className="flex items-center justify-between mb-3">
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${stat.bg} ${stat.color} group-hover:scale-110 transition-transform`}>
              <stat.icon size={16} />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</h3>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mt-1">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
