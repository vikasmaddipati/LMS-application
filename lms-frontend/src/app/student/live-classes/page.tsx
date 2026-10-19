"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Video, Calendar, Clock, CheckCircle2, Radio, Play, BookOpen,
  UserCheck, Download, Award, FileText, Sparkles, AlertCircle, RefreshCw, History
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import api from "@/lib/api";
import LiveKitRoom from "@/components/livekit/LiveKitRoom";
type DatePeriod = any;



export default function StudentLiveClassesPage() {
  const searchParams = useSearchParams();
  const roomFromQuery = searchParams ? searchParams.get("room") : null;
  const [activeRoom, setActiveRoom] = useState<string | null>(roomFromQuery || null);
  const embeddedRoomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (roomFromQuery && roomFromQuery !== activeRoom) {
      setActiveRoom(roomFromQuery);
    }
  }, [roomFromQuery]);

  useEffect(() => {
    if (activeRoom) {
      setTimeout(() => {
        embeddedRoomRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 250);
    }
  }, [activeRoom]);
  const [loading, setLoading] = useState(true);
  const [upcoming, setUpcoming] = useState<any[]>([]);
  const [liveNow, setLiveNow] = useState<any[]>([]);
  const [completed, setCompleted] = useState<any[]>([]);
  const [terminated, setTerminated] = useState<any[]>([]);
  const [missed, setMissed] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<"UPCOMING" | "LIVE" | "COMPLETED" | "TERMINATED" | "MISSED">("UPCOMING");

  // Analytics & Date Filter State
  const [selectedPeriod, setSelectedPeriod] = useState<DatePeriod>("TODAY");
  const [analytics, setAnalytics] = useState<any>(null);

  const fetchAnalytics = useCallback(async (period: DatePeriod = selectedPeriod, sDate?: string, eDate?: string) => {
    try {
      const query = `?period=${period}${sDate ? `&startDate=${sDate}` : ""}${eDate ? `&endDate=${eDate}` : ""}`;
      const res = await api.get(`/live-class/analytics${query}`);
      if (res.data) setAnalytics(res.data);
    } catch (_) {
      setAnalytics({
        period,
        todayUpcomingCount: 0,
        todayLiveCount: 0,
        todayCompletedCount: 0,
        learningHours: 0,
        attendancePercentage: 0,
      });
    }
  }, [selectedPeriod]);

  const fetchStudentClasses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/live-class/my?todayOnly=true");
      const data = res.data;
      if (data) {
        setUpcoming(data.upcoming || []);
        setLiveNow(data.liveNow || []);
        setCompleted(data.completed || []);
        setTerminated(data.terminated || (data.all || []).filter((s: any) => s.status === 'TERMINATED'));
        setMissed(data.missed || []);

        if ((data.liveNow || []).length > 0) {
          setActiveTab("LIVE");
        }
      }
    } catch {
      setUpcoming([]);
      setLiveNow([]);
      setCompleted([]);
      setTerminated([]);
      setMissed([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStudentClasses();
    fetchAnalytics(selectedPeriod);

    // Poll every 15 seconds to ensure live classes appear quickly for students
    // (Socket.IO real-time events may not be available if socket.io-client is not installed)
    const pollInterval = setInterval(() => {
      fetchStudentClasses();
    }, 15000);

    // Midnight Auto-Reset Timer setup
    const now = new Date();
    const night = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 2);
    const msToMidnight = night.getTime() - now.getTime();
    const midnightTimer = setTimeout(() => {
      console.log("[Midnight Auto-Reset] Day changed. Refreshing student dashboard summary...");
      fetchAnalytics("TODAY");
      fetchStudentClasses();
    }, msToMidnight);

    // Socket.IO real-time event listener (optional, works if socket.io-client is installed)
    try {
      const socketModule = "socket.io-client";
      import(/* webpackIgnore: true */ socketModule)
        .then((mod: any) => {
          const io = mod?.io || mod?.default || mod;
          if (typeof io === "function") {
            const rawSocketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || (typeof window !== "undefined" && window.location.hostname.endsWith("zerosyntax.in") ? "https://api.lms.zerosyntax.in" : "http://localhost:5000");
            const cleanSocketUrl = rawSocketUrl.replace(/\/+$/, "").replace(/\/live-broadcast$/, "");
            const socket = io(`${cleanSocketUrl}/live-broadcast`, {
              transports: ["websocket"],
            });
            socket.on("live-class-created", () => {
              fetchStudentClasses();
              fetchAnalytics(selectedPeriod);
            });
            socket.on("live-class-started", () => {
              fetchStudentClasses();
              fetchAnalytics(selectedPeriod);
            });
            socket.on("live-class-ended", (payload: any) => {
              fetchStudentClasses();
              fetchAnalytics(selectedPeriod);
              if (payload?.roomName) {
                setActiveRoom((prev) => (prev === payload.roomName ? null : prev));
              } else {
                setActiveRoom(null);
              }
            });
            socket.on("class-ended-by-host", (payload: any) => {
              if (payload?.roomName) {
                setActiveRoom((prev) => (prev === payload.roomName ? null : prev));
              } else {
                setActiveRoom(null);
              }
            });
            socket.on("live-class-terminated", (payload: any) => {
              fetchStudentClasses();
              fetchAnalytics(selectedPeriod);
              if (payload?.roomName) {
                setActiveRoom((prev) => (prev === payload.roomName ? null : prev));
              } else {
                setActiveRoom(null);
              }
            });
          }
        })
        .catch(() => {});
    } catch (_) {}

    return () => {
      clearInterval(pollInterval);
      clearTimeout(midnightTimer);
    };
  }, [fetchStudentClasses, fetchAnalytics, selectedPeriod]);

  const handlePeriodChange = (period: DatePeriod, sDate?: string, eDate?: string) => {
    setSelectedPeriod(period);
    fetchAnalytics(period, sDate, eDate);
  };

  const handleJoinClass = async (session: any) => {
    if (!session || (!session.isLive && session.status !== "LIVE" && session.status !== "LIVE NOW")) {
      alert("No live class is currently running.");
      return;
    }

    try {
      await api.post(`/live-class/${session.id}/join`);
      setActiveRoom(session.roomName || session.id || "lms-room-1");
    } catch (err: any) {
      if (err.response?.status === 400 || err.response?.data?.message?.includes("ended")) {
        alert("This live class has expired or ended. Re-entry is restricted.");
        fetchStudentClasses();
      } else {
        setActiveRoom(session.roomName || session.id || "lms-room-1");
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16 font-sans relative">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <Video className="text-indigo-600 dark:text-indigo-400" size={32} /> Student Live Learning Hub
          </h1>
          <p className="text-gray-500 text-sm mt-1">Interactive WebRTC live classrooms, attendance analytics, and session recordings.</p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Link
            href="/student/live-classes/calendar"
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-2xl shadow-lg transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Calendar size={16} /> Calendar View
          </Link>
          <Link
            href="/student/live-classes/history"
            className="px-5 py-2.5 bg-gray-900 dark:bg-gray-700 hover:bg-gray-800 text-white font-bold text-xs rounded-2xl shadow-lg transition-colors flex items-center gap-2 cursor-pointer"
          >
            <History size={16} /> View History
          </Link>
        </div>
      </div>

      {/* Date Period Filter Bar */}
      

      {/* Summary Reset Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-6 bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase text-indigo-600 dark:text-indigo-400">Today's Upcoming Classes</span>
            <Calendar size={18} className="text-indigo-500" />
          </div>
          <p className="text-3xl font-black text-gray-900 dark:text-white">
            {upcoming.length}
          </p>
          <p className="text-[11px] font-bold text-gray-400">Resets daily at 00:00 AM</p>
        </div>

        <div className="p-6 bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase text-red-600 dark:text-red-400">Today's Live Classes</span>
            <Radio size={18} className="text-red-500 animate-pulse" />
          </div>
          <p className="text-3xl font-black text-gray-900 dark:text-white">
            {liveNow.length}
          </p>
          <p className="text-[11px] font-bold text-gray-400">{liveNow.length > 0 ? "HD Streaming Now" : "No live classes now"}</p>
        </div>

        <div className="p-6 bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase text-emerald-600 dark:text-emerald-400">Today's Completed Classes</span>
            <CheckCircle2 size={18} className="text-emerald-500" />
          </div>
          <p className="text-3xl font-black text-gray-900 dark:text-white">
            {completed.length}
          </p>
          <p className="text-[11px] font-bold text-gray-400">Recordings Available</p>
        </div>

        <div className="p-6 bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase text-purple-600 dark:text-purple-400">Total Learning Hours</span>
            <Clock size={18} className="text-purple-500" />
          </div>
          <p className="text-3xl font-black text-gray-900 dark:text-white">
            {analytics?.learningHours ?? 0} hrs
          </p>
          <p className="text-[11px] font-bold text-gray-400">Attendance Rate: {analytics?.attendancePercentage ?? 0}%</p>
        </div>
      </div>

      {/* Student Quick Actions Bar */}
      <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-indigo-900 p-6 rounded-3xl text-white shadow-xl space-y-4">
        <div className="flex items-center justify-between border-b border-emerald-700/60 pb-3">
          <h3 className="font-extrabold text-sm flex items-center gap-2">
            <Sparkles size={18} className="text-amber-400" /> Student Quick Actions
          </h3>
          <span className="text-xs font-bold text-emerald-200">One-click learning portal</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          <button
            onClick={() => {
              if (liveNow.length > 0 && liveNow[0]) {
                handleJoinClass(liveNow[0]);
              } else {
                setActiveTab("LIVE");
                alert("No live classes are currently available. An instructor has not started a live session yet.");
              }
            }}
            className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl text-center space-y-1 transition-all cursor-pointer border border-white/10"
          >
            <Radio size={18} className={`mx-auto ${liveNow.length > 0 ? 'text-red-400 animate-pulse' : 'text-gray-400'}`} />
            <span className="text-[11px] font-bold block">Join Live Class</span>
          </button>

          <a
            href="/student/courses"
            className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl text-center space-y-1 transition-all cursor-pointer border border-white/10 block"
          >
            <BookOpen size={18} className="mx-auto text-cyan-300" />
            <span className="text-[11px] font-bold block">Continue Learning</span>
          </a>

          <button
            onClick={() => setActiveTab("COMPLETED")}
            className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl text-center space-y-1 transition-all cursor-pointer border border-white/10"
          >
            <UserCheck size={18} className="mx-auto text-amber-300" />
            <span className="text-[11px] font-bold block">View Attendance</span>
          </button>

          <button
            onClick={() => setActiveTab("COMPLETED")}
            className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl text-center space-y-1 transition-all cursor-pointer border border-white/10"
          >
            <Play size={18} className="mx-auto text-pink-300" />
            <span className="text-[11px] font-bold block">Watch Recording</span>
          </button>

          <a
            href="/student/assignments"
            className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl text-center space-y-1 transition-all cursor-pointer border border-white/10 block"
          >
            <FileText size={18} className="mx-auto text-purple-300" />
            <span className="text-[11px] font-bold block">View Assignments</span>
          </a>

          <a
            href="/student/examinations"
            className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl text-center space-y-1 transition-all cursor-pointer border border-white/10 block"
          >
            <Award size={18} className="mx-auto text-yellow-300" />
            <span className="text-[11px] font-bold block">Take Exams</span>
          </a>

          <a
            href="/student/certificates"
            className="p-3 bg-white/10 hover:bg-white/20 rounded-2xl text-center space-y-1 transition-all cursor-pointer border border-white/10 block"
          >
            <Download size={18} className="mx-auto text-emerald-300" />
            <span className="text-[11px] font-bold block">Certificates</span>
          </a>
        </div>
      </div>

      {/* Enterprise Learning Analytics & Responsive Charts */}
      

      {/* Student Historical Reports Section */}
      

      {/* Categorized Class Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-xl space-y-6">
        <div className="flex gap-2 bg-gray-100 dark:bg-gray-900 p-1.5 rounded-2xl flex-wrap">
          {(["UPCOMING", "LIVE", "COMPLETED", "TERMINATED", "MISSED"] as const).map((tab) => {
            const count = tab === "UPCOMING" ? upcoming.length : tab === "LIVE" ? liveNow.length : tab === "COMPLETED" ? completed.length : tab === "TERMINATED" ? terminated.length : missed.length;
            return (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
                  activeTab === tab ? "bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 shadow-sm" : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                {tab === "LIVE" && liveNow.length > 0 && <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />}
                {tab} CLASSES ({count})
              </button>
            );
          })}
        </div>

        {/* Tab Content Display */}
        <div className="space-y-4">
          {activeTab === "LIVE" && (
            liveNow.length === 0 ? (
              <div className="p-12 text-center space-y-2 bg-gray-50 dark:bg-gray-900/50 rounded-3xl border border-dashed border-gray-200 dark:border-gray-700">
                <Radio size={36} className="mx-auto text-gray-400" />
                <p className="text-sm font-bold text-gray-700 dark:text-gray-300">No live classes are currently available.</p>
                <p className="text-xs text-gray-500">No instructor has started a live class yet. Check the Upcoming Classes tab for scheduled sessions.</p>
              </div>
            ) : (
              liveNow.map((s) => (
                <div key={s.id} className="p-6 bg-red-50/50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-red-600 dark:text-red-400">
                      <span className="px-2 py-0.5 bg-red-600 text-white rounded-md text-[10px] uppercase font-black animate-pulse">🔴 LIVE NOW</span>
                      <span>•</span>
                      <span>{s.course}</span>
                      <span>•</span>
                      <span>Instructor: {s.instructor || "Instructor"}</span>
                    </div>
                    <h4 className="font-extrabold text-lg text-gray-900 dark:text-white">{s.title}</h4>
                    <p className="text-xs text-gray-500">Subject: {s.subject || "Core Subject"} | Duration: {s.durationMinutes || 60} Mins</p>
                  </div>

                  <button
                    onClick={() => handleJoinClass(s)}
                    className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-2xl shadow-lg transition-colors flex items-center gap-2 cursor-pointer animate-pulse"
                  >
                    <Radio size={16} /> Join Live Room
                  </button>
                </div>
              ))
            )
          )}

          {activeTab === "UPCOMING" && (
            upcoming.length === 0 ? (
              <div className="p-12 text-center space-y-2 bg-gray-50 dark:bg-gray-900/50 rounded-3xl border border-dashed border-gray-200 dark:border-gray-700">
                <Calendar size={36} className="mx-auto text-gray-400" />
                <p className="text-sm font-bold text-gray-700 dark:text-gray-300">No upcoming live classes scheduled</p>
                <p className="text-xs text-gray-500">When your instructor schedules a live class for your enrolled courses, it will appear here.</p>
              </div>
            ) : (
              upcoming.map((s) => (
                <div key={s.id} className="p-6 bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 rounded-md text-[10px] uppercase font-black">SCHEDULED</span>
                      <span>•</span>
                      <span>{s.course}</span>
                      <span>•</span>
                      <span>Instructor: {s.instructor || "Instructor"}</span>
                    </div>
                    <h4 className="font-extrabold text-lg text-gray-900 dark:text-white">{s.title}</h4>
                    <p className="text-xs text-gray-500">Subject: {s.subject || "Core Subject"} | Scheduled: {new Date(s.scheduledAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({s.durationMinutes || 60} Mins)</p>
                  </div>

                  <button
                    disabled
                    className="px-4 py-2.5 bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 font-bold text-xs rounded-2xl cursor-not-allowed flex items-center gap-1.5 opacity-80"
                  >
                    <Clock size={14} /> Starts at {s.scheduledAt ? new Date(s.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Scheduled Time'}
                  </button>
                </div>
              ))
            )
          )}

          {activeTab === "COMPLETED" && (
            completed.length === 0 ? (
              <div className="p-12 text-center space-y-2 bg-gray-50 dark:bg-gray-900/50 rounded-3xl border border-dashed border-gray-200 dark:border-gray-700">
                <CheckCircle2 size={36} className="mx-auto text-gray-400" />
                <p className="text-sm font-bold text-gray-700 dark:text-gray-300">No completed live classes yet</p>
              </div>
            ) : (
              completed.map((s) => (
                <div key={s.id} className="p-6 bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 rounded-md text-[10px] uppercase font-black">✓ COMPLETED</span>
                      <span>•</span>
                      <span>{s.course}</span>
                    </div>
                    <h4 className="font-extrabold text-lg text-gray-900 dark:text-white">{s.title}</h4>
                    <p className="text-xs text-gray-500">Instructor: {s.instructor || "Instructor"} | Duration: {s.durationMinutes || 60} Mins</p>
                  </div>

                  {s.recordingUrl ? (
                    <a
                      href={s.recordingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-2xl shadow-md transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <Play size={16} /> Watch Recording
                    </a>
                  ) : (
                    <span className="text-xs text-gray-400 font-bold">Recording Processing</span>
                  )}
                </div>
              ))
            )
          )}

          {activeTab === "TERMINATED" && (
            terminated.length === 0 ? (
              <div className="p-12 text-center space-y-2 bg-gray-50 dark:bg-gray-900/50 rounded-3xl border border-dashed border-gray-200 dark:border-gray-700">
                <AlertCircle size={36} className="mx-auto text-emerald-500" />
                <p className="text-sm font-bold text-gray-700 dark:text-gray-300">No terminated live classes.</p>
              </div>
            ) : (
              terminated.map((s) => (
                <div key={s.id} className="p-6 bg-red-50/50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/50 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-red-600 dark:text-red-400">
                      <span className="px-2 py-0.5 bg-red-600 text-white rounded-md text-[10px] uppercase font-black">⚠️ CLASS TERMINATED</span>
                      <span className="px-2 py-0.5 bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300 rounded-md text-[10px] uppercase font-black">Reason: {s.terminationReason || 'NOT_STARTED'}</span>
                      <span>•</span>
                      <span>{s.course}</span>
                    </div>
                    <h4 className="font-extrabold text-lg text-gray-900 dark:text-white">{s.title}</h4>
                    <p className="text-xs text-gray-500">Instructor: {s.instructor || "Instructor"} | Scheduled: {new Date(s.scheduledAt || Date.now()).toLocaleString()}</p>
                  </div>

                  <div className="text-xs font-bold text-gray-400">
                    {s.recordingUrl ? (
                      <a
                        href={s.recordingUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-2"
                      >
                        <Play size={14} /> Watch Recording
                      </a>
                    ) : (
                      <span>No Recording Available</span>
                    )}
                  </div>
                </div>
              ))
            )
          )}

          {activeTab === "MISSED" && (
            missed.length === 0 ? (
              <div className="p-12 text-center space-y-2 bg-gray-50 dark:bg-gray-900/50 rounded-3xl border border-dashed border-gray-200 dark:border-gray-700">
                <AlertCircle size={36} className="mx-auto text-emerald-500" />
                <p className="text-sm font-bold text-gray-700 dark:text-gray-300">Great job! You haven't missed any live classes.</p>
              </div>
            ) : (
              missed.map((s) => (
                <div key={s.id} className="p-6 bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/50 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-amber-600 dark:text-amber-400">
                      <span className="px-2 py-0.5 bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 rounded-md text-[10px] uppercase font-black">MISSED</span>
                      <span>•</span>
                      <span>{s.course}</span>
                    </div>
                    <h4 className="font-extrabold text-lg text-gray-900 dark:text-white">{s.title}</h4>
                    <p className="text-xs text-gray-500">Scheduled: {new Date(s.scheduledAt).toLocaleString()}</p>
                  </div>

                  {s.recordingUrl && (
                    <a
                      href={s.recordingUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-2"
                    >
                      <Play size={14} /> Catch Up Recording
                    </a>
                  )}
                </div>
              ))
            )
          )}
        </div>
      </div>

      {/* Embedded LiveKit Virtual Classroom at Bottom of Page */}
      {activeRoom && (
        <div ref={embeddedRoomRef} className="pt-4 scroll-mt-2">
          <div className="bg-gray-950 border-2 border-indigo-500/50 rounded-2xl p-3 sm:p-4 shadow-2xl space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-gray-800">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                <div>
                  <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                    <Radio size={16} className="text-red-500 animate-pulse" /> Live Classroom (Student View)
                  </h3>
                  <p className="text-[11px] text-gray-400">You are in the live classroom. Use the controls below to participate.</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 bg-indigo-950 border border-indigo-500/40 text-indigo-300 text-xs font-mono font-bold rounded-lg">
                  Room: {activeRoom}
                </span>
                <button
                  onClick={() => setActiveRoom(null)}
                  className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white text-xs font-bold rounded-lg transition-all cursor-pointer"
                >
                  Leave / Hide View
                </button>
              </div>
            </div>

            <div className="rounded-xl overflow-hidden h-[380px] sm:h-[400px] bg-black border border-gray-800">
              <LiveKitRoom
                roomName={activeRoom}
                onClose={() => {
                  setActiveRoom(null);
                  fetchStudentClasses();
                  fetchAnalytics();
                }}
                isHost={false}
                inline={true}
                skipLobby={true}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
