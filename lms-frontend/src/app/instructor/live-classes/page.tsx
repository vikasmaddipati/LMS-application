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
  Sparkles,
  CircleDot as RecordCircle
} from "lucide-react";
import LiveKitRoom from "@/components/livekit/LiveKitRoom";
import AiInstructorPanel from "@/components/instructor/AiInstructorPanel";

export default function InstructorLiveClassesPage() {
  const [activeTab, setActiveTab] = useState("upcoming");
  const [activeRoom, setActiveRoom] = useState<string | null>(null);
  const [showAiPanel, setShowAiPanel] = useState(false);

  const sessions = [
    {
      id: 1,
      title: "Advanced State Management in React",
      course: "CS401",
      date: "Today, 10:00 AM",
      duration: "1h 30m",
      status: "Starting Soon",
      enrolled: 42,
      type: "Lecture",
      room: "cs401-state-management"
    },
    {
      id: 2,
      title: "Weekly Office Hours",
      course: "All Students",
      date: "Tomorrow, 2:00 PM",
      duration: "1h 00m",
      status: "Scheduled",
      enrolled: 15,
      type: "Office Hours",
      room: "office-hours-room"
    },
    {
      id: 3,
      title: "System Architecture Lab",
      course: "CS505",
      date: "Jul 24, 2026",
      duration: "2h 00m",
      status: "Scheduled",
      enrolled: 28,
      type: "Lab",
      room: "cs505-arch-lab"
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12 font-sans relative">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
            <Video className="text-indigo-600 dark:text-indigo-400" size={32} /> Virtual Classroom & LiveKit Sessions
          </h1>
          <p className="text-gray-500 text-sm mt-1">Host live HD video classes, WebRTC streams, screen sharing, and live AI doubt resolution.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowAiPanel(true)}
            className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold rounded-xl shadow-lg flex items-center gap-2 cursor-pointer"
          >
            <Sparkles size={16} /> AI Assistant
          </button>

          <button
            onClick={() => setActiveRoom("instant-quick-class")}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-lg transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Plus size={16} /> Start Instant Quick Class
          </button>
        </div>
      </div>

      {/* Main Sessions List */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-xl space-y-6">
        <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-700 pb-4">
          <h3 className="font-extrabold text-base text-gray-900 dark:text-white">Scheduled Live Sessions</h3>
          <span className="text-xs text-gray-500 font-bold">3 Classes Active</span>
        </div>

        <div className="space-y-4">
          {sessions.map((s) => (
            <div key={s.id} className="p-5 bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 rounded-2xl flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                  <span>{s.date} ({s.duration})</span>
                  <span>•</span>
                  <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-950 rounded text-[10px] uppercase font-bold">{s.type}</span>
                </div>
                <h4 className="font-extrabold text-base text-gray-900 dark:text-white">{s.title}</h4>
                <p className="text-xs text-gray-500">{s.enrolled} Students Enrolled • Course: {s.course}</p>
              </div>

              <button
                onClick={() => setActiveRoom(s.room)}
                className="px-5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-lg transition-colors flex items-center gap-2 cursor-pointer"
              >
                <Video size={16} /> Launch LiveKit Room
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* LiveKit Virtual Classroom & AI Side Panel */}
      {activeRoom && <LiveKitRoom roomName={activeRoom} onClose={() => setActiveRoom(null)} />}
      <AiInstructorPanel isOpen={showAiPanel} onClose={() => setShowAiPanel(false)} />
    </div>
  );
}
