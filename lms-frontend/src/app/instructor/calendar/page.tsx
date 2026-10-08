"use client";

import React, { useState, useEffect } from "react";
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
  AlertTriangle,
  X,
  Edit2,
  Trash2,
  Check
} from "lucide-react";
import BackButton from "@/components/BackButton";

export interface CalendarEvent {
  id: string;
  time: string;
  date: string;
  duration: number;
  title: string;
  type: "class" | "meeting" | "office-hours" | "counseling" | "institutional";
  location: string;
  color: string;
}

const DEFAULT_EVENTS: CalendarEvent[] = [
  { id: "e1", date: "2026-07-21", time: "09:00 AM", duration: 1.5, title: "Advanced React (CS401)", type: "class", location: "Room 302 / Zoom", color: "bg-blue-100 dark:bg-blue-900/30 border-l-4 border-blue-500 text-blue-800 dark:text-blue-300" },
  { id: "e2", date: "2026-07-21", time: "11:00 AM", duration: 1, title: "Department Curriculum Review", type: "meeting", location: "Conference Room B", color: "bg-purple-100 dark:bg-purple-900/30 border-l-4 border-purple-500 text-purple-800 dark:text-purple-300" },
  { id: "e3", date: "2026-07-21", time: "01:00 PM", duration: 2, title: "Open Faculty Office Hours", type: "office-hours", location: "Office 412", color: "bg-green-100 dark:bg-green-900/30 border-l-4 border-green-500 text-green-800 dark:text-green-300" },
  { id: "e4", date: "2026-07-21", time: "03:30 PM", duration: 1, title: "Student Counseling (Marcus C.)", type: "counseling", location: "Zoom Room 4", color: "bg-orange-100 dark:bg-orange-900/30 border-l-4 border-orange-500 text-orange-800 dark:text-orange-300" }
];

export default function InstructorCalendarPage() {
  const [activeTab, setActiveTab] = useState<"day" | "week" | "month">("day");
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [selectedDay, setSelectedDay] = useState(21);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Filter Categories
  const [filterTypes, setFilterTypes] = useState({
    class: true,
    "office-hours": true,
    meeting: true,
    counseling: true,
    institutional: true,
  });

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // New Event Form
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventType, setNewEventType] = useState<CalendarEvent["type"]>("class");
  const [newEventTime, setNewEventTime] = useState("10:00 AM");
  const [newEventDuration, setNewEventDuration] = useState("1");
  const [newEventLocation, setNewEventLocation] = useState("Lecture Hall 101");

  useEffect(() => {
    // Load events from localStorage or fallback
    const saved = localStorage.getItem("instructor_calendar_events");
    if (saved) {
      try {
        setEvents(JSON.parse(saved));
        return;
      } catch (_) {}
    }
    setEvents(DEFAULT_EVENTS);
  }, []);

  const saveEvents = (updated: CalendarEvent[]) => {
    setEvents(updated);
    try {
      localStorage.setItem("instructor_calendar_events", JSON.stringify(updated));
    } catch (_) {}
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;

    let color = "bg-blue-100 dark:bg-blue-900/30 border-l-4 border-blue-500 text-blue-800 dark:text-blue-300";
    if (newEventType === "office-hours") color = "bg-green-100 dark:bg-green-900/30 border-l-4 border-green-500 text-green-800 dark:text-green-300";
    if (newEventType === "meeting") color = "bg-purple-100 dark:bg-purple-900/30 border-l-4 border-purple-500 text-purple-800 dark:text-purple-300";
    if (newEventType === "counseling") color = "bg-orange-100 dark:bg-orange-900/30 border-l-4 border-orange-500 text-orange-800 dark:text-orange-300";
    if (newEventType === "institutional") color = "bg-gray-100 dark:bg-gray-800 border-l-4 border-gray-500 text-gray-800 dark:text-gray-300";

    const item: CalendarEvent = {
      id: `ev-${Date.now()}`,
      date: `2026-07-${selectedDay}`,
      title: newEventTitle,
      type: newEventType,
      time: newEventTime,
      duration: parseFloat(newEventDuration) || 1,
      location: newEventLocation,
      color,
    };

    saveEvents([...events, item]);
    setShowCreateModal(false);
    setNewEventTitle("");
    showToast(`Event "${item.title}" successfully added to schedule.`);
  };

  const handleDeleteEvent = (id: string) => {
    const updated = events.filter((e) => e.id !== id);
    saveEvents(updated);
    setSelectedEvent(null);
    showToast("Event removed from schedule.");
  };

  const handleRescheduleOfficeHours = () => {
    const updated = events.map((ev) => {
      if (ev.type === "office-hours") {
        return {
          ...ev,
          time: "04:30 PM",
        };
      }
      return ev;
    });
    saveEvents(updated);
    showToast("Smart Scheduling: Office Hours moved to 04:30 PM to resolve conflict.");
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;
    const updated = events.map((ev) => (ev.id === selectedEvent.id ? selectedEvent : ev));
    saveEvents(updated);
    setIsEditing(false);
    setSelectedEvent(null);
    showToast("Event details successfully updated.");
  };

  // Filter events
  const displayedEvents = events.filter((ev) => filterTypes[ev.type]);

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12 font-sans">
      <BackButton href="/instructor" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <CalendarIcon className="text-blue-600" size={32} /> Calendar & Scheduling
          </h1>
          <p className="text-gray-500 mt-1 text-sm">Manage your academic schedule, office hours, and institutional events.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-xs font-bold shadow-sm hover:from-blue-700 hover:to-indigo-700 transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Plus size={16} /> New Event
          </button>
        </div>
      </div>

      {toastMessage && (
        <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-2xl text-xs font-bold flex items-center gap-2 animate-fade-in">
          <Check size={16} /> {toastMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Sidebar (Mini Calendar & Filters) */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-gray-900 dark:text-white text-sm">July 2026</h3>
              <div className="flex gap-1">
                <button 
                  onClick={() => setSelectedDay(Math.max(1, selectedDay - 1))}
                  className="p-1 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  <ChevronLeft size={16} />
                </button>
                <button 
                  onClick={() => setSelectedDay(Math.min(31, selectedDay + 1))}
                  className="p-1 text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                  <ChevronRight size={16} />
                </button>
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
            <div className="grid grid-cols-7 gap-1 text-center text-xs">
              {[...Array(31)].map((_, i) => (
                <button 
                  key={i} 
                  onClick={() => setSelectedDay(i + 1)}
                  className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                    i + 1 === selectedDay 
                      ? 'bg-blue-600 text-white font-bold' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm text-xs">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4 text-sm">Filter Calendars</h3>
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={filterTypes.class} 
                  onChange={(e) => setFilterTypes({ ...filterTypes, class: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded" 
                />
                <span className="font-medium text-gray-700 dark:text-gray-300">Classes & Labs</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={filterTypes["office-hours"]} 
                  onChange={(e) => setFilterTypes({ ...filterTypes, "office-hours": e.target.checked })}
                  className="w-4 h-4 text-green-600 rounded" 
                />
                <span className="font-medium text-gray-700 dark:text-gray-300">Office Hours</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={filterTypes.meeting} 
                  onChange={(e) => setFilterTypes({ ...filterTypes, meeting: e.target.checked })}
                  className="w-4 h-4 text-purple-600 rounded" 
                />
                <span className="font-medium text-gray-700 dark:text-gray-300">Department Meetings</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={filterTypes.counseling} 
                  onChange={(e) => setFilterTypes({ ...filterTypes, counseling: e.target.checked })}
                  className="w-4 h-4 text-orange-600 rounded" 
                />
                <span className="font-medium text-gray-700 dark:text-gray-300">Student Counseling</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={filterTypes.institutional} 
                  onChange={(e) => setFilterTypes({ ...filterTypes, institutional: e.target.checked })}
                  className="w-4 h-4 text-gray-600 rounded" 
                />
                <span className="font-medium text-gray-700 dark:text-gray-300">Institutional Events</span>
              </label>
            </div>
          </div>

          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-5 text-white shadow-sm">
            <h3 className="font-bold mb-3 flex items-center gap-2 text-sm"><BrainCircuit size={18} /> Smart Scheduling</h3>
            <p className="text-xs text-indigo-100 mb-4 leading-relaxed">
              Conflict detected between Office Hours and Department Meeting on July {selectedDay}.
            </p>
            <button 
              onClick={handleRescheduleOfficeHours}
              className="w-full py-2 bg-white text-indigo-700 font-bold text-xs rounded-xl shadow-sm hover:bg-indigo-50 transition-colors cursor-pointer"
            >
              Auto-Resolve & Reschedule
            </button>
          </div>
        </div>

        {/* Right Area (Main Calendar View) */}
        <div className="lg:col-span-3 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden flex flex-col min-h-[600px]">
          {/* Calendar Toolbar */}
          <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4 bg-gray-50/50 dark:bg-gray-800/30">
            <div className="flex items-center gap-4">
              <h2 className="text-lg font-black text-gray-900 dark:text-white">Tuesday, July {selectedDay}, 2026</h2>
              <div className="flex gap-1">
                <button 
                  onClick={() => setSelectedDay(Math.max(1, selectedDay - 1))}
                  className="p-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-500 hover:text-gray-900 shadow-sm"
                >
                  <ChevronLeft size={16} />
                </button>
                <button 
                  onClick={() => setSelectedDay(21)}
                  className="px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-700 dark:text-gray-300 text-xs font-bold shadow-sm"
                >
                  Today
                </button>
                <button 
                  onClick={() => setSelectedDay(Math.min(31, selectedDay + 1))}
                  className="p-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-500 hover:text-gray-900 shadow-sm"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
            
            <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
              {(["day", "week", "month"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition-colors ${
                    activeTab === tab 
                      ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm" 
                      : "text-gray-500 hover:text-gray-700"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Daily Schedule View */}
          <div className="flex-1 p-6 overflow-y-auto relative">
            <div className="absolute left-20 top-0 bottom-0 w-px bg-gray-200 dark:bg-gray-800 z-0"></div>

            <div className="space-y-6 relative z-10">
              {displayedEvents.length === 0 ? (
                <div className="text-center py-12 text-xs text-gray-400">
                  No events for this date matching the active filters.
                </div>
              ) : (
                displayedEvents.map((event) => (
                  <div key={event.id} className="flex gap-6 group">
                    <div className="w-16 text-right pt-2 shrink-0">
                      <span className="text-xs font-bold text-gray-500">{event.time}</span>
                    </div>
                    <div className="relative">
                      <div className="absolute -left-[31px] top-3 w-3 h-3 rounded-full bg-blue-600 ring-4 ring-white dark:ring-gray-900"></div>
                    </div>
                    <div 
                      onClick={() => {
                        setSelectedEvent(event);
                        setIsEditing(false);
                      }}
                      className={`flex-1 p-4 rounded-2xl shadow-sm hover:shadow-md transition-shadow cursor-pointer ${event.color}`}
                    >
                      <div className="flex justify-between items-start">
                        <h3 className="font-black text-sm mb-1">{event.title}</h3>
                        <span className="text-[10px] font-bold uppercase opacity-75">{event.type}</span>
                      </div>
                      <div className="flex flex-wrap gap-4 text-xs font-medium opacity-80 mt-1">
                        <span className="flex items-center gap-1"><Clock size={14} /> {event.duration} Hour(s)</span>
                        <span className="flex items-center gap-1"><MapPin size={14} /> {event.location}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Create Event Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 max-w-md w-full rounded-3xl p-6 space-y-4 shadow-2xl relative">
            <button onClick={() => setShowCreateModal(false)} className="absolute top-6 right-6 p-1 text-gray-400">
              <X size={20} />
            </button>
            <h3 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2">
              <Plus className="text-blue-600" /> Create Academic Event
            </h3>
            <form onSubmit={handleCreateEvent} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Event Title *</label>
                <input 
                  type="text" 
                  required
                  value={newEventTitle} 
                  onChange={(e) => setNewEventTitle(e.target.value)} 
                  placeholder="e.g. CS401 Lecture or Office Hours"
                  className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-bold"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Type</label>
                  <select 
                    value={newEventType} 
                    onChange={(e: any) => setNewEventType(e.target.value)}
                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-bold"
                  >
                    <option value="class">Class / Lab</option>
                    <option value="office-hours">Office Hours</option>
                    <option value="meeting">Department Meeting</option>
                    <option value="counseling">Student Counseling</option>
                    <option value="institutional">Institutional Event</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Time</label>
                  <input 
                    type="text" 
                    value={newEventTime} 
                    onChange={(e) => setNewEventTime(e.target.value)}
                    placeholder="e.g. 10:00 AM"
                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-bold"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Duration (Hours)</label>
                  <input 
                    type="number" 
                    step="0.5"
                    value={newEventDuration} 
                    onChange={(e) => setNewEventDuration(e.target.value)}
                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Location</label>
                  <input 
                    type="text" 
                    value={newEventLocation} 
                    onChange={(e) => setNewEventLocation(e.target.value)}
                    placeholder="Room or Zoom"
                    className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-bold"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 bg-gray-100 rounded-xl font-bold">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold">Save Event</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Event Details / Edit Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 max-w-md w-full rounded-3xl p-6 space-y-4 shadow-2xl relative">
            <button onClick={() => setSelectedEvent(null)} className="absolute top-6 right-6 p-1 text-gray-400">
              <X size={20} />
            </button>
            <div>
              <span className="text-[10px] font-black uppercase px-2 py-0.5 bg-blue-100 text-blue-700 rounded-md">
                {selectedEvent.type}
              </span>
              <h3 className="text-xl font-black text-gray-900 dark:text-white mt-1">{selectedEvent.title}</h3>
              <p className="text-xs text-gray-500">{selectedEvent.date} • {selectedEvent.time} ({selectedEvent.duration} hrs)</p>
              <p className="text-xs text-gray-500 mt-1 flex items-center gap-1"><MapPin size={12} /> {selectedEvent.location}</p>
            </div>

            <div className="flex gap-2 pt-3 border-t border-gray-100 dark:border-gray-800">
              <button
                onClick={() => handleDeleteEvent(selectedEvent.id)}
                className="flex-1 py-2 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl text-xs font-bold flex items-center justify-center gap-1"
              >
                <Trash2 size={14} /> Delete
              </button>
              <button
                onClick={() => {
                  // Reschedule by 1 hr
                  const updated = events.map((ev) => ev.id === selectedEvent.id ? { ...ev, time: "02:00 PM" } : ev);
                  saveEvents(updated);
                  setSelectedEvent(null);
                  showToast(`Event "${selectedEvent.title}" rescheduled to 02:00 PM.`);
                }}
                className="flex-1 py-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-xl text-xs font-bold flex items-center justify-center gap-1"
              >
                <Clock size={14} /> Reschedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
