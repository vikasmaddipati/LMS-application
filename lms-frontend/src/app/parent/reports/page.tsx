"use client";
import React from "react";
import { BarChart3, TrendingUp, Download, Share2, FileText, Calendar, PieChart as PieChartIcon } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

export default function ReportsPage() {
  const radarData = [
    { subject: 'Math', score: 95, fullMark: 100 },
    { subject: 'Physics', score: 85, fullMark: 100 },
    { subject: 'Chemistry', score: 88, fullMark: 100 },
    { subject: 'Biology', score: 92, fullMark: 100 },
    { subject: 'English', score: 90, fullMark: 100 },
    { subject: 'History', score: 80, fullMark: 100 },
  ];

  const attendanceData = [
    { month: 'Aug', present: 20, absent: 1 },
    { month: 'Sep', present: 21, absent: 0 },
    { month: 'Oct', present: 19, absent: 2 },
    { month: 'Nov', present: 14, absent: 1 },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Executive Analytics</h1>
          <p className="text-gray-500">Comprehensive academic, attendance, and behavioral reporting.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-bold shadow-sm flex items-center gap-2">
            <Share2 size={18} /> Share Report
          </button>
          <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow-sm flex items-center gap-2">
            <Download size={18} /> Export PDF
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Current GPA</p>
          <div className="flex items-end gap-3">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white">3.85</h2>
            <span className="text-sm font-bold text-green-500 flex items-center mb-1">+0.12 <TrendingUp size={14} className="ml-1"/></span>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Attendance</p>
          <div className="flex items-end gap-3">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white">95%</h2>
            <span className="text-sm font-bold text-gray-400 mb-1">YTD</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Class Rank</p>
          <div className="flex items-end gap-3">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white">4th</h2>
            <span className="text-sm font-bold text-gray-400 mb-1">out of 120</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-xl border border-blue-100 dark:border-blue-900/30 shadow-sm">
          <p className="text-sm font-bold text-blue-800 dark:text-blue-300 uppercase tracking-wider mb-2">AI Status</p>
          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-bold text-green-700 dark:text-green-400">On Track</h2>
            <p className="text-xs text-blue-600 dark:text-blue-300">No interventions required.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Subject Strengths (Radar) */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <PieChartIcon size={20} className="text-purple-500" /> Subject Proficiency
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="subject" tick={{fill: '#6b7280', fontSize: 12, fontWeight: 'bold'}} />
                <Radar name="Score" dataKey="score" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.5} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Attendance Trends (Bar) */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <Calendar size={20} className="text-blue-500" /> Monthly Attendance
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                <YAxis hide />
                <Tooltip cursor={{fill: '#f3f4f6'}} contentStyle={{ borderRadius: '8px' }} />
                <Bar dataKey="present" stackId="a" fill="#3b82f6" radius={[0, 0, 4, 4]} />
                <Bar dataKey="absent" stackId="a" fill="#f87171" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-4 mt-4 justify-center text-xs font-bold text-gray-500">
            <span className="flex items-center gap-1"><div className="w-3 h-3 bg-blue-500 rounded-sm"></div> Present</span>
            <span className="flex items-center gap-1"><div className="w-3 h-3 bg-red-400 rounded-sm"></div> Absent</span>
          </div>
        </div>

      </div>

      {/* Recent Activity Table */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Latest Academic Reports</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 text-xs uppercase tracking-wider text-gray-500 font-bold">
                <th className="pb-3 px-4">Report Type</th>
                <th className="pb-3 px-4">Term/Date</th>
                <th className="pb-3 px-4">Generated By</th>
                <th className="pb-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800/50">
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                <td className="py-4 px-4 font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                  <FileText size={16} className="text-blue-500" /> Midterm Comprehensive Report
                </td>
                <td className="py-4 px-4 text-sm text-gray-600 dark:text-gray-400">Fall 2024</td>
                <td className="py-4 px-4 text-sm text-gray-600 dark:text-gray-400">System (AI)</td>
                <td className="py-4 px-4 text-right">
                  <button className="text-blue-600 font-bold text-sm hover:underline">View PDF</button>
                </td>
              </tr>
              <tr className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                <td className="py-4 px-4 font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                  <FileText size={16} className="text-blue-500" /> Term 1 Final Transcript
                </td>
                <td className="py-4 px-4 text-sm text-gray-600 dark:text-gray-400">Spring 2024</td>
                <td className="py-4 px-4 text-sm text-gray-600 dark:text-gray-400">Registrar Office</td>
                <td className="py-4 px-4 text-right">
                  <button className="text-blue-600 font-bold text-sm hover:underline">View PDF</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
