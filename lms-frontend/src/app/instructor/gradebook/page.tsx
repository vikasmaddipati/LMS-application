"use client";
import React, { useState } from "react";
import { 
  GraduationCap, 
  Search, 
  Filter, 
  Download, 
  MoreVertical,
  CheckCircle,
  TrendingUp,
  BrainCircuit,
  Settings,
  Calculator,
  ChevronDown,
  BarChart,
  Eye
} from "lucide-react";

export default function InstructorGradebookPage() {
  const [course, setCourse] = useState("CS401: Advanced React");

  const students = [
    { id: 1, name: "Sarah Jenkins", idNumber: "STU-24-001", a1: 95, q1: 88, mt: 92, total: 92, grade: "A" },
    { id: 2, name: "Marcus Chen", idNumber: "STU-24-045", a1: 75, q1: 82, mt: 78, total: 78, grade: "C+" },
    { id: 3, name: "Elena Rodriguez", idNumber: "STU-24-082", a1: 90, q1: 95, mt: 89, total: 91, grade: "A-" },
    { id: 4, name: "David Kim", idNumber: "STU-24-112", a1: 85, q1: 80, mt: 88, total: 85, grade: "B" },
    { id: 5, name: "Aisha Patel", idNumber: "STU-24-033", a1: 100, q1: 100, mt: 98, total: 99, grade: "A+" }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <GraduationCap className="text-blue-600" size={32} /> Gradebook & Evaluation
          </h1>
          <p className="text-gray-500 mt-1">Calculate grades, apply rubrics, and publish results to students.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-2">
            <Download size={18} /> Export Grades
          </button>
          <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg text-sm font-bold shadow-sm hover:from-blue-700 hover:to-indigo-700 transition-colors flex items-center gap-2">
            <CheckCircle size={18} /> Publish Results
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <p className="text-sm font-bold text-gray-500 mb-1">Class Average</p>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            89% <TrendingUp size={16} className="text-green-500" />
          </h2>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <p className="text-sm font-bold text-gray-500 mb-1">Highest Grade</p>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">A+ (99%)</h2>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <p className="text-sm font-bold text-gray-500 mb-1">Pending Evaluations</p>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">12</h2>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <p className="text-sm font-bold text-gray-500 mb-1">Grade Appeals</p>
          <h2 className="text-2xl font-bold text-orange-600 dark:text-orange-400">1</h2>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden flex flex-col">
        
        {/* Toolbar */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4 bg-gray-50/50 dark:bg-gray-800/30">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <select 
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm px-3 py-2 font-bold text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 min-w-[200px]"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
            >
              <option>CS401: Advanced React</option>
              <option>CS505: System Design</option>
            </select>
            <button className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800 rounded-lg transition-colors" title="Gradebook Settings">
              <Settings size={18} />
            </button>
            <button className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800 rounded-lg transition-colors" title="Calculation Rules">
              <Calculator size={18} />
            </button>
          </div>
          
          <div className="flex gap-3 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input 
                type="text"
                placeholder="Search students..."
                className="w-full pl-9 pr-3 py-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        {/* Spreadsheet View */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 text-xs font-bold text-gray-600 dark:text-gray-400 sticky top-0 z-10">
              <tr>
                <th className="p-4 min-w-[250px] border-r border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 sticky left-0 z-20">Student Name</th>
                <th className="p-4 min-w-[120px] text-center group cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <div className="flex flex-col items-center justify-center">
                    <span className="text-gray-900 dark:text-white mb-1 flex items-center gap-1">Assign 1 <ChevronDown size={14} className="opacity-0 group-hover:opacity-100" /></span>
                    <span className="font-normal text-[10px] text-gray-400 uppercase">Out of 100</span>
                  </div>
                </th>
                <th className="p-4 min-w-[120px] text-center group cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <div className="flex flex-col items-center justify-center">
                    <span className="text-gray-900 dark:text-white mb-1 flex items-center gap-1">Quiz 1 <ChevronDown size={14} className="opacity-0 group-hover:opacity-100" /></span>
                    <span className="font-normal text-[10px] text-gray-400 uppercase">Out of 100</span>
                  </div>
                </th>
                <th className="p-4 min-w-[120px] text-center group cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <div className="flex flex-col items-center justify-center">
                    <span className="text-gray-900 dark:text-white mb-1 flex items-center gap-1">Mid-Term <ChevronDown size={14} className="opacity-0 group-hover:opacity-100" /></span>
                    <span className="font-normal text-[10px] text-gray-400 uppercase">Out of 100</span>
                  </div>
                </th>
                <th className="p-4 min-w-[120px] text-center bg-blue-50 dark:bg-blue-900/10 border-l border-blue-100 dark:border-blue-900/30">
                  <div className="flex flex-col items-center justify-center">
                    <span className="text-blue-800 dark:text-blue-400 mb-1">Total %</span>
                    <span className="font-normal text-[10px] text-blue-400 dark:text-blue-500 uppercase">Weighted</span>
                  </div>
                </th>
                <th className="p-4 min-w-[100px] text-center bg-blue-50 dark:bg-blue-900/10">
                  <div className="flex flex-col items-center justify-center">
                    <span className="text-blue-800 dark:text-blue-400 mb-1">Grade</span>
                    <span className="font-normal text-[10px] text-blue-400 dark:text-blue-500 uppercase">Letter</span>
                  </div>
                </th>
                <th className="p-4 min-w-[80px] text-center border-l border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 sticky right-0 z-20">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {students.map((student) => (
                <tr key={student.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors group">
                  <td className="p-4 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 group-hover:bg-gray-50 dark:group-hover:bg-gray-800/80 sticky left-0 z-10 transition-colors">
                    <div className="flex items-center gap-3">
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white text-sm">{student.name}</p>
                        <p className="text-xs text-gray-500">{student.idNumber}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-2 text-center">
                    <input 
                      type="text" 
                      defaultValue={student.a1} 
                      className="w-16 text-center font-medium bg-transparent border border-transparent hover:border-gray-300 dark:hover:border-gray-600 focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 rounded py-1 outline-none transition-all"
                    />
                  </td>
                  <td className="p-2 text-center">
                    <input 
                      type="text" 
                      defaultValue={student.q1} 
                      className="w-16 text-center font-medium bg-transparent border border-transparent hover:border-gray-300 dark:hover:border-gray-600 focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 rounded py-1 outline-none transition-all"
                    />
                  </td>
                  <td className="p-2 text-center">
                    <input 
                      type="text" 
                      defaultValue={student.mt} 
                      className="w-16 text-center font-medium bg-transparent border border-transparent hover:border-gray-300 dark:hover:border-gray-600 focus:border-blue-500 focus:bg-white dark:focus:bg-gray-800 rounded py-1 outline-none transition-all"
                    />
                  </td>
                  <td className="p-4 text-center font-bold text-gray-900 dark:text-white bg-blue-50/50 dark:bg-blue-900/5 border-l border-blue-100/50 dark:border-blue-900/20">
                    {student.total}%
                  </td>
                  <td className="p-4 text-center bg-blue-50/50 dark:bg-blue-900/5">
                    <span className={`inline-block px-2 py-1 rounded text-xs font-bold ${
                      student.grade.includes('A') ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-400' :
                      student.grade.includes('B') ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-400' :
                      'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-400'
                    }`}>
                      {student.grade}
                    </span>
                  </td>
                  <td className="p-4 text-center border-l border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 group-hover:bg-gray-50 dark:group-hover:bg-gray-800/80 sticky right-0 z-10 transition-colors">
                    <button className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800 rounded-md transition-colors" title="View Report Card">
                      <Eye size={18} />
                    </button>
                    <button className="p-1.5 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors">
                      <MoreVertical size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer Info */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30 flex justify-between items-center text-xs text-gray-500">
          <span>Displaying 5 of 42 students in {course}</span>
          <div className="flex gap-4">
            <span className="flex items-center gap-1"><BrainCircuit size={14} className="text-purple-500" /> AI Anomaly Detection Active</span>
            <span>Autosaved just now</span>
          </div>
        </div>

      </div>

    </div>
  );
}
