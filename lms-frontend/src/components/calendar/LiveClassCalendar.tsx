"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, Video,
  Users, CheckCircle2, AlertCircle, Download, Plus, Eye, X, Move, Sparkles, Filter
} from "lucide-react";
import api from "@/lib/api";

export type CalendarViewMode = "MONTH" | "WEEK" | "DAY" | "AGENDA";

interface LiveClassCalendarProps {
  sessions: any[];
  onSelectSession?: (session: any) => void;
  onSelectSlot?: (slotDate: Date) => void;
  onRescheduleSession?: (sessionId: string, newDate: Date) => void;
  isInstructor?: boolean;
}

export default function LiveClassCalendar({
  sessions = [],
  onSelectSession,
  onSelectSlot,
  onRescheduleSession,
  isInstructor = false,
}: LiveClassCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<CalendarViewMode>("MONTH");
  const [selectedEvent, setSelectedEvent] = useState<any>(null);
  const [draggedEventId, setDraggedEventId] = useState<string | null>(null);
  const [conflictWarning, setConflictWarning] = useState<string | null>(null);

  // Navigation Handlers
  const handlePrev = () => {
    const d = new Date(currentDate);
    if (viewMode === "MONTH") d.setMonth(d.getMonth() - 1);
    else if (viewMode === "WEEK") d.setDate(d.getDate() - 7);
    else d.setDate(d.getDate() - 1);
    setCurrentDate(d);
  };

  const handleNext = () => {
    const d = new Date(currentDate);
    if (viewMode === "MONTH") d.setMonth(d.getMonth() + 1);
    else if (viewMode === "WEEK") d.setDate(d.getDate() + 7);
    else d.setDate(d.getDate() + 1);
    setCurrentDate(d);
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Helper: Month matrix generation
  const monthMatrix = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const matrix: { date: Date; isCurrentMonth: boolean }[] = [];
    const startingDayOfWeek = firstDay.getDay(); // 0 = Sun

    // Previous month padding
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const d = new Date(year, month, -i);
      matrix.push({ date: d, isCurrentMonth: false });
    }

    // Current month days
    for (let day = 1; day <= lastDay.getDate(); day++) {
      matrix.push({ date: new Date(year, month, day), isCurrentMonth: true });
    }

    // Next month padding to reach 35 or 42 cells
    const remaining = 42 - matrix.length;
    for (let day = 1; day <= remaining; day++) {
      matrix.push({ date: new Date(year, month + 1, day), isCurrentMonth: false });
    }

    return matrix;
  }, [currentDate]);

  // Helper: Week days generation
  const weekDays = useMemo(() => {
    const days: Date[] = [];
    const curr = new Date(currentDate);
    const dayOfWeek = curr.getDay();
    const sunday = new Date(curr.setDate(curr.getDate() - dayOfWeek));

    for (let i = 0; i < 7; i++) {
      const d = new Date(sunday);
      d.setDate(sunday.getDate() + i);
      days.push(d);
    }
    return days;
  }, [currentDate]);

  // Get sessions for a specific date
  const getSessionsForDate = (date: Date) => {
    return sessions.filter((s) => {
      const sDate = s.scheduledAt ? new Date(s.scheduledAt) : new Date();
      return (
        sDate.getFullYear() === date.getFullYear() &&
        sDate.getMonth() === date.getMonth() &&
        sDate.getDate() === date.getDate()
      );
    });
  };

  // Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent, session: any) => {
    setDraggedEventId(session.id);
    e.dataTransfer.setData("text/plain", session.id);
  };

  const handleDropOnDate = async (targetDate: Date) => {
    if (!draggedEventId || !onRescheduleSession) return;
    const session = sessions.find((s) => s.id === draggedEventId);
    if (!session) return;

    const currentScheduled = session.scheduledAt ? new Date(session.scheduledAt) : new Date();
    const newScheduledAt = new Date(targetDate);
    newScheduledAt.setHours(currentScheduled.getHours(), currentScheduled.getMinutes());

    try {
      setConflictWarning(null);
      // Call backend conflict check first
      const conflictRes = await api.post("/live-class/check-conflict", {
        instructorId: session.instructorId,
        courseId: session.courseId,
        scheduledAt: newScheduledAt.toISOString(),
        durationMinutes: session.durationMinutes || 60,
        excludeSessionId: session.id,
      });

      if (conflictRes.data?.hasConflict) {
        setConflictWarning(conflictRes.data.message || "Scheduling conflict detected!");
      } else {
        onRescheduleSession(draggedEventId, newScheduledAt);
      }
    } catch (_) {
      onRescheduleSession(draggedEventId, newScheduledAt);
    } finally {
      setDraggedEventId(null);
    }
  };

  const handleExportIcs = async (sessionId?: string) => {
    try {
      const url = `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/live-class/${sessionId ? `${sessionId}/export-ics` : "export-ics"}`;
      window.open(url, "_blank");
    } catch (_) {
      alert("Could not export iCal file.");
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-xl space-y-6 font-sans">
      
      {/* Calendar Header Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 dark:border-gray-700 pb-5">
        
        {/* Title & Navigation */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 bg-gray-100 dark:bg-gray-900 p-1 rounded-2xl">
            <button
              onClick={handlePrev}
              className="p-2 hover:bg-white dark:hover:bg-gray-800 rounded-xl transition-all cursor-pointer text-gray-700 dark:text-gray-300"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={handleToday}
              className="px-3 py-1.5 hover:bg-white dark:hover:bg-gray-800 rounded-xl text-xs font-black transition-all cursor-pointer text-gray-800 dark:text-gray-200"
            >
              Today
            </button>
            <button
              onClick={handleNext}
              className="p-2 hover:bg-white dark:hover:bg-gray-800 rounded-xl transition-all cursor-pointer text-gray-700 dark:text-gray-300"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <h2 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2">
            <CalendarIcon className="text-indigo-600 dark:text-indigo-400" size={24} />
            {currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
          </h2>
        </div>

        {/* View Mode Selector & Export iCal */}
        <div className="flex items-center gap-3">
          <div className="flex bg-gray-100 dark:bg-gray-900 p-1.5 rounded-2xl gap-1">
            {(["MONTH", "WEEK", "DAY", "AGENDA"] as CalendarViewMode[]).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  viewMode === mode
                    ? "bg-indigo-600 text-white shadow-md"
                    : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                {mode}
              </button>
            ))}
          </div>

          <button
            onClick={() => handleExportIcs()}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-2xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Download size={14} /> Export iCal
          </button>
        </div>
      </div>

      {/* Conflict Warning Banner */}
      {conflictWarning && (
        <div className="p-4 bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 rounded-2xl flex items-center justify-between text-xs font-bold text-amber-800 dark:text-amber-200">
          <div className="flex items-center gap-2">
            <AlertCircle size={16} className="text-amber-600 shrink-0" />
            <span>{conflictWarning}</span>
          </div>
          <button onClick={() => setConflictWarning(null)} className="p-1 hover:bg-amber-100 rounded-lg">
            <X size={14} />
          </button>
        </div>
      )}

      {/* MONTH VIEW */}
      {viewMode === "MONTH" && (
        <div className="space-y-2">
          {/* Day Headers */}
          <div className="grid grid-cols-7 text-center text-xs font-black text-gray-400 uppercase py-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div key={day}>{day}</div>
            ))}
          </div>

          {/* Month Matrix Grid */}
          <div className="grid grid-cols-7 gap-2">
            {monthMatrix.map(({ date, isCurrentMonth }, idx) => {
              const isToday = date.toDateString() === new Date().toDateString();
              const dateSessions = getSessionsForDate(date);

              return (
                <div
                  key={idx}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => handleDropOnDate(date)}
                  onClick={() => onSelectSlot && onSelectSlot(date)}
                  className={`min-h-[110px] p-2.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isToday
                      ? "bg-indigo-50/50 dark:bg-indigo-950/30 border-indigo-300 dark:border-indigo-700"
                      : isCurrentMonth
                      ? "bg-gray-50/40 dark:bg-gray-900/40 border-gray-100 dark:border-gray-800 hover:border-gray-300"
                      : "bg-gray-100/30 dark:bg-gray-950/20 border-transparent opacity-40"
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span
                      className={`text-xs font-black w-6 h-6 flex items-center justify-center rounded-full ${
                        isToday
                          ? "bg-indigo-600 text-white shadow-sm"
                          : "text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      {date.getDate()}
                    </span>
                    {dateSessions.length > 0 && (
                      <span className="text-[10px] font-extrabold px-1.5 py-0.5 bg-gray-200 dark:bg-gray-800 rounded-md text-gray-600 dark:text-gray-400">
                        {dateSessions.length}
                      </span>
                    )}
                  </div>

                  {/* Rendered Event Chips */}
                  <div className="space-y-1 mt-1 flex-1 overflow-y-auto max-h-[75px]">
                    {dateSessions.slice(0, 3).map((session) => {
                      const isLive = session.isLive || session.status === "LIVE";
                      const isCompleted = session.status === "COMPLETED";

                      return (
                        <div
                          key={session.id}
                          draggable={isInstructor}
                          onDragStart={(e) => handleDragStart(e, session)}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedEvent(session);
                            if (onSelectSession) onSelectSession(session);
                          }}
                          className={`p-1.5 rounded-xl text-[10px] font-extrabold truncate flex items-center justify-between cursor-pointer transition-all ${
                            isLive
                              ? "bg-emerald-600 text-white shadow-md animate-pulse"
                              : isCompleted
                              ? "bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300"
                              : "bg-indigo-600 text-white hover:bg-indigo-500 shadow-sm"
                          }`}
                        >
                          <span className="truncate">{session.title}</span>
                          {isInstructor && <Move size={10} className="shrink-0 opacity-70" />}
                        </div>
                      );
                    })}
                    {dateSessions.length > 3 && (
                      <span className="text-[9px] font-bold text-gray-400 block text-center">
                        +{dateSessions.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* WEEK VIEW */}
      {viewMode === "WEEK" && (
        <div className="grid grid-cols-7 gap-3">
          {weekDays.map((day, idx) => {
            const isToday = day.toDateString() === new Date().toDateString();
            const dateSessions = getSessionsForDate(day);

            return (
              <div
                key={idx}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropOnDate(day)}
                className={`p-3 rounded-3xl border min-h-[350px] flex flex-col space-y-3 ${
                  isToday
                    ? "bg-indigo-50/40 dark:bg-indigo-950/30 border-indigo-400"
                    : "bg-gray-50/50 dark:bg-gray-900/50 border-gray-100 dark:border-gray-800"
                }`}
              >
                <div className="text-center border-b border-gray-100 dark:border-gray-700 pb-2">
                  <span className="text-[10px] font-black text-gray-400 uppercase">
                    {day.toLocaleDateString("en-US", { weekday: "short" })}
                  </span>
                  <p className="text-base font-black text-gray-900 dark:text-white">
                    {day.getDate()}
                  </p>
                </div>

                <div className="space-y-2 flex-1">
                  {dateSessions.map((session) => (
                    <div
                      key={session.id}
                      draggable={isInstructor}
                      onDragStart={(e) => handleDragStart(e, session)}
                      onClick={() => {
                        setSelectedEvent(session);
                        if (onSelectSession) onSelectSession(session);
                      }}
                      className="p-3 bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm space-y-1 hover:border-indigo-500 cursor-pointer transition-all"
                    >
                      <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 block uppercase truncate">
                        {session.course || session.subject || 'Core'}
                      </span>
                      <h4 className="text-xs font-black text-gray-900 dark:text-white truncate">
                        {session.title}
                      </h4>
                      <p className="text-[10px] text-gray-400 flex items-center gap-1 font-bold">
                        <Clock size={10} />
                        {session.scheduledAt ? new Date(session.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '10:00 AM'}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* AGENDA / LIST VIEW */}
      {viewMode === "AGENDA" && (
        <div className="space-y-3">
          {sessions.length === 0 ? (
            <div className="py-12 text-center text-gray-400 space-y-2">
              <CalendarIcon size={36} className="mx-auto" />
              <p className="text-xs font-bold">No live class sessions scheduled for this period.</p>
            </div>
          ) : (
            sessions.map((session) => (
              <div
                key={session.id}
                onClick={() => setSelectedEvent(session)}
                className="p-4 bg-gray-50/70 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-center justify-between hover:border-indigo-500 cursor-pointer transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white font-black flex flex-col items-center justify-center shadow-md">
                    <span className="text-[10px] uppercase font-bold">
                      {session.scheduledAt ? new Date(session.scheduledAt).toLocaleDateString([], { month: "short" }) : "TOD"}
                    </span>
                    <span className="text-base leading-none">
                      {session.scheduledAt ? new Date(session.scheduledAt).getDate() : "01"}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-black text-indigo-600 dark:text-indigo-400 uppercase">
                      {session.course || session.subject || "LMS Core"}
                    </span>
                    <h3 className="text-sm font-black text-gray-900 dark:text-white">
                      {session.title}
                    </h3>
                    <p className="text-xs text-gray-400 font-bold">
                      ⏰ {session.scheduledAt ? new Date(session.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Scheduled"} | 👤 {session.instructor || "Instructor"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-xl text-[10px] uppercase font-black ${
                    session.isLive || session.status === "LIVE"
                      ? "bg-emerald-600 text-white animate-pulse"
                      : "bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300"
                  }`}>
                    {session.isLive || session.status === "LIVE" ? "🔴 LIVE NOW" : session.status || "SCHEDULED"}
                  </span>
                  <button className="p-2 bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 rounded-xl cursor-pointer">
                    <Eye size={14} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Selected Event Details Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in font-sans">
          <div className="relative w-full max-w-lg bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 border border-gray-100 dark:border-gray-700">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-700 pb-4">
              <div>
                <span className="text-[10px] font-black uppercase text-indigo-600 dark:text-indigo-400">Live Class Details</span>
                <h3 className="text-xl font-black text-gray-900 dark:text-white">{selectedEvent.title}</h3>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-full cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-3 text-xs font-bold">
              <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-2xl space-y-1">
                <span className="text-gray-400 block text-[10px] uppercase">Course & Subject</span>
                <span className="text-gray-900 dark:text-white font-extrabold">{selectedEvent.course} ({selectedEvent.subject || 'Core'})</span>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-2xl space-y-1">
                <span className="text-gray-400 block text-[10px] uppercase">Scheduled Time & Duration</span>
                <span className="text-gray-900 dark:text-white font-extrabold">
                  {selectedEvent.scheduledAt ? new Date(selectedEvent.scheduledAt).toLocaleString() : 'Today'} ({selectedEvent.durationMinutes || 60} Minutes)
                </span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <button
                onClick={() => handleExportIcs(selectedEvent.id)}
                className="px-4 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-bold text-xs rounded-2xl hover:bg-gray-200 transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Download size={14} /> Export iCal
              </button>

              <button
                onClick={() => setSelectedEvent(null)}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-2xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
