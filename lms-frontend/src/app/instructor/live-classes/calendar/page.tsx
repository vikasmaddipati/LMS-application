"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import api from "@/lib/api";
import { ArrowLeft, Calendar as CalendarIcon, Plus, Download, Sparkles } from "lucide-react";
import LiveClassCalendar from "@/components/calendar/LiveClassCalendar";
import LiveClassCreationModal from "@/components/live-class/LiveClassCreationModal";

export default function InstructorLiveClassCalendarPage() {
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState<any[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedSlotDate, setSelectedSlotDate] = useState<Date | undefined>(undefined);

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/live-class/my?todayOnly=false");
      const raw = res.data;
      let list: any[] = [];
      if (Array.isArray(raw)) {
        list = raw;
      } else if (raw && typeof raw === "object") {
        list = raw.all || [...(raw.scheduled || []), ...(raw.live || []), ...(raw.completed || [])];
      }
      setSessions(list);
    } catch (_) {
      setSessions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();

    try {
      const socketModule = "socket.io-client";
      import(/* webpackIgnore: true */ socketModule)
        .then((mod: any) => {
          const io = mod?.io || mod?.default || mod;
          if (typeof io === "function") {
            const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000/live-broadcast", {
              transports: ["websocket"],
            });
            socket.on("live-class-created", () => fetchSessions());
            socket.on("live-class-rescheduled", () => fetchSessions());
            socket.on("live-class-ended", () => fetchSessions());
            socket.on("live-class-terminated", () => fetchSessions());
          }
        })
        .catch(() => {});
    } catch (_) {}
  }, [fetchSessions]);

  const handleReschedule = async (sessionId: string, newDate: Date) => {
    try {
      await api.patch(`/live-class/${sessionId}/reschedule`, {
        newScheduledAt: newDate.toISOString(),
      });
      fetchSessions();
    } catch (err: any) {
      alert(err?.response?.data?.message || "Failed to reschedule live class.");
    }
  };

  const handleSelectSlot = (date: Date) => {
    setSelectedSlotDate(date);
    setShowCreateModal(true);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16 font-sans">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/instructor/live-classes"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline mb-2"
          >
            <ArrowLeft size={14} /> Back to Live Class Dashboard
          </Link>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <CalendarIcon className="text-indigo-600 dark:text-indigo-400" size={32} /> Instructor Smart Calendar & Scheduler
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Enterprise drag & drop scheduling, smart conflict prevention, and iCal synchronization.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-2xl shadow-lg transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Plus size={16} /> Schedule Live Class
          </button>
        </div>
      </div>

      {/* Main Interactive Calendar */}
      {loading ? (
        <div className="bg-white dark:bg-gray-800 rounded-3xl p-16 text-center text-gray-400 font-bold border border-gray-100 dark:border-gray-700 shadow-sm">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          <p className="text-xs">Loading Smart Calendar & Timetable...</p>
        </div>
      ) : (
        <LiveClassCalendar
          sessions={sessions}
          onRescheduleSession={handleReschedule}
          onSelectSlot={handleSelectSlot}
          isInstructor={true}
        />
      )}

      {/* Live Class Creation Modal */}
      {showCreateModal && (
        <LiveClassCreationModal
          isOpen={showCreateModal}
          onClose={() => {
            setShowCreateModal(false);
            setSelectedSlotDate(undefined);
          }}
          onSuccess={() => {
            fetchSessions();
            setShowCreateModal(false);
          }}
          initialDate={selectedSlotDate}
        />
      )}
    </div>
  );
}
