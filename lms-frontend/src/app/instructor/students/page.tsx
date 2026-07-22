"use client";
import React, { useState } from "react";
import { 
  Users, 
  Search, 
  Filter, 
  MoreVertical, 
  Mail, 
  MessageSquare, 
  BarChart, 
  AlertTriangle,
  TrendingUp,
  Download,
  GraduationCap
} from "lucide-react";

export default function InstructorStudentsPage() {
  const [search, setSearch] = useState("");

  const students = [
    { id: 1, name: "Sarah Jenkins", idNumber: "STU-24-001", course: "Advanced React", grade: "A", attendance: 95, risk: "Low", avatar: "SJ" },
    { id: 2, name: "Marcus Chen", idNumber: "STU-24-045", course: "Advanced React", grade: "C+", attendance: 78, risk: "High", avatar: "MC" },
    { id: 3, name: "Elena Rodriguez", idNumber: "STU-24-082", course: "System Design", grade: "A-", attendance: 92, risk: "Low", avatar: "ER" },
    { id: 4, name: "David Kim", idNumber: "STU-24-112", course: "TypeScript Basics", grade: "B", attendance: 85, risk: "Medium", avatar: "DK" },
    { id: 5, name: "Aisha Patel", idNumber: "STU-24-033", course: "Advanced React", grade: "A+", attendance: 100, risk: "Low", avatar: "AP" }
  ];

  const getRiskColor = (risk: string) => {
    switch(risk) {
      case "High": return "text-red-700 bg-red-100 dark:bg-red-900/30 dark:text-red-400";
      case "Medium": return "text-orange-700 bg-orange-100 dark:bg-orange-900/30 dark:text-orange-400";
      default: return "text-green-700 bg-green-100 dark:bg-green-900/30 dark:text-green-400";
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <Users className="text-blue-600" size={32} /> Student Intelligence
          </h1>
          <p className="text-gray-500 mt-1">Monitor progress, identify at-risk learners, and manage your classroom.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-2">
            <Download size={18} /> Export List
          </button>
          <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow-sm transition-colors flex items-center gap-2">
            <MessageSquare size={18} /> Message Class
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <p className="text-sm font-bold text-gray-500 mb-1">Total Active</p>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">1,248</h2>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <p className="text-sm font-bold text-gray-500 mb-1">Avg. Attendance</p>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">88%</h2>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <p className="text-sm font-bold text-gray-500 mb-1">Avg. Grade</p>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            B+ <TrendingUp size={16} className="text-green-500" />
          </h2>
        </div>
        <div className="bg-red-50 dark:bg-red-900/10 p-5 rounded-xl border border-red-100 dark:border-red-900/30 shadow-sm">
          <p className="text-sm font-bold text-red-800 dark:text-red-400 mb-1 flex items-center gap-1">
            <AlertTriangle size={16} /> At-Risk Students
          </p>
          <h2 className="text-2xl font-bold text-red-700 dark:text-red-400">14</h2>
        </div>
      </div>

      {/* Directory Controls */}
      <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text"
            placeholder="Search students by name or ID..."
            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <select className="flex-1 md:w-48 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700 dark:text-gray-300">
            <option>All Courses</option>
            <option>Advanced React</option>
            <option>System Design</option>
          </select>
          <button className="px-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-300 text-sm font-bold hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center gap-2">
            <Filter size={16} /> Filters
          </button>
        </div>
      </div>

      {/* Student List */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800 text-xs uppercase tracking-wider text-gray-500 font-bold">
              <tr>
                <th className="p-4 pl-6">Student Name</th>
                <th className="p-4">Course</th>
                <th className="p-4">Current Grade</th>
                <th className="p-4">Attendance</th>
                <th className="p-4">AI Risk Level</th>
                <th className="p-4 text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {students.map(student => (
                <tr key={student.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                  <td className="p-4 pl-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-sm shrink-0">
                        {student.avatar}
                      </div>
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white text-sm">{student.name}</p>
                        <p className="text-xs text-gray-500">{student.idNumber}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-md">
                      {student.course}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="font-bold text-gray-900 dark:text-white">{student.grade}</span>
                  </td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 w-24">
                        <div className={`h-2 rounded-full ${student.attendance < 80 ? 'bg-red-500' : 'bg-green-500'}`} style={{ width: `${student.attendance}%` }}></div>
                      </div>
                      <span className="text-xs font-bold text-gray-600 dark:text-gray-400">{student.attendance}%</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded text-xs font-bold ${getRiskColor(student.risk)}`}>
                      {student.risk} Risk
                    </span>
                  </td>
                  <td className="p-4 text-right pr-6">
                    <div className="flex justify-end gap-2">
                      <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800 rounded-lg transition-colors" title="Message Student">
                        <Mail size={18} />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-gray-800 rounded-lg transition-colors" title="View Analytics">
                        <BarChart size={18} />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                        <MoreVertical size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
    </div>
  );
}
