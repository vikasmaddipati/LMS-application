"use client";
import React, { useState } from "react";
import { 
  CalendarCheck, 
  Search, 
  Filter, 
  Check, 
  X, 
  Clock, 
  AlertCircle,
  Download,
  QrCode,
  MapPin,
  Camera,
  History,
  TrendingUp,
  BrainCircuit
} from "lucide-react";

export default function InstructorAttendancePage() {
  const [activeTab, setActiveTab] = useState("take-attendance"); // take-attendance, register, leave-requests

  const students = [
    { id: 1, name: "Sarah Jenkins", idNumber: "STU-24-001", status: "present", avatar: "SJ" },
    { id: 2, name: "Marcus Chen", idNumber: "STU-24-045", status: "absent", avatar: "MC" },
    { id: 3, name: "Elena Rodriguez", idNumber: "STU-24-082", status: "late", avatar: "ER" },
    { id: 4, name: "David Kim", idNumber: "STU-24-112", status: "excused", avatar: "DK" },
    { id: 5, name: "Aisha Patel", idNumber: "STU-24-033", status: "present", avatar: "AP" }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <CalendarCheck className="text-blue-600" size={32} /> Attendance Management
          </h1>
          <p className="text-gray-500 mt-1">Record, track, and analyze student attendance across all your courses.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-2">
            <Download size={18} /> Export Register
          </button>
          <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg text-sm font-bold shadow-sm hover:from-blue-700 hover:to-indigo-700 transition-colors flex items-center gap-2">
            <QrCode size={18} /> Smart Attendance
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-gray-500 mb-1">Today's Avg</p>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">92%</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center">
            <TrendingUp size={24} />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-gray-500 mb-1">Classes Today</p>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">3</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-green-50 dark:bg-green-900/20 text-green-600 flex items-center justify-center">
            <CalendarCheck size={24} />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-gray-500 mb-1">Leave Requests</p>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">5</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-orange-50 dark:bg-orange-900/20 text-orange-600 flex items-center justify-center">
            <Clock size={24} />
          </div>
        </div>
        <div className="bg-red-50 dark:bg-red-900/10 p-5 rounded-xl border border-red-100 dark:border-red-900/30 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-red-800 dark:text-red-400 mb-1">At-Risk Students</p>
            <h2 className="text-2xl font-bold text-red-700 dark:text-red-400">14</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 flex items-center justify-center">
            <AlertCircle size={24} />
          </div>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden flex flex-col md:flex-row">
        
        {/* Sidebar Nav */}
        <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-gray-200 dark:border-gray-800 p-4 bg-gray-50/50 dark:bg-gray-800/30">
          <nav className="space-y-1">
            {[
              { id: "take-attendance", label: "Take Attendance", icon: Check },
              { id: "register", label: "Attendance Register", icon: History },
              { id: "leave-requests", label: "Leave Requests", icon: Clock },
              { id: "analytics", label: "Analytics & Trends", icon: TrendingUp },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-bold transition-colors ${
                  activeTab === tab.id
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                    : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                }`}
              >
                <tab.icon size={18} /> {tab.label}
              </button>
            ))}
          </nav>

          <div className="mt-8 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-xl border border-purple-100 dark:border-purple-900/30">
            <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 mb-2">
              <BrainCircuit size={18} />
              <span className="font-bold text-sm">AI Insights</span>
            </div>
            <p className="text-xs text-purple-800 dark:text-purple-300 mb-3">Marcus Chen has missed 3 consecutive classes. Recommend sending an intervention alert.</p>
            <button className="w-full py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-lg transition-colors">
              Send Alert
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-6">
          
          {/* Controls Header */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
            <div className="flex items-center gap-3 w-full md:w-auto">
              <select className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm px-3 py-2 font-bold text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-auto">
                <option>Advanced React (CS401)</option>
                <option>System Design (CS505)</option>
              </select>
              <select className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm px-3 py-2 font-bold text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 w-full md:w-auto">
                <option>Today - July 21, 2026</option>
                <option>Yesterday - July 20, 2026</option>
              </select>
            </div>
            
            <div className="flex gap-2 w-full md:w-auto">
              <div className="relative flex-1 md:w-48">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input 
                  type="text"
                  placeholder="Search students..."
                  className="w-full pl-9 pr-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Smart Capture Options */}
          <div className="flex gap-4 mb-6 pb-6 border-b border-gray-100 dark:border-gray-800">
            <button className="flex-1 py-3 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-xl flex flex-col items-center justify-center gap-2 transition-colors">
              <QrCode size={24} className="text-gray-500" />
              <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Generate QR Code</span>
            </button>
            <button className="flex-1 py-3 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-xl flex flex-col items-center justify-center gap-2 transition-colors">
              <Camera size={24} className="text-gray-500" />
              <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Face Scan</span>
            </button>
            <button className="flex-1 py-3 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 rounded-xl flex flex-col items-center justify-center gap-2 transition-colors">
              <MapPin size={24} className="text-gray-500" />
              <span className="text-sm font-bold text-gray-700 dark:text-gray-300">GPS Verify</span>
            </button>
          </div>

          {/* Bulk Actions */}
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm font-bold text-gray-500">42 Students Enrolled</span>
            <div className="flex gap-2">
              <button className="text-xs font-bold px-3 py-1.5 bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400 hover:bg-green-100 rounded-md transition-colors">
                Mark All Present
              </button>
              <button className="text-xs font-bold px-3 py-1.5 bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400 hover:bg-red-100 rounded-md transition-colors">
                Mark All Absent
              </button>
            </div>
          </div>

          {/* Attendance List */}
          <div className="space-y-3">
            {students.map(student => (
              <div key={student.id} className="flex items-center justify-between p-3 border border-gray-100 dark:border-gray-800 rounded-xl hover:border-blue-300 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center font-bold text-sm text-gray-600 dark:text-gray-300 shrink-0">
                    {student.avatar}
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-white text-sm">{student.name}</p>
                    <p className="text-xs text-gray-500">{student.idNumber}</p>
                  </div>
                </div>
                
                {/* Status Toggles */}
                <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
                  <button className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors ${
                    student.status === 'present' ? 'bg-green-500 text-white shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}>
                    <Check size={14} /> P
                  </button>
                  <button className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors ${
                    student.status === 'absent' ? 'bg-red-500 text-white shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}>
                    <X size={14} /> A
                  </button>
                  <button className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors ${
                    student.status === 'late' ? 'bg-orange-500 text-white shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}>
                    <Clock size={14} /> L
                  </button>
                  <button className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition-colors ${
                    student.status === 'excused' ? 'bg-blue-500 text-white shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}>
                    <AlertCircle size={14} /> E
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 flex justify-end">
            <button className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-sm transition-colors">
              Save Attendance
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
