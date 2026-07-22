"use client";
import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Video, FileText } from "lucide-react";

export default function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState("October 2026");

  const events = [
    { date: 15, title: "System Design Live", type: "class", time: "10:00 AM" },
    { date: 18, title: "React Assessment Due", type: "assignment", time: "11:59 PM" },
    { date: 22, title: "Mid-Term Exam", type: "exam", time: "2:00 PM" },
  ];

  // Generate calendar grid
  const daysInMonth = 31;
  const startingDayOfWeek = 4; // Assuming Oct 1st is Thursday for mock
  
  const renderDays = () => {
    const days = [];
    
    // Empty cells
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(<div key={`empty-${i}`} className="min-h-[120px] p-2 border-r border-b border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/30"></div>);
    }
    
    // Actual days
    for (let i = 1; i <= daysInMonth; i++) {
      const dayEvents = events.filter(e => e.date === i);
      const isToday = i === 15;
      
      days.push(
        <div key={i} className={`min-h-[120px] p-3 border-r border-b border-gray-200 dark:border-gray-700 transition-colors hover:bg-gray-50 dark:hover:bg-gray-700/30 ${isToday ? 'bg-primary-50 dark:bg-primary-900/10' : 'bg-white dark:bg-gray-800'}`}>
          <div className="flex justify-between items-start mb-2">
            <span className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold ${isToday ? 'bg-primary-600 text-white' : 'text-gray-700 dark:text-gray-300'}`}>
              {i}
            </span>
          </div>
          
          <div className="space-y-1.5">
            {dayEvents.map((evt, idx) => (
              <div 
                key={idx} 
                className={`px-2 py-1.5 rounded text-xs font-bold truncate cursor-pointer ${
                  evt.type === 'class' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' :
                  evt.type === 'assignment' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300' :
                  'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300'
                }`}
              >
                {evt.time} - {evt.title}
              </div>
            ))}
          </div>
        </div>
      );
    }
    
    return days;
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Calendar</h1>
          <p className="text-gray-500">Manage your schedule, deadlines, and live sessions.</p>
        </div>
        
        <div className="flex bg-white dark:bg-gray-800 rounded-lg p-1 border border-gray-200 dark:border-gray-700 shadow-sm">
          <button className="px-4 py-1.5 bg-gray-100 dark:bg-gray-700 rounded-md text-sm font-bold shadow-sm">Month</button>
          <button className="px-4 py-1.5 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-md text-sm font-medium">Week</button>
          <button className="px-4 py-1.5 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-md text-sm font-medium">Day</button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm overflow-hidden">
        {/* Calendar Toolbar */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">{currentMonth}</h2>
          <div className="flex items-center gap-2">
            <button className="p-2 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              <ChevronLeft size={20} />
            </button>
            <button className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-bold hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              Today
            </button>
            <button className="p-2 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
        
        {/* Calendar Grid */}
        <div>
          {/* Days Header */}
          <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="py-3 text-center text-sm font-bold text-gray-500 uppercase tracking-wider border-r border-gray-200 dark:border-gray-700 last:border-r-0">
                {day}
              </div>
            ))}
          </div>
          
          {/* Days Grid */}
          <div className="grid grid-cols-7 border-l border-t-0 border-gray-200 dark:border-gray-700">
            {renderDays()}
          </div>
        </div>
      </div>
    </div>
  );
}
