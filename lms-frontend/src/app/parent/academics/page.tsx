"use client";
import React, { useState } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Target, TrendingUp, BookOpen, Brain, Download, ChevronDown } from "lucide-react";

export default function AcademicProgressPage() {
  const [activeTab, setActiveTab] = useState("overview");

  const trendData = [
    { term: 'Term 1', gpa: 3.5 },
    { term: 'Term 2', gpa: 3.6 },
    { term: 'Term 3', gpa: 3.8 },
    { term: 'Midterm', gpa: 3.7 },
    { term: 'Current', gpa: 3.9 },
  ];

  const subjectData = [
    { subject: 'Math', score: 95, fullMark: 100 },
    { subject: 'Science', score: 88, fullMark: 100 },
    { subject: 'History', score: 92, fullMark: 100 },
    { subject: 'English', score: 85, fullMark: 100 },
    { subject: 'Art', score: 98, fullMark: 100 },
    { subject: 'PE', score: 100, fullMark: 100 },
  ];

  const recentGrades = [
    { id: 1, subject: "Advanced Mathematics", assignment: "Calculus Midterm", grade: "A (95%)", date: "Oct 12", type: "Exam" },
    { id: 2, subject: "Physics Lab", assignment: "Thermodynamics Report", grade: "B+ (88%)", date: "Oct 10", type: "Project" },
    { id: 3, subject: "World History", assignment: "WWII Essay Draft", grade: "A- (92%)", date: "Oct 08", type: "Homework" },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Academic Progress</h1>
          <p className="text-gray-500">Track Emma's grades, subject mastery, and overall academic health.</p>
        </div>
        <button className="px-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 shadow-sm flex items-center gap-2">
          <Download size={18} /> Download Report Card
        </button>
      </div>

      <div className="flex space-x-8 border-b border-gray-200 dark:border-gray-800">
        {['Overview', 'Gradebook', 'Assessments', 'Milestones'].map((tab) => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab.toLowerCase())}
            className={`py-4 text-sm font-bold border-b-2 transition-colors ${
              activeTab === tab.toLowerCase() ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="space-y-8">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center">
                  <TrendingUp size={20} />
                </div>
                <span className="text-green-600 text-sm font-bold flex items-center gap-1">+0.1</span>
              </div>
              <p className="text-sm font-bold text-gray-500 uppercase">Current GPA</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">3.9 / 4.0</p>
            </div>
            
            <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center">
                  <BookOpen size={20} />
                </div>
                <span className="text-gray-400 text-sm font-bold flex items-center gap-1">On Track</span>
              </div>
              <p className="text-sm font-bold text-gray-500 uppercase">Credits Earned</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">45 / 60</p>
            </div>

            <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-green-100 text-green-600 rounded-lg flex items-center justify-center">
                  <Target size={20} />
                </div>
              </div>
              <p className="text-sm font-bold text-gray-500 uppercase">Class Rank</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">Top 5%</p>
            </div>

            <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center">
                  <Brain size={20} />
                </div>
              </div>
              <p className="text-sm font-bold text-gray-500 uppercase">Strongest Subject</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">Mathematics</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* GPA Trend Chart */}
            <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">GPA Trend (Year-over-Year)</h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="term" axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#6b7280'}} domain={[3.0, 4.0]} />
                    <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Line type="monotone" dataKey="gpa" stroke="#2563eb" strokeWidth={3} dot={{r: 4, fill: '#2563eb'}} activeDot={{r: 6}} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Subject Mastery Radar */}
            <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Subject Mastery Map</h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={subjectData}>
                    <PolarGrid stroke="#e5e7eb" />
                    <PolarAngleAxis dataKey="subject" tick={{fill: '#4b5563', fontSize: 12, fontWeight: 600}} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar name="Emma" dataKey="score" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.5} />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Grades List */}
            <div className="lg:col-span-2 bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Recent Grades</h2>
                <button className="text-sm font-bold text-blue-600 hover:underline">View Gradebook</button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-800 text-xs uppercase tracking-wider text-gray-500 font-bold">
                      <th className="pb-3 px-4">Subject</th>
                      <th className="pb-3 px-4">Assignment / Exam</th>
                      <th className="pb-3 px-4">Type</th>
                      <th className="pb-3 px-4">Date</th>
                      <th className="pb-3 px-4 text-right">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800/50">
                    {recentGrades.map((grade) => (
                      <tr key={grade.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                        <td className="py-4 px-4 text-sm font-bold text-gray-900 dark:text-white">{grade.subject}</td>
                        <td className="py-4 px-4 text-sm text-gray-600 dark:text-gray-300">{grade.assignment}</td>
                        <td className="py-4 px-4 text-sm">
                          <span className={`px-2 py-1 rounded text-xs font-bold ${
                            grade.type === 'Exam' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' :
                            grade.type === 'Project' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                            'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
                          }`}>
                            {grade.type}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-500 font-medium">{grade.date}</td>
                        <td className="py-4 px-4 text-sm font-bold text-right text-gray-900 dark:text-white">{grade.grade}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
