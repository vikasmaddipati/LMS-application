"use client";
import React, { useState } from "react";
import { 
  Video, 
  Plus, 
  Search, 
  Calendar, 
  MoreVertical, 
  Users, 
  Clock,
  Mic,
  MonitorUp,
  BrainCircuit,
  MessageSquare,
  CircleDot as RecordCircle
} from "lucide-react";

export default function InstructorLiveClassesPage() {
  const [activeTab, setActiveTab] = useState("upcoming");

  const sessions = [
    {
      id: 1,
      title: "Advanced State Management in React",
      course: "CS401",
      date: "Today, 10:00 AM",
      duration: "1h 30m",
      status: "Starting Soon",
      enrolled: 42,
      type: "Lecture"
    },
    {
      id: 2,
      title: "Weekly Office Hours",
      course: "All Students",
      date: "Tomorrow, 2:00 PM",
      duration: "1h 00m",
      status: "Scheduled",
      enrolled: 15,
      type: "Office Hours"
    },
    {
      id: 3,
      title: "System Architecture Lab",
      course: "CS505",
      date: "Jul 24, 2026",
      duration: "2h 00m",
      status: "Scheduled",
      enrolled: 28,
      type: "Lab"
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <Video className="text-blue-600" size={32} /> Live Classes
          </h1>
          <p className="text-gray-500 mt-1">Host virtual classrooms, office hours, and labs with AI-assisted moderation.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-2">
            <Calendar size={18} /> Schedule
          </button>
          <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg text-sm font-bold shadow-sm hover:from-blue-700 hover:to-indigo-700 transition-colors flex items-center gap-2">
            <Plus size={18} /> Start Instant Meeting
          </button>
        </div>
      </div>

      {/* Quick Actions & KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <p className="text-sm font-bold text-gray-500 mb-1">Upcoming Classes</p>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            3 <Calendar size={20} className="text-blue-500" />
          </h2>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <p className="text-sm font-bold text-gray-500 mb-1">Avg. Attendance</p>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            87% <Users size={20} className="text-green-500" />
          </h2>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <p className="text-sm font-bold text-gray-500 mb-1">Recorded Sessions</p>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            24 <RecordCircle size={20} className="text-red-500" />
          </h2>
        </div>
        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-5 rounded-xl shadow-sm text-white flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-2">
            <MonitorUp size={18} />
            <span className="font-bold text-sm">Hardware Check</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 text-xs bg-white/20 px-2 py-1 rounded"><Video size={12} /> OK</span>
            <span className="flex items-center gap-1 text-xs bg-white/20 px-2 py-1 rounded"><Mic size={12} /> OK</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (Main List) */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg w-full md:w-auto">
              {['Upcoming', 'Past Sessions', 'Recordings'].map(tab => (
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
                  placeholder="Search classes..."
                  className="w-full pl-9 pr-3 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {sessions.map(session => (
              <div key={session.id} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-xl flex items-center justify-center shrink-0">
                      <Video size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-900 dark:text-white">{session.title}</h3>
                      <p className="text-sm text-gray-500 mt-1">{session.course} • {session.type}</p>
                    </div>
                  </div>
                  <button className="text-gray-400 hover:text-gray-900 dark:hover:text-white">
                    <MoreVertical size={18} />
                  </button>
                </div>
                
                <div className="flex flex-wrap gap-4 mb-6 pt-4 border-t border-gray-100 dark:border-gray-800">
                  <span className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                    <Calendar size={14} className="text-gray-400" /> {session.date}
                  </span>
                  <span className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                    <Clock size={14} className="text-gray-400" /> {session.duration}
                  </span>
                  <span className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                    <Users size={14} className="text-gray-400" /> {session.enrolled} Students
                  </span>
                </div>

                <div className="flex gap-3">
                  {session.status === 'Starting Soon' ? (
                    <button className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2 animate-pulse">
                      <Video size={16} /> Join Class
                    </button>
                  ) : (
                    <button className="flex-1 py-2 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700 font-bold text-sm rounded-lg transition-colors flex items-center justify-center gap-2">
                      View Details
                    </button>
                  )}
                  <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-bold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    Copy Link
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column (AI & Tools) */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <BrainCircuit size={18} className="text-purple-500" /> AI Class Assistant
            </h3>
            <div className="space-y-4">
              <div className="p-3 bg-purple-50 dark:bg-purple-900/10 rounded-lg border border-purple-100 dark:border-purple-900/20">
                <p className="text-xs font-bold text-purple-800 dark:text-purple-400 mb-1">Auto-Attendance Enabled</p>
                <p className="text-xs text-purple-600 dark:text-purple-300">The AI will automatically track student presence and attention levels during live sessions.</p>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                <p className="text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Smart Summaries</p>
                <p className="text-xs text-gray-500">Post-class transcripts and actionable summaries will be generated instantly.</p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Virtual Whiteboard</h3>
            <div className="aspect-video bg-gray-100 dark:bg-gray-800 rounded-lg flex flex-col items-center justify-center border-2 border-dashed border-gray-200 dark:border-gray-700">
              <MonitorUp size={32} className="text-gray-400 mb-2" />
              <p className="text-xs font-bold text-gray-500">Prepare your board before class</p>
            </div>
            <button className="w-full mt-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
              Open Board
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
