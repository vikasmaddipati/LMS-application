"use client";
import React, { useState } from "react";
import { 
  FileText, 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Clock, 
  CheckCircle,
  AlertTriangle,
  BrainCircuit,
  Eye,
  Calendar,
  Lock,
  PlayCircle
} from "lucide-react";

export default function InstructorExaminationsPage() {
  const [activeTab, setActiveTab] = useState("upcoming");

  const exams = [
    {
      id: 1,
      title: "Mid-Term: Advanced React",
      type: "Proctored Exam",
      date: "Jul 25, 2026 • 10:00 AM",
      duration: "120 min",
      status: "Scheduled",
      enrolled: 142,
      integrity: "High"
    },
    {
      id: 2,
      title: "System Design Final",
      type: "Open Book",
      date: "Jul 22, 2026 • 02:00 PM",
      duration: "180 min",
      status: "Ready",
      enrolled: 89,
      integrity: "Standard"
    },
    {
      id: 3,
      title: "TypeScript Quiz 4",
      type: "Auto-Graded Quiz",
      date: "Jul 20, 2026",
      duration: "30 min",
      status: "Needs Evaluation",
      enrolled: 45,
      integrity: "Standard"
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <Lock className="text-blue-600" size={32} /> Examination Management
          </h1>
          <p className="text-gray-500 mt-1">Create secure assessments, monitor live exams, and manage evaluations.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg text-sm font-bold shadow-sm hover:from-blue-700 hover:to-indigo-700 transition-colors flex items-center gap-2">
            <Plus size={18} /> Create Exam
          </button>
          <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-blue-600 rounded-lg text-sm font-bold shadow-sm hover:bg-blue-50 dark:hover:bg-gray-800 transition-colors flex items-center gap-2">
            <BrainCircuit size={18} /> Generate Questions
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-gray-500 mb-1">Upcoming Exams</p>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">4</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center">
            <Calendar size={24} />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-gray-500 mb-1">Question Bank</p>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">1,245</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-purple-50 dark:bg-purple-900/20 text-purple-600 flex items-center justify-center">
            <FileText size={24} />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-gray-500 mb-1">Avg. Class Score</p>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">78%</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-green-50 dark:bg-green-900/20 text-green-600 flex items-center justify-center">
            <CheckCircle size={24} />
          </div>
        </div>
        <div className="bg-red-50 dark:bg-red-900/10 p-5 rounded-xl border border-red-100 dark:border-red-900/30 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-bold text-red-800 dark:text-red-400 mb-1">Integrity Alerts</p>
            <h2 className="text-2xl font-bold text-red-700 dark:text-red-400">2</h2>
          </div>
          <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 flex items-center justify-center">
            <AlertTriangle size={24} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (Main List) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg w-full md:w-auto">
              {['Upcoming', 'Active', 'Needs Evaluation', 'Completed'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab.toLowerCase())}
                  className={`px-4 py-1.5 rounded-md text-sm font-bold transition-colors flex-1 md:flex-none text-center ${
                    activeTab === tab.toLowerCase() 
                      ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm" 
                      : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="flex gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-48">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input 
                  type="text"
                  placeholder="Search exams..."
                  className="w-full pl-9 pr-3 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {exams.map(exam => (
              <div key={exam.id} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                      {exam.title}
                      {exam.integrity === "High" && <span title="High Security Proctoring"><Lock size={14} className="text-orange-500" /></span>}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">{exam.type}</p>
                  </div>
                  <button className="text-gray-400 hover:text-gray-900 dark:hover:text-white">
                    <MoreVertical size={18} />
                  </button>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Date & Time</span>
                    <span className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                      <Calendar size={14} className="text-blue-500" /> {exam.date}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Duration</span>
                    <span className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                      <Clock size={14} className="text-gray-400" /> {exam.duration}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Enrolled</span>
                    <span className="text-sm font-bold text-gray-900 dark:text-white">{exam.enrolled}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Status</span>
                    <span className={`text-sm font-bold ${exam.status === 'Needs Evaluation' ? 'text-orange-600' : 'text-green-600'}`}>
                      {exam.status}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3 border-t border-gray-100 dark:border-gray-800 pt-4">
                  {exam.status === 'Scheduled' || exam.status === 'Ready' ? (
                    <button className="flex-1 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 font-bold text-sm rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors flex items-center justify-center gap-2">
                      <Eye size={16} /> View Details
                    </button>
                  ) : (
                    <button className="flex-1 py-2 bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 font-bold text-sm rounded-lg hover:bg-orange-100 dark:hover:bg-orange-900/40 transition-colors flex items-center justify-center gap-2">
                      <CheckCircle size={16} /> Start Evaluation
                    </button>
                  )}
                  <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-bold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-2">
                    <FileText size={16} /> Question Paper
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column (Proctoring & Tools) */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-red-600 to-orange-600 rounded-2xl p-6 text-white shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-20">
              <Lock size={64} />
            </div>
            <h3 className="font-bold mb-4 flex items-center gap-2 relative z-10"><AlertTriangle size={18} /> Live Proctoring Hub</h3>
            <div className="space-y-4 relative z-10">
              <div className="bg-white/10 backdrop-blur-sm p-4 rounded-lg">
                <p className="text-sm font-bold mb-1">No Active Exams</p>
                <p className="text-xs text-red-100 mb-3">Live monitoring will be available when an exam begins.</p>
                <button className="text-xs font-bold bg-white text-red-700 px-3 py-2 rounded w-full opacity-50 cursor-not-allowed">
                  Enter Monitoring Mode
                </button>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <BrainCircuit size={18} className="text-purple-500" /> AI Question Generator
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
              Instantly generate unique question papers, quizzes, or assignments based on your course syllabus and learning outcomes.
            </p>
            <button className="w-full py-2 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 rounded-lg text-sm font-bold hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-colors flex items-center justify-center gap-2">
              Generate Questions
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
