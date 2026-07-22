"use client";
import React, { useState } from "react";
import { 
  Calendar as CalendarIcon, 
  Plus, 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  Clock, 
  MapPin, 
  Users,
  BrainCircuit,
  Filter,
  CheckCircle,
  AlertTriangle
} from "lucide-react";

export default function InstructorCalendarPage() {
  const [activeTab, setActiveTab] = useState("week");

  // Dummy schedule data
  const schedule = [
    { time: "09:00 AM", duration: 1.5, title: "Advanced React (CS401)", type: "class", location: "Room 302 / Zoom", color: "bg-blue-100 dark:bg-blue-900/30 border-l-4 border-blue-500 text-blue-800 dark:text-blue-300" },
    { time: "11:00 AM", duration: 1, title: "Department Meeting", type: "meeting", location: "Conference Room B", color: "bg-purple-100 dark:bg-purple-900/30 border-l-4 border-purple-500 text-purple-800 dark:text-purple-300" },
    { time: "01:00 PM", duration: 2, title: "Office Hours", type: "office-hours", location: "Office 412", color: "bg-green-100 dark:bg-green-900/30 border-l-4 border-green-500 text-green-800 dark:text-green-300" },
    { time: "03:30 PM", duration: 1, title: "Student Counseling (Marcus C.)", type: "meeting", location: "Zoom", color: "bg-orange-100 dark:bg-orange-900/30 border-l-4 border-orange-500 text-orange-800 dark:text-orange-300" }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <CalendarIcon className="text-blue-600" size={32} /> Calendar & Scheduling
          </h1>
          <p className="text-gray-500 mt-1">Manage your academic schedule, office hours, and institutional events.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg text-sm font-bold shadow-sm hover:from-blue-700 hover:to-indigo-700 transition-colors flex items-center gap-2">
            <Plus size={18} /> New Event
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Sidebar (Mini Calendar & Filters) */}
        <div className="space-y-6">
          
          <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-gray-900 dark:text-white">July 2026</h3>
              <div className="flex gap-1">
                <button className="p-1 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"><ChevronLeft size={16} /></button>
                <button className="p-1 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"><ChevronRight size={16} /></button>
              </div>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-xs mb-2">
              <span className="font-bold text-gray-400">Su</span>
              <span className="font-bold text-gray-400">Mo</span>
              <span className="font-bold text-gray-400">Tu</span>
              <span className="font-bold text-gray-400">We</span>
              <span className="font-bold text-gray-400">Th</span>
              <span className="font-bold text-gray-400">Fr</span>
              <span className="font-bold text-gray-400">Sa</span>
            </div>
            <div className="grid grid-cols-7 gap-1 text-center text-sm">
              {[...Array(31)].map((_, i) => (
                <button 
                  key={i} 
                  className={`p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors ${
                    i + 1 === 21 ? 'bg-blue-600 text-white font-bold hover:bg-blue-700 dark:hover:bg-blue-700' : 'text-gray-700 dark:text-gray-300'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">My Calendars</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-gray-300" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Classes & Labs</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-4 h-4 text-green-600 rounded focus:ring-green-500 border-gray-300" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Office Hours</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-4 h-4 text-purple-600 rounded focus:ring-purple-500 border-gray-300" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Department Meetings</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" defaultChecked className="w-4 h-4 text-orange-600 rounded focus:ring-orange-500 border-gray-300" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Student Counseling</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 text-gray-600 rounded focus:ring-gray-500 border-gray-300" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Institutional Events</span>
              </label>
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-5 text-white shadow-sm">
            <h3 className="font-bold mb-3 flex items-center gap-2"><BrainCircuit size={18} /> Smart Scheduling</h3>
            <p className="text-xs text-indigo-100 mb-4 leading-relaxed">
              AI detects a conflict between your office hours and a newly scheduled Faculty Senate meeting on Friday.
            </p>
            <button className="w-full py-2 bg-white text-indigo-700 font-bold text-xs rounded-lg shadow-sm hover:bg-indigo-50 transition-colors">
              Reschedule Office Hours
            </button>
          </div>

        </div>

        {/* Right Area (Main Calendar View) */}
        <div className="lg:col-span-3 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden flex flex-col min-h-[600px]">
          
          {/* Calendar Toolbar */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4 bg-gray-50/50 dark:bg-gray-800/30">
            <div className="flex items-center gap-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Tuesday, July 21</h2>
              <div className="flex gap-1">
                <button className="p-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-gray-500 hover:text-gray-900 dark:hover:text-white shadow-sm transition-colors"><ChevronLeft size={16} /></button>
                <button className="px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-gray-700 dark:text-gray-300 text-sm font-bold shadow-sm transition-colors">Today</button>
                <button className="p-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md text-gray-500 hover:text-gray-900 dark:hover:text-white shadow-sm transition-colors"><ChevronRight size={16} /></button>
              </div>
            </div>
            
            <div className="flex gap-2 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
              {['Day', 'Week', 'Month'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab.toLowerCase())}
                  className={`px-4 py-1.5 rounded-md text-sm font-bold transition-colors ${
                    activeTab === tab.toLowerCase() 
                      ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm" 
                      : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Daily Schedule View (Simplified representation for UI) */}
          <div className="flex-1 p-6 overflow-y-auto relative">
            
            {/* Timeline Background */}
            <div className="absolute left-16 top-0 bottom-0 w-px bg-gray-200 dark:bg-gray-800 z-0"></div>

            <div className="space-y-8 relative z-10">
              {schedule.map((event, index) => (
                <div key={index} className="flex gap-6 group">
                  <div className="w-20 text-right pt-2 shrink-0">
                    <span className="text-sm font-bold text-gray-500">{event.time}</span>
                  </div>
                  <div className="relative">
                    <div className="absolute -left-[29px] top-3 w-3 h-3 rounded-full bg-blue-600 ring-4 ring-white dark:ring-gray-900"></div>
                  </div>
                  <div className={`flex-1 p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow cursor-pointer ${event.color}`}>
                    <h3 className="font-bold text-lg mb-2">{event.title}</h3>
                    <div className="flex flex-wrap gap-4 text-sm font-medium opacity-80">
                      <span className="flex items-center gap-1"><Clock size={16} /> {event.duration} Hour(s)</span>
                      <span className="flex items-center gap-1"><MapPin size={16} /> {event.location}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Current Time Indicator */}
            <div className="absolute left-6 right-6 top-[220px] flex items-center gap-2 z-20 pointer-events-none">
              <span className="text-xs font-bold text-red-600 bg-white dark:bg-gray-900 px-1">11:42 AM</span>
              <div className="flex-1 h-px bg-red-500 relative">
                <div className="absolute -left-1 -top-1 w-2 h-2 rounded-full bg-red-600"></div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
