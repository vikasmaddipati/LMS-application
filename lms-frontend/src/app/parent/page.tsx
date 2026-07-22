"use client";
import React from "react";
import { TrendingUp, Clock, AlertTriangle, CheckCircle2, ChevronRight, BrainCircuit, Calendar, FileText, Bell } from "lucide-react";

export default function ParentDashboard() {
  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-blue-600 via-indigo-700 to-purple-800 rounded-2xl p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div className="absolute bottom-0 right-1/4 w-48 h-48 bg-blue-400 opacity-20 rounded-full blur-2xl translate-y-1/2"></div>
        
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">Welcome back, Sarah!</h1>
          <p className="text-blue-100 mb-6 max-w-2xl text-lg">Here is your daily command center for Emma's academic journey. All systems are looking healthy today.</p>
          
          <div className="flex flex-wrap gap-4">
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-4 py-3 flex items-center gap-4">
              <div className="p-2 bg-green-500/20 rounded-lg text-green-300">
                <CheckCircle2 size={24} />
              </div>
              <div>
                <p className="text-xs font-medium text-blue-100 uppercase tracking-wider">Academic Health</p>
                <p className="text-xl font-bold">Excellent (92%)</p>
              </div>
            </div>
            
            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-4 py-3 flex items-center gap-4">
              <div className="p-2 bg-blue-500/20 rounded-lg text-blue-300">
                <TrendingUp size={24} />
              </div>
              <div>
                <p className="text-xs font-medium text-blue-100 uppercase tracking-wider">Current GPA</p>
                <p className="text-xl font-bold">3.8 / 4.0</p>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl px-4 py-3 flex items-center gap-4">
              <div className="p-2 bg-purple-500/20 rounded-lg text-purple-300">
                <Clock size={24} />
              </div>
              <div>
                <p className="text-xs font-medium text-blue-100 uppercase tracking-wider">Attendance</p>
                <p className="text-xl font-bold">98%</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column - 2/3 */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Today's Overview */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Calendar className="text-blue-600" /> Today's Overview
              </h2>
              <button className="text-sm font-bold text-blue-600 hover:underline">Full Schedule</button>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800">
                <div className="w-16 text-center shrink-0">
                  <p className="text-sm font-bold text-gray-900 dark:text-white">10:00 AM</p>
                  <p className="text-xs text-gray-500">45 mins</p>
                </div>
                <div className="w-1 h-12 bg-blue-500 rounded-full shrink-0"></div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white">Advanced Mathematics</h3>
                  <p className="text-sm text-gray-500">Room 302 • Dr. Peterson</p>
                </div>
              </div>
              
              <div className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800">
                <div className="w-16 text-center shrink-0">
                  <p className="text-sm font-bold text-gray-900 dark:text-white">11:30 AM</p>
                  <p className="text-xs text-gray-500">60 mins</p>
                </div>
                <div className="w-1 h-12 bg-purple-500 rounded-full shrink-0"></div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white">Physics Lab</h3>
                  <p className="text-sm text-gray-500">Lab 4 • Mrs. Smith</p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Required / Alerts */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
              <AlertTriangle className="text-orange-500" /> Action Required
            </h2>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-xl bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/30">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-orange-100 dark:bg-orange-900/30 text-orange-600 rounded-lg">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">Missing Assignment</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">History Essay - Chapter 4 (Due Yesterday)</p>
                  </div>
                </div>
                <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 shadow-sm">
                  View
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Right Column - 1/3 */}
        <div className="space-y-8">
          
          {/* AI Parent Insights */}
          <div className="bg-gradient-to-b from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-900 border border-blue-100 dark:border-blue-900/30 rounded-2xl p-6 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10 text-blue-600">
              <BrainCircuit size={100} />
            </div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4 relative z-10">
              <BrainCircuit className="text-blue-600" /> AI Insights
            </h2>
            <div className="space-y-4 relative z-10">
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                Emma is showing a **15% improvement** in Mathematics this month compared to last month. Her engagement in class discussions has also increased.
              </p>
              <div className="bg-white dark:bg-gray-800 rounded-lg p-3 border border-gray-100 dark:border-gray-700 text-sm">
                <span className="font-bold text-gray-900 dark:text-white">Recommendation:</span> Encourage her to review the upcoming Physics module ahead of time, as this topic historically challenges her cohort.
              </div>
            </div>
          </div>

          {/* Recent Notifications */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <Bell className="text-gray-400" /> Recent Updates
            </h2>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="w-2 h-2 mt-1.5 rounded-full bg-blue-500 shrink-0"></div>
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">Grade Posted: A-</p>
                  <p className="text-xs text-gray-500">English Literature Midterm</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-2 h-2 mt-1.5 rounded-full bg-green-500 shrink-0"></div>
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">Attendance Logged</p>
                  <p className="text-xs text-gray-500">Arrived on time at 8:15 AM</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-2 h-2 mt-1.5 rounded-full bg-purple-500 shrink-0"></div>
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">New Announcement</p>
                  <p className="text-xs text-gray-500">Science Fair registration open</p>
                </div>
              </div>
            </div>
            <button className="w-full mt-6 py-2 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg text-sm font-bold text-gray-600 dark:text-gray-300 transition-colors">
              View All Notifications
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
