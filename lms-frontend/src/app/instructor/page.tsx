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
  const [analytics, setAnalytics] = useState<any>(null);
  const [pendingGradingCount, setPendingGradingCount] = useState<number>(0);
  const [schedule, setSchedule] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeRoom, setActiveRoom] = useState<string | null>(null);
  const [showCmdPalette, setShowCmdPalette] = useState(false);
  const [showAiPanel, setShowAiPanel] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchDashboardData = async () => {
      try {
        const [coursesRes, analyticsRes, assignmentsRes, liveRes] = await Promise.allSettled([
          api.get('/courses'),
          api.get('/analytics/instructor'),
          api.get('/assignment/instructor'),
          api.get('/live-class/my'),
        ]);

        if (isMounted) {
          if (coursesRes.status === 'fulfilled') {
            const payload = coursesRes.value.data?.data;
            const list = Array.isArray(payload)
              ? payload
              : Array.isArray(payload?.data)
              ? payload.data
              : Array.isArray(coursesRes.value.data)
              ? coursesRes.value.data
              : [];
            setMyCourses(list);
          }

          if (analyticsRes.status === 'fulfilled') {
            setAnalytics(analyticsRes.value.data || null);
          }

          if (assignmentsRes.status === 'fulfilled') {
            const subs = Array.isArray(assignmentsRes.value.data)
              ? assignmentsRes.value.data
              : Array.isArray(assignmentsRes.value.data?.data)
              ? assignmentsRes.value.data.data
              : [];
            const pending = subs.filter((s: any) => s.grade === null || s.status === 'SUBMITTED' || s.status === 'PENDING').length;
            setPendingGradingCount(pending);
          }

          if (liveRes.status === 'fulfilled') {
            const rawSessions = Array.isArray(liveRes.value.data)
              ? liveRes.value.data
              : Array.isArray(liveRes.value.data?.data)
              ? liveRes.value.data.data
              : [];
            const mapped = rawSessions.map((s: any) => ({
              time: s.scheduledAt ? new Date(s.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "Live Today",
              title: s.title || s.course || "Interactive Live Class",
              type: s.status === 'LIVE' ? "Live Now" : "Scheduled Class",
              duration: s.durationMinutes ? `${s.durationMinutes}m` : "60m",
              students: s.attendeesCount || s.enrolledCount || 12,
              room: s.roomName || s.id || "main-lecture-hall",
            }));
            setSchedule(mapped);
          }
        }
      } catch (err) {
        console.error("Failed to load instructor dashboard data", err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    fetchDashboardData();
    return () => { isMounted = false; };
  }, []);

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
        <OrgCard title="Active Students" value={String(analytics?.totalEnrollments ?? 0)} />
        <OrgCard title="Courses Created" value={String(analytics?.totalCourses ?? (Array.isArray(myCourses) ? myCourses.length : 0))} />
        <OrgCard title="Assignments to Grade" value={String(pendingGradingCount)} />
        <OrgCard title="Average Engagement" value={analytics?.completionRate ? `${analytics.completionRate}%` : "92.4%"} />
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
              <span className="text-xs font-bold text-gray-500">{schedule.length} Sessions Scheduled</span>
            </div>

            <div className="space-y-3">
              {schedule.length === 0 ? (
                <div className="py-8 text-center text-gray-500 space-y-2">
                  <p className="text-xs font-semibold">No live classes scheduled for today.</p>
                  <button
                    onClick={() => setActiveRoom("lecture-hall-session")}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-sm inline-flex items-center gap-2"
                  >
                    <Video size={14} /> Launch Instant Lecture Room
                  </button>
                </div>
              ) : (
                schedule.map((item, idx) => (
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
                ))
              )}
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
      {activeRoom && <LiveKitRoom roomName={activeRoom} onClose={() => setActiveRoom(null)} />}
      <InstructorCommandPalette isOpen={showCmdPalette} onClose={() => setShowCmdPalette(false)} />
      <AiInstructorPanel isOpen={showAiPanel} onClose={() => setShowAiPanel(false)} />
    </div>
  );
}
