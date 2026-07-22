"use client";
import React, { useState } from "react";
import { 
  BarChart, 
  TrendingUp, 
  Users, 
  BookOpen, 
  Clock, 
  Download, 
  Filter, 
  Calendar,
  MoreVertical,
  BrainCircuit,
  FileText,
  PieChart,
  Target
} from "lucide-react";

export default function InstructorReportsPage() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <BarChart className="text-blue-600" size={32} /> Reports & Analytics
          </h1>
          <p className="text-gray-500 mt-1">Enterprise academic intelligence and learning analytics.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-2">
            <Filter size={18} /> Filters
          </button>
          <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg text-sm font-bold shadow-sm hover:from-blue-700 hover:to-indigo-700 transition-colors flex items-center gap-2">
            <Download size={18} /> Export Data
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-gray-200 dark:border-gray-800 no-scrollbar">
        {['Overview', 'Student Performance', 'Attendance Trends', 'Assessment Analysis', 'Course Engagement', 'Custom Reports'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab.toLowerCase().replace(' ', '-'))}
            className={`px-4 py-2 rounded-t-lg text-sm font-bold transition-colors whitespace-nowrap ${
              activeTab === tab.toLowerCase().replace(' ', '-') 
                ? "bg-white dark:bg-gray-900 text-blue-600 border-t border-l border-r border-gray-200 dark:border-gray-800 -mb-px relative z-10" 
                : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <p className="text-sm font-bold text-gray-500">Average Class Grade</p>
            <div className="p-2 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-lg">
              <TrendingUp size={16} />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">84.2%</h2>
          <p className="text-xs font-medium text-green-600 mt-2 flex items-center gap-1">
            +2.4% <span className="text-gray-400">vs last semester</span>
          </p>
        </div>
        
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <p className="text-sm font-bold text-gray-500">Overall Attendance</p>
            <div className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg">
              <Users size={16} />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">91.5%</h2>
          <p className="text-xs font-medium text-red-500 mt-2 flex items-center gap-1">
            -1.2% <span className="text-gray-400">vs last month</span>
          </p>
        </div>
        
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <p className="text-sm font-bold text-gray-500">Assignment Completion</p>
            <div className="p-2 bg-purple-50 dark:bg-purple-900/20 text-purple-600 rounded-lg">
              <BookOpen size={16} />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white">96.8%</h2>
          <p className="text-xs font-medium text-green-600 mt-2 flex items-center gap-1">
            +0.5% <span className="text-gray-400">vs last week</span>
          </p>
        </div>

        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-5 rounded-xl shadow-sm text-white relative overflow-hidden">
          <BrainCircuit size={100} className="absolute -right-6 -bottom-6 text-white/10" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2 text-indigo-100">
              <Target size={16} />
              <span className="text-sm font-bold">AI At-Risk Alert</span>
            </div>
            <h2 className="text-3xl font-bold mb-1">4 Students</h2>
            <p className="text-xs text-indigo-100 mb-4">Are showing signs of disengagement across 2 active courses.</p>
            <button className="px-3 py-1.5 bg-white text-indigo-700 text-xs font-bold rounded-lg shadow-sm hover:bg-indigo-50 transition-colors">
              View Insights
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Charts Area */}
        <div className="lg:col-span-2 space-y-8">
          
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-gray-900 dark:text-white text-lg">Grade Distribution</h3>
              <select className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2 font-medium outline-none">
                <option>CS401: Advanced React</option>
                <option>CS505: Architecture</option>
              </select>
            </div>
            <div className="h-64 flex items-end justify-between gap-2 px-2 relative">
              {/* Grid Lines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-10 dark:opacity-20 z-0">
                {[1,2,3,4].map(i => <div key={i} className="w-full h-px bg-gray-500"></div>)}
              </div>
              
              {/* Bars */}
              <div className="w-full flex justify-between items-end gap-2 z-10 px-4">
                {[
                  { grade: "A+", count: 12, height: "h-[80%]", color: "bg-green-500" },
                  { grade: "A", count: 24, height: "h-[100%]", color: "bg-green-400" },
                  { grade: "B+", count: 18, height: "h-[60%]", color: "bg-blue-400" },
                  { grade: "B", count: 14, height: "h-[45%]", color: "bg-blue-300" },
                  { grade: "C+", count: 8, height: "h-[30%]", color: "bg-yellow-400" },
                  { grade: "C", count: 4, height: "h-[15%]", color: "bg-yellow-500" },
                  { grade: "D/F", count: 2, height: "h-[5%]", color: "bg-red-500" },
                ].map((item, i) => (
                  <div key={i} className="flex flex-col items-center gap-2 flex-1 group">
                    <div className="text-xs font-bold text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">{item.count}</div>
                    <div className={`w-full max-w-[40px] rounded-t-sm ${item.height} ${item.color} shadow-sm group-hover:brightness-110 transition-all`}></div>
                    <div className="text-xs font-bold text-gray-500">{item.grade}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-gray-900 dark:text-white text-lg">Engagement vs Performance</h3>
              <button className="text-gray-400 hover:text-gray-900 dark:hover:text-white"><MoreVertical size={18}/></button>
            </div>
            <div className="flex items-center justify-center h-64 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-800 border-dashed">
              <p className="text-sm font-bold text-gray-400 flex items-center gap-2">
                <PieChart size={18} /> Scatter Plot Visualization (Apache ECharts)
              </p>
            </div>
          </div>

        </div>

        {/* Right Sidebar (Reports list & AI) */}
        <div className="space-y-6">
          
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Scheduled Reports</h3>
            <div className="space-y-3">
              {[
                { title: "Weekly Attendance Summary", schedule: "Every Friday", format: "PDF" },
                { title: "Department KPI Review", schedule: "Monthly (1st)", format: "Excel" },
                { title: "At-Risk Student Watchlist", schedule: "Every Monday", format: "Email" }
              ].map((report, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <div className="p-2 bg-white dark:bg-gray-700 rounded-lg text-blue-600 dark:text-blue-400 shrink-0 shadow-sm">
                    <FileText size={16} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 dark:text-white">{report.title}</h4>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                      <Clock size={12}/> {report.schedule} • {report.format}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-4 py-2 border border-dashed border-gray-300 dark:border-gray-700 rounded-lg text-sm font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
              + Schedule New Report
            </button>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 shadow-sm">
             <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <BrainCircuit className="text-purple-600" size={18} /> Ask AI Analytics
            </h3>
            <div className="p-3 bg-purple-50 dark:bg-purple-900/10 rounded-xl border border-purple-100 dark:border-purple-900/30 mb-4">
              <p className="text-xs text-purple-800 dark:text-purple-300 italic">
                "Which topic in CS401 had the lowest average score in the Midterm exam?"
              </p>
            </div>
            <div className="relative">
              <input 
                type="text" 
                placeholder="Ask a question about your data..."
                className="w-full pl-3 pr-10 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
              <button className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors">
                <TrendingUp size={14} />
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
