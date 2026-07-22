"use client";
import React from "react";
import { BookOpenCheck, Calendar, Trophy, AlertCircle, FileText, Download, TrendingUp } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function ExamsPage() {
  const resultTrend = [
    { exam: 'Term 1', math: 85, science: 82, english: 88 },
    { exam: 'Midterm', math: 88, science: 85, english: 90 },
    { exam: 'Term 2', math: 92, science: 88, english: 92 },
  ];

  const upcomingExams = [
    { id: 1, subject: "Advanced Mathematics", type: "Final Exam", date: "Nov 15, 2024", time: "09:00 AM - 12:00 PM", room: "Hall B", readiness: 85 },
    { id: 2, subject: "Physics", type: "Practical Exam", date: "Nov 18, 2024", time: "10:00 AM - 12:00 PM", room: "Lab 4", readiness: 70 },
  ];

  const recentResults = [
    { id: 1, subject: "World History", type: "Midterm", score: "92/100", grade: "A-", rank: "4th in Class", date: "Oct 10" },
    { id: 2, subject: "English Literature", type: "Midterm", score: "88/100", grade: "B+", rank: "8th in Class", date: "Oct 08" },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Exams & Results</h1>
          <p className="text-gray-500">Monitor Emma's examination schedules, readiness scores, and academic outcomes.</p>
        </div>
        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow-sm flex items-center justify-center gap-2 transition-colors">
          <Download size={18} /> Download Master Report Card
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Upcoming Exams - 2/3 width */}
        <div className="lg:col-span-2 space-y-8">
          
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Calendar className="text-blue-600" /> Upcoming Examinations
              </h2>
            </div>
            
            <div className="space-y-4">
              {upcomingExams.map((exam) => (
                <div key={exam.id} className="p-4 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 hover:border-blue-300 transition-colors">
                  <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">{exam.subject}</h3>
                      <p className="text-sm text-gray-500 font-medium">{exam.type}</p>
                    </div>
                    <button className="px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold shadow-sm flex items-center gap-2">
                      <FileText size={14} /> Hall Ticket
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Date & Time</p>
                      <p className="font-bold text-gray-900 dark:text-white">{exam.date}</p>
                      <p className="text-gray-600 dark:text-gray-400">{exam.time}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Venue</p>
                      <p className="font-bold text-gray-900 dark:text-white">{exam.room}</p>
                    </div>
                    <div className="col-span-2">
                      <div className="flex justify-between items-end mb-1">
                        <p className="text-gray-500 text-xs uppercase tracking-wider">AI Exam Readiness</p>
                        <span className="font-bold text-blue-600 text-sm">{exam.readiness}%</span>
                      </div>
                      <div className="h-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-600 rounded-full" style={{ width: `${exam.readiness}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Results */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Trophy className="text-orange-500" /> Recent Results
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-800 text-xs uppercase tracking-wider text-gray-500 font-bold">
                    <th className="pb-3 px-4">Subject</th>
                    <th className="pb-3 px-4">Score</th>
                    <th className="pb-3 px-4">Grade</th>
                    <th className="pb-3 px-4">Class Rank</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800/50">
                  {recentResults.map((res) => (
                    <tr key={res.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                      <td className="py-4 px-4">
                        <p className="text-sm font-bold text-gray-900 dark:text-white">{res.subject}</p>
                        <p className="text-xs text-gray-500">{res.type} • {res.date}</p>
                      </td>
                      <td className="py-4 px-4 text-sm font-bold text-gray-900 dark:text-white">{res.score}</td>
                      <td className="py-4 px-4">
                        <span className="px-2 py-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded text-sm font-bold">
                          {res.grade}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-sm text-gray-600 dark:text-gray-400">{res.rank}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>

        {/* Right Sidebar - 1/3 width */}
        <div className="space-y-8">
          
          {/* AI Insights & Readiness */}
          <div className="bg-gradient-to-b from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-900 border border-blue-100 dark:border-blue-900/30 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <TrendingUp className="text-blue-600" /> Exam Insights
            </h2>
            <div className="space-y-4">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                Emma's performance is consistently tracking upwards across all core subjects. 
              </p>
              <div className="p-3 bg-orange-50 dark:bg-orange-900/20 border border-orange-100 dark:border-orange-900/30 rounded-lg text-sm">
                <strong className="text-orange-700 dark:text-orange-400 block mb-1">Attention Required:</strong>
                Her Physics practical readiness is currently at 70%. We recommend reviewing Lab Module 3 before next week.
              </div>
            </div>
          </div>

          {/* Performance Chart */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Score Progression</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={resultTrend}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="exam" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip cursor={{fill: '#f3f4f6'}} contentStyle={{ borderRadius: '8px' }} />
                  <Bar dataKey="math" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="science" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="english" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4 mt-4 text-xs text-gray-500 font-bold">
              <span className="flex items-center gap-1"><div className="w-3 h-3 bg-blue-500 rounded-sm"></div> Math</span>
              <span className="flex items-center gap-1"><div className="w-3 h-3 bg-purple-500 rounded-sm"></div> Science</span>
              <span className="flex items-center gap-1"><div className="w-3 h-3 bg-green-500 rounded-sm"></div> English</span>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
