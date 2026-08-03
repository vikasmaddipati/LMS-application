"use client";
import React, { useEffect, useState } from "react";
import api from "@/lib/api";
import { 
  Users, 
  BookOpen, 
  Clock, 
  TrendingUp, 
  Calendar as CalendarIcon, 
  CheckCircle, 
  AlertTriangle,
  BrainCircuit,
  MessageSquare,
  Video,
  FileText,
  Sparkles,
  Terminal
} from "lucide-react";
import OrgCard from "@/components/tenant-management/OrgCard";
import LiveKitRoom from "@/components/livekit/LiveKitRoom";
import InstructorCommandPalette from "@/components/instructor/InstructorCommandPalette";
import AiInstructorPanel from "@/components/instructor/AiInstructorPanel";

export default function InstructorDashboard() {
  const [myCourses, setMyCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeRoom, setActiveRoom] = useState<string | null>(null);
  const [showCmdPalette, setShowCmdPalette] = useState(false);
  const [showAiPanel, setShowAiPanel] = useState(false);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await api.get('/courses');
        const payload = res.data?.data;
        const list = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(res.data)
          ? res.data
          : [];
        setMyCourses(list);
      } catch (err) {
        console.error("Failed to load instructor courses", err);
        setMyCourses([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCourses();
  }, []);


  const schedule = [
    { time: "09:00 AM", title: "Advanced React Patterns", type: "Live Class", duration: "1h 30m", students: 142, room: "react-patterns-101" },
    { time: "11:30 AM", title: "Office Hours: Team A", type: "Meeting", duration: "45m", students: 5, room: "office-hours-team-a" },
    { time: "02:00 PM", title: "Frontend Architecture", type: "Live Class", duration: "2h", students: 89, room: "frontend-arch-201" },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12 font-sans relative">
      {/* Top Banner Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white flex items-center gap-3">
            Good Morning, Professor!
          </h1>
          <p className="text-gray-500 text-sm mt-1">Here is your executive teaching summary & AI workspace.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowCmdPalette(true)}
            className="px-3.5 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl text-xs font-bold shadow-sm hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Terminal size={16} className="text-indigo-600 dark:text-indigo-400" /> Command Palette <kbd className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-900 rounded text-[10px] font-mono">Ctrl+K</kbd>
          </button>

          <button
            onClick={() => setShowAiPanel(true)}
            className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs font-bold shadow-lg transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Sparkles size={16} /> AI Assistant
          </button>

          <button
            onClick={() => setActiveRoom("quick-class-session")}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-lg transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Video size={16} /> Start Quick Class
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <OrgCard title="Active Students" value="1,248" />
        <OrgCard title="Classes Scheduled Today" value="3" />
        <OrgCard title="Assignments to Grade" value="47" />
        <OrgCard title="Average Engagement" value="92.4%" />
      </div>

      {/* Main Workspace: Schedule + Courses */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Today's Teaching Schedule */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-xl space-y-6">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-700 pb-4">
              <h3 className="font-extrabold text-base text-gray-900 dark:text-white flex items-center gap-2">
                <CalendarIcon size={20} className="text-indigo-600" /> Today's Teaching Schedule
              </h3>
              <span className="text-xs font-bold text-gray-500">3 Sessions Scheduled</span>
            </div>

            <div className="space-y-3">
              {schedule.map((item, idx) => (
                <div key={idx} className="p-4 bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 rounded-2xl flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      <Clock size={14} /> <span>{item.time} ({item.duration})</span>
                    </div>
                    <h4 className="font-extrabold text-sm text-gray-900 dark:text-white">{item.title}</h4>
                    <p className="text-xs text-gray-500">{item.students} Enrolled Students • {item.type}</p>
                  </div>

                  <button
                    onClick={() => setActiveRoom(item.room)}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <Video size={14} /> Launch Room
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Instructor Courses */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-xl space-y-4">
            <h3 className="font-extrabold text-base text-gray-900 dark:text-white flex items-center gap-2">
              <BookOpen size={20} className="text-indigo-600" /> My Active Courses
            </h3>

            {isLoading ? (
              <p className="text-xs text-gray-500 font-bold p-4">Loading course catalogue...</p>
            ) : (
              <div className="space-y-3">
                {(Array.isArray(myCourses) ? myCourses : []).slice(0, 4).map((c, i) => (
                  <div key={c.id || i} className="p-3 border border-gray-100 dark:border-gray-800 rounded-2xl flex items-center gap-3">

                    <img src={c.thumbnailUrl || "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=400"} alt={c.title} className="w-12 h-12 object-cover rounded-xl" />
                    <div className="flex-1">
                      <h4 className="font-extrabold text-xs text-gray-900 dark:text-white line-clamp-1">{c.title}</h4>
                      <p className="text-[10px] text-gray-400">₹{c.price || 4999} • Published</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modals & AI Side Panels */}
      {activeRoom && <LiveKitRoom roomName={activeRoom} onClose={() => setActiveRoom(null)} isHost={true} />}
      <InstructorCommandPalette isOpen={showCmdPalette} onClose={() => setShowCmdPalette(false)} />
      <AiInstructorPanel isOpen={showAiPanel} onClose={() => setShowAiPanel(false)} />
    </div>
  );
}
