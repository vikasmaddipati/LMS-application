"use client";
import React, { useState } from "react";
import { CheckCircle2, Clock, AlertTriangle, Search, Filter, PlayCircle, Lock } from "lucide-react";

export default function QuizzesPage() {
  const [activeTab, setActiveTab] = useState("active");

  const quizzes = [
    {
      id: 1,
      title: "Mid-Term Evaluation: React Patterns",
      course: "Advanced Next.js Architecture",
      status: "active",
      questions: 45,
      timeLimit: "60 mins",
      due: "Today, 11:59 PM",
      priority: "high"
    },
    {
      id: 2,
      title: "Module 3 Checkpoint",
      course: "Design Systems & UI Engineering",
      status: "upcoming",
      questions: 15,
      timeLimit: "20 mins",
      due: "Oct 25, 2026",
      locked: true
    },
    {
      id: 3,
      title: "TypeScript Fundamentals Assessment",
      course: "TypeScript for Enterprise",
      status: "graded",
      score: "92%",
      questions: 30,
      timeTaken: "42 mins",
      completedDate: "Oct 12, 2026"
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Quizzes & Exams</h1>
          <p className="text-gray-500">Assess your knowledge and track your performance.</p>
        </div>
        
        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search assessments..." 
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
            <Filter size={18} /> Filter
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase">Action Required</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">1 Active</p>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase">Average Time</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">24 Mins</p>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase">Avg. Score</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">88%</p>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm overflow-hidden">
        <div className="flex space-x-8 px-6 border-b border-gray-200 dark:border-gray-700">
          {['Active', 'Upcoming', 'Graded'].map((tab) => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab.toLowerCase())}
              className={`py-4 text-sm font-bold border-b-2 transition-colors ${
                activeTab === tab.toLowerCase() ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        
        <div className="p-6">
          <div className="space-y-4">
            {quizzes.filter(q => q.status === activeTab).map((quiz) => (
              <div key={quiz.id} className="flex flex-col lg:flex-row items-start lg:items-center justify-between p-5 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-primary-300 transition-colors">
                <div className="mb-4 lg:mb-0">
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">{quiz.title}</h3>
                    {quiz.priority === "high" && <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded">Urgent</span>}
                  </div>
                  <p className="text-sm text-gray-500 font-medium mb-3">{quiz.course}</p>
                  
                  <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center gap-1.5"><CheckCircle2 size={16} /> {quiz.questions} Questions</div>
                    {quiz.timeLimit && <div className="flex items-center gap-1.5"><Clock size={16} /> {quiz.timeLimit} Limit</div>}
                    {quiz.due && <div className="flex items-center gap-1.5 text-orange-600 font-medium"><AlertTriangle size={16} /> Due: {quiz.due}</div>}
                    {quiz.completedDate && <div>Completed: {quiz.completedDate}</div>}
                  </div>
                </div>

                <div className="w-full lg:w-auto flex justify-end">
                  {quiz.status === 'active' && (
                    <button className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg transition-colors w-full lg:w-auto justify-center shadow-sm">
                      <PlayCircle size={18} /> Start Quiz
                    </button>
                  )}
                  {quiz.status === 'upcoming' && (
                    <button disabled className="flex items-center gap-2 px-6 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-400 font-bold rounded-lg cursor-not-allowed w-full lg:w-auto justify-center">
                      <Lock size={18} /> Locked
                    </button>
                  )}
                  {quiz.status === 'graded' && (
                    <div className="flex flex-col items-end">
                      <span className="text-2xl font-black text-green-600">{quiz.score}</span>
                      <button className="text-sm text-primary-600 font-bold hover:underline mt-1">View Results</button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {quizzes.filter(q => q.status === activeTab).length === 0 && (
              <div className="text-center py-12 text-gray-500">
                No {activeTab} quizzes found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
