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
  MessageSquare,
  Eye,
  BarChart,
  Calendar
} from "lucide-react";

export default function InstructorAssignmentsPage() {
  const [activeTab, setActiveTab] = useState("active");

  const assignments = [
    {
      id: 1,
      title: "Module 3: React Hooks Implementation",
      course: "Advanced React",
      dueDate: "Today, 11:59 PM",
      status: "Active",
      submitted: 42,
      total: 45,
      toGrade: 12
    },
    {
      id: 2,
      title: "System Architecture Design Document",
      course: "System Design",
      dueDate: "Tomorrow, 5:00 PM",
      status: "Active",
      submitted: 15,
      total: 30,
      toGrade: 5
    },
    {
      id: 3,
      title: "TypeScript Generics Quiz",
      course: "TypeScript Basics",
      dueDate: "Past Due",
      status: "Needs Grading",
      submitted: 85,
      total: 89,
      toGrade: 45
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <FileText className="text-blue-600" size={32} /> Assignment Center
          </h1>
          <p className="text-gray-500 mt-1">Manage, evaluate, and provide AI-assisted feedback on student submissions.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg text-sm font-bold shadow-sm hover:from-blue-700 hover:to-indigo-700 transition-colors flex items-center gap-2">
            <Plus size={18} /> Create Assignment
          </button>
          <button className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-bold shadow-sm transition-colors flex items-center gap-2">
            <BrainCircuit size={18} /> AI Generate
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <p className="text-sm font-bold text-gray-500 mb-1">Active Assignments</p>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center justify-between">
            12 <FileText size={20} className="text-blue-500" />
          </h2>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <p className="text-sm font-bold text-gray-500 mb-1">To Grade</p>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center justify-between">
            62 <CheckCircle size={20} className="text-green-500" />
          </h2>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <p className="text-sm font-bold text-gray-500 mb-1">Avg. Turnaround</p>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center justify-between">
            2.4 Days <Clock size={20} className="text-orange-500" />
          </h2>
        </div>
        <div className="bg-red-50 dark:bg-red-900/10 p-5 rounded-xl border border-red-100 dark:border-red-900/30 shadow-sm">
          <p className="text-sm font-bold text-red-800 dark:text-red-400 mb-1 flex items-center gap-1">
            <AlertTriangle size={16} /> Plagiarism Alerts
          </p>
          <h2 className="text-2xl font-bold text-red-700 dark:text-red-400">3</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (Main List) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg w-full md:w-auto">
              {['Active', 'Needs Grading', 'Completed', 'Drafts'].map(tab => (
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
                  placeholder="Search..."
                  className="w-full pl-9 pr-3 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button className="p-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-500 hover:text-gray-900">
                <Filter size={18} />
              </button>
            </div>
          </div>

          <div className="space-y-4">
            {assignments.map(assignment => (
              <div key={assignment.id} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">{assignment.title}</h3>
                    <p className="text-sm text-gray-500 mt-1">{assignment.course}</p>
                  </div>
                  <button className="text-gray-400 hover:text-gray-900 dark:hover:text-white">
                    <MoreVertical size={18} />
                  </button>
                </div>
                
                <div className="flex items-center gap-6 mb-6">
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Due Date</span>
                    <span className={`text-sm font-bold flex items-center gap-1.5 ${assignment.dueDate === 'Past Due' ? 'text-red-600' : 'text-gray-700 dark:text-gray-300'}`}>
                      <Calendar size={14} /> {assignment.dueDate}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Status</span>
                    <span className="text-sm font-bold text-gray-700 dark:text-gray-300">{assignment.status}</span>
                  </div>
                </div>

                <div className="space-y-2 mb-6">
                  <div className="flex justify-between text-sm font-bold">
                    <span className="text-gray-700 dark:text-gray-300">Submissions ({assignment.submitted}/{assignment.total})</span>
                    <span className="text-blue-600">{Math.round((assignment.submitted/assignment.total)*100)}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${(assignment.submitted/assignment.total)*100}%` }}></div>
                  </div>
                </div>

                <div className="flex gap-3 border-t border-gray-100 dark:border-gray-800 pt-4">
                  <button className="flex-1 py-2 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 font-bold text-sm rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors flex items-center justify-center gap-2">
                    <CheckCircle size={16} /> Grade ({assignment.toGrade})
                  </button>
                  <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-bold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-2">
                    <Eye size={16} /> View All
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column (AI & Insights) */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-6 text-white shadow-sm">
            <h3 className="font-bold mb-4 flex items-center gap-2"><BrainCircuit size={18} /> Grading Copilot</h3>
            <div className="space-y-3">
              <div className="bg-white/10 backdrop-blur-sm p-3 rounded-lg">
                <p className="text-xs font-bold mb-1">Bulk Evaluation Ready</p>
                <p className="text-xs text-indigo-100 mb-2">AI has pre-evaluated 45 submissions for "TypeScript Quiz" based on your rubric.</p>
                <button className="text-xs font-bold bg-white text-indigo-700 px-3 py-1.5 rounded w-full hover:bg-indigo-50">Review AI Grades</button>
              </div>
              <div className="bg-white/10 backdrop-blur-sm p-3 rounded-lg flex items-start gap-3">
                <AlertTriangle size={16} className="text-orange-300 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold mb-1 text-orange-200">Plagiarism Detected</p>
                  <p className="text-xs text-indigo-100">3 submissions show >40% similarity in the React Hooks assignment.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <BarChart size={18} className="text-gray-400" /> Recent Performance
            </h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-gray-600 dark:text-gray-400">Class Average</span>
                  <span className="text-gray-900 dark:text-white">82%</span>
                </div>
                <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full">
                  <div className="h-full bg-green-500 rounded-full" style={{ width: '82%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs font-bold mb-1">
                  <span className="text-gray-600 dark:text-gray-400">On-Time Submissions</span>
                  <span className="text-gray-900 dark:text-white">94%</span>
                </div>
                <div className="w-full h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: '94%' }}></div>
                </div>
              </div>
            </div>
            <button className="w-full mt-6 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-center justify-center gap-2">
              View Detailed Analytics
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
