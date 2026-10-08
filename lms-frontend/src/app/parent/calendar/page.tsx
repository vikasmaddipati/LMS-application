"use client";

import React, { useState } from "react";
import BackButton from "@/components/ui/BackButton";
import { 
  ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, 
  MapPin, Video, AlertCircle, FileText, Download, CheckCircle2, 
  Plus, X, Bell 
} from "lucide-react";

interface CalendarEvent {
  id: string;
  title: string;
  type: "exam" | "assignment" | "meeting" | "holiday" | "reminder";
  date: string;
  time?: string;
  location?: string;
}

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: "",
    type: "reminder" as const,
    date: new Date().toISOString().split("T")[0],
    time: "10:00 AM",
    location: "Online",
  });
  const [events, setEvents] = useState<CalendarEvent[]>([
    { id: "e1", title: "Term Assessment & Exam", type: "exam", date: new Date().toISOString().split("T")[0], time: "09:00 AM", location: "Main Hall" },
    { id: "e2", title: "Physics Lab Assignment Due", type: "assignment", date: new Date(Date.now() + 86400000 * 2).toISOString().split("T")[0], time: "11:59 PM", location: "Online Portal" },
    { id: "e3", title: "Parent-Teacher Advisory Conference", type: "meeting", date: new Date(Date.now() + 86400000 * 5).toISOString().split("T")[0], time: "02:00 PM", location: "Virtual Conference Room" },
  ]);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const getFirstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const daysInMonth = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
  const firstDay = getFirstDayOfMonth(currentDate.getFullYear(), currentDate.getMonth());
  
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const handleAddReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.title.trim()) return;

    const created: CalendarEvent = {
      id: `ev-${Date.now()}`,
      title: newEvent.title.trim(),
      type: newEvent.type,
      date: newEvent.date,
      time: newEvent.time,
      location: newEvent.location,
    };

    setEvents([...events, created]);
    setAddModalOpen(false);
    setNewEvent({
      title: "",
      type: "reminder",
      date: new Date().toISOString().split("T")[0],
      time: "10:00 AM",
      location: "Online",
    });
    showToast("Event added to student schedule");
  };

  const handleSyncCalendar = () => {
    let icsContent = "BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//LMS Community Learning Ecosystem//Calendar//EN\n";
    events.forEach(ev => {
      const cleanDate = ev.date.replace(/-/g, "");
      icsContent += `BEGIN:VEVENT\nSUMMARY:${ev.title}\nDTSTART:${cleanDate}\nDESCRIPTION:${ev.type.toUpperCase()} - ${ev.location || "Online"}\nSTATUS:CONFIRMED\nEND:VEVENT\n`;
    });
    icsContent += "END:VCALENDAR";

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Student_Schedule_${currentDate.getFullYear()}_${currentDate.getMonth() + 1}.ics`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("iCalendar file exported for Apple/Google Calendar");
  };

  const todayStr = new Date().toISOString().split("T")[0];

  const renderCalendarDays = () => {
    let days = [];
    for (let i = 0; i < firstDay; i++) {
      days.push(<div key={`empty-${i}`} className="p-2 border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30"></div>);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`;
      const dayEvents = events.filter(e => e.date === dateStr);
      const isToday = dateStr === todayStr;

      days.push(
        <div key={i} className={`min-h-[100px] p-2 border border-gray-100 dark:border-gray-800 ${isToday ? "bg-blue-50/50 dark:bg-blue-900/10" : "bg-white dark:bg-gray-900"} transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer`}>
          <div className={`text-sm font-bold w-6 h-6 flex items-center justify-center rounded-full mb-1 ${isToday ? "bg-blue-600 text-white" : "text-gray-700 dark:text-gray-300"}`}>
            {i}
          </div>
          <div className="space-y-1">
            {dayEvents.map(ev => (
              <div key={`${ev.id}-${i}`} className={`text-xs px-2 py-0.5 rounded truncate font-medium ${
                ev.type === "exam" ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" :
                ev.type === "assignment" ? "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400" :
                ev.type === "meeting" ? "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400" :
                "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
              }`}>
                {ev.time && <span className="mr-1">{ev.time.split(" ")[0]}</span>}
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
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white px-4 py-3 rounded-xl shadow-lg border border-gray-700 flex items-center gap-2 text-sm">
          <CheckCircle2 size={16} className="text-green-400" />
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <BackButton fallbackUrl="/parent" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Academic Calendar</h1>
            <p className="text-gray-500">Track academic schedules, assignment deadlines, exams, and institutional events.</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleSyncCalendar}
            className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-bold shadow-sm flex items-center gap-2 hover:bg-gray-50 transition"
          >
            <Download size={18} /> Sync Calendar
          </button>
          <button 
            onClick={() => setAddModalOpen(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-sm flex items-center gap-2 transition"
          >
            <Plus size={18} /> Add Reminder
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Sidebar */}
        <div className="space-y-6">
          <div className="bg-gradient-to-b from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-900 border border-blue-100 dark:border-blue-900/30 rounded-2xl p-6 shadow-sm">
            <h2 className="text-sm font-bold text-blue-800 dark:text-blue-400 mb-2 flex items-center gap-2">
              <CheckCircle2 size={18} /> Academic Brief
            </h2>
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
              Curriculum progression and assessments are scheduled regularly. Use reminders to keep track of important milestones.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Upcoming Schedule</h2>
            <div className="space-y-4">
              {events.slice(0, 4).map(ev => (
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

        {/* Main Calendar View */}
        <div className="lg:col-span-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>
            <div className="flex items-center gap-2">
              <button 
                onClick={prevMonth}
                className="p-2 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <ChevronLeft size={18} />
              </button>
              <button 
                onClick={() => setCurrentDate(new Date())}
                className="px-3 py-1.5 text-xs font-bold border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                Today
              </button>
              <button 
                onClick={nextMonth}
                className="p-2 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 text-center font-bold text-xs uppercase text-gray-400 py-2 border-b border-gray-100 dark:border-gray-800">
            <div>Sun</div>
            <div>Mon</div>
            <div>Tue</div>
            <div>Wed</div>
            <div>Thu</div>
            <div>Fri</div>
            <div>Sat</div>
          </div>

          <div className="grid grid-cols-7 gap-px bg-gray-100 dark:bg-gray-800 border border-gray-100 dark:border-gray-800 rounded-xl overflow-hidden">
            {renderCalendarDays()}
          </div>
        </div>
      </div>

      {/* Add Reminder Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Bell className="text-blue-600" /> Add Reminder / Event
              </h3>
              <button onClick={() => setAddModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddReminder} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Parent Teacher Meet, Science Project Deadline"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={newEvent.date}
                    onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">
                    Time
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 10:00 AM"
                    value={newEvent.time}
                    onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">
                  Event Category
                </label>
                <select
                  value={newEvent.type}
                  onChange={(e: any) => setNewEvent({ ...newEvent, type: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="reminder">Personal Reminder</option>
                  <option value="exam">Examination</option>
                  <option value="assignment">Assignment</option>
                  <option value="meeting">Teacher Meeting</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl"
                >
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
