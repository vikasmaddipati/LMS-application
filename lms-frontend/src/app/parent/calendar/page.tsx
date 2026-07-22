"use client";
import React, { useState } from "react";
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, MapPin, Video, AlertCircle, FileText, Download, CheckCircle2 } from "lucide-react";

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date(2024, 10, 15)); // Nov 15, 2024 (Mock)
  const [view, setView] = useState("month");

  const events = [
    { id: 1, title: "Advanced Math Final", type: "exam", date: "2024-11-15", time: "09:00 AM", location: "Hall B" },
    { id: 2, title: "Physics Lab Report Due", type: "assignment", date: "2024-11-16", time: "11:59 PM", location: "Online Portal" },
    { id: 3, title: "Parent-Teacher Meeting", type: "meeting", date: "2024-11-18", time: "02:00 PM", location: "Virtual (Zoom)" },
    { id: 4, title: "Thanksgiving Break", type: "holiday", date: "2024-11-28", endDate: "2024-11-29" }
  ];

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const daysInMonth = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
  const firstDay = getFirstDayOfMonth(currentDate.getFullYear(), currentDate.getMonth());
  
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const renderCalendarDays = () => {
    let days = [];
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="p-2 border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30"></div>);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const dayEvents = events.filter(e => e.date === dateStr || (e.endDate && e.date <= dateStr && e.endDate >= dateStr));
      const isToday = i === 15; // Mock today

      days.push(
        <div key={i} className={`min-h-[100px] p-2 border border-gray-100 dark:border-gray-800 ${isToday ? 'bg-blue-50/50 dark:bg-blue-900/10' : 'bg-white dark:bg-gray-900'} transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer`}>
          <div className={`text-sm font-bold w-6 h-6 flex items-center justify-center rounded-full mb-1 ${isToday ? 'bg-blue-600 text-white' : 'text-gray-700 dark:text-gray-300'}`}>
            {i}
          </div>
          <div className="space-y-1">
            {dayEvents.map(ev => (
              <div key={`${ev.id}-${i}`} className={`text-xs px-2 py-1 rounded truncate font-medium ${
                ev.type === 'exam' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                ev.type === 'assignment' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                ev.type === 'meeting' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' :
                'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
              }`}>
                {ev.time && <span className="mr-1">{ev.time.split(' ')[0]}</span>}
                {ev.title}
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
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Academic Calendar</h1>
          <p className="text-gray-500">Track Emma's schedule, deadlines, exams, and institutional events.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-bold shadow-sm flex items-center gap-2">
            <Download size={18} /> Sync Calendar
          </button>
          <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow-sm flex items-center gap-2">
            + Add Reminder
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Sidebar - AI Summary & Upcoming */}
        <div className="space-y-6">
          <div className="bg-gradient-to-b from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-900 border border-blue-100 dark:border-blue-900/30 rounded-2xl p-6 shadow-sm">
            <h2 className="text-sm font-bold text-blue-800 dark:text-blue-400 mb-4 flex items-center gap-2">
              <CheckCircle2 size={18} /> AI Daily Brief
            </h2>
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
              Emma has her Advanced Math Final today at 9:00 AM. 
              She is fully prepared. Tomorrow, a Physics Lab Report is due.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Upcoming Schedule</h2>
            <div className="space-y-4">
              {events.filter(e => !e.endDate || e.endDate >= "2024-11-15").slice(0, 3).map(ev => (
                <div key={ev.id} className="flex gap-3 border-l-2 border-blue-500 pl-3">
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">{ev.title}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                      <span className="flex items-center gap-1"><CalendarIcon size={12} /> {ev.date}</span>
                      {ev.time && <span className="flex items-center gap-1"><Clock size={12} /> {ev.time}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Calendar Area - 3/4 width */}
        <div className="lg:col-span-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm flex flex-col">
          
          {/* Calendar Header */}
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center gap-4">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h2>
              <div className="flex gap-1">
                <button onClick={prevMonth} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"><ChevronLeft size={20} /></button>
                <button onClick={nextMonth} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"><ChevronRight size={20} /></button>
              </div>
            </div>
            <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
              {['Month', 'Week', 'Day'].map((v) => (
                <button 
                  key={v}
                  onClick={() => setView(v.toLowerCase())}
                  className={`px-4 py-1.5 text-sm font-bold rounded-md transition-colors ${
                    view === v.toLowerCase() ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' : 'text-gray-500'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="flex-1 flex flex-col">
            <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-800 mb-2 pb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-center text-xs font-bold text-gray-500 uppercase tracking-wider">{day}</div>
              ))}
            </div>
            <div className="flex-1 grid grid-cols-7 grid-rows-5 gap-px bg-gray-200 dark:bg-gray-800 border border-gray-200 dark:border-gray-800 rounded-lg overflow-hidden">
              {renderCalendarDays()}
            </div>
          </div>
          
          <div className="flex gap-4 mt-6 text-xs font-bold text-gray-500 justify-center">
            <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"></div> Exam</span>
            <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400"></div> Assignment</span>
            <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400"></div> Meeting</span>
            <span className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"></div> Holiday</span>
          </div>
        </div>

      </div>
    </div>
  );
}
