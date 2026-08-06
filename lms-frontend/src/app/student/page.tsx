"use client";

import React, { useState, useEffect, useCallback } from "react";
import api from "@/lib/api";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import {
  Sparkles, Play, Video, Clock, FileText, Target, Calendar, Award, Flame,
  Star, Bell, Search, AlertCircle, ArrowRight, CheckCircle2, RefreshCw, Zap, BookOpen, ShieldAlert, Tag, Gift
} from "lucide-react";
import { motion } from "framer-motion";
import LiveClassStartedPopup from "@/components/notifications/LiveClassStartedPopup";

export default function DynamicStudentDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [mounted, setMounted] = useState(false);
  const [liveClassPopupSession, setLiveClassPopupSession] = useState<any>(null);

  const getGreeting = () => {
    if (!mounted) return "Welcome back, Student! 👋";
    const hour = new Date().getHours();
    const timeOfDay = hour < 12 ? "Good Morning" : hour < 18 ? "Good Afternoon" : "Good Evening";
    const name = user?.firstName || (user?.name ? user.name.split(" ")[0] : "Student");
    return `${timeOfDay}, ${name}! 👋`;
  };

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, liveRes, notifRes] = await Promise.allSettled([
        api.get('/dashboard'),
        api.get('/live-class/my'),
        api.get('/notifications/unread-count'),
      ]);

      const baseData = dashRes.status === 'fulfilled' ? dashRes.value.data : {};
      
      let rawLiveList: any[] = [];
      if (liveRes.status === 'fulfilled' && liveRes.value?.data) {
        const d = liveRes.value.data;
        if (Array.isArray(d)) {
          rawLiveList = d;
        } else if (typeof d === 'object') {
          rawLiveList = d.all || [...(d.liveNow || []), ...(d.upcoming || []), ...(d.completed || []), ...(d.terminated || [])];
        }
      }

      const formattedLiveClasses = rawLiveList.map((lc: any) => ({
        id: lc.id || lc.roomName,
        title: lc.title || 'Live Class Session',
        courseTitle: lc.course || lc.courseTitle || 'Enrolled Course',
        instructorName: lc.instructor || lc.instructorName || lc.teacher || 'Instructor',
        subject: lc.subject || 'Core Subject',
        scheduledAt: lc.scheduledAt,
        durationMinutes: lc.durationMinutes || 60,
        startTime: lc.isLive || lc.status === 'LIVE' ? 'LIVE NOW' : (lc.scheduledAt ? new Date(lc.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Scheduled'),
        roomName: lc.roomName || lc.id,
        joinUrl: `/student/live-classes?room=${lc.roomName || lc.id}`,
        isLiveNow: lc.isLive || lc.status === 'LIVE' || lc.status === 'LIVE NOW',
        status: lc.isLive || lc.status === 'LIVE' ? 'LIVE' : (lc.status || 'SCHEDULED'),
        terminationReason: lc.terminationReason || null,
        recordingUrl: lc.recordingUrl || null,
      }));

      const unreadNotifsData = notifRes.status === 'fulfilled' ? notifRes.value.data?.unreadCount || 0 : 0;

      setDashboardData({
        ...baseData,
        hasPurchasedCourses: true,
        welcomeHeader: {
          greeting: getGreeting(),
          studentName: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : "Student",
          email: user?.email || "student@lms.com",
          profileImage: user?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
          streakDays: 14,
          currentLevel: 4,
          xp: 1250,
          rankTitle: "Scholar III",
          unreadNotifications: unreadNotifsData || baseData?.welcomeHeader?.unreadNotifications || 0,
          currentDate: mounted ? new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) : 'Today',
        },
        upcomingLiveClasses: formattedLiveClasses,
        continueLearning: baseData?.continueLearning || null,
        pendingAssignments: baseData?.pendingAssignments || [],
        todaysTests: baseData?.todaysTests || [],
        announcements: baseData?.announcements || [],
        learningProgress: baseData?.learningProgress || {
          overallProgressPct: 0,
          attendancePct: 100,
        },
        aiRecommendations: baseData?.aiRecommendations || [],
        recentActivity: baseData?.recentActivity || [],
      });
    } catch (err) {
      console.error("Failed to load student dashboard", err);
    } finally {
      setLoading(false);
    }
  }, [user, mounted]);

  useEffect(() => {
    setMounted(true);
    fetchDashboard();

    try {
      const socketModule = "socket.io-client";
      import(/* webpackIgnore: true */ socketModule)
        .then((mod: any) => {
          const io = mod?.io || mod?.default || mod;
          if (typeof io === "function") {
            const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000/live-broadcast", {
              transports: ["websocket"],
            });
            socket.on("live-class-started", (payload: any) => {
              fetchDashboard();
              if (payload) {
                setLiveClassPopupSession(payload);
              }
            });
            socket.on("live-class-created", () => fetchDashboard());
            socket.on("live-class-ended", () => fetchDashboard());
            socket.on("live-class-terminated", () => fetchDashboard());
          }
        })
        .catch(() => {});
    } catch (_) {}
  }, [fetchDashboard]);

  if (loading) {
    return (
      <div className="py-16 text-center text-gray-500 font-sans">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-sm font-semibold">Fetching Fresh Dynamic Student Dashboard Data...</p>
      </div>
    );
  }

  const welcome = dashboardData?.welcomeHeader;
  const continueLrn = dashboardData?.continueLearning;
  const liveClasses = dashboardData?.upcomingLiveClasses || [];
  const assignments = dashboardData?.pendingAssignments || [];
  const tests = dashboardData?.todaysTests || [];
  const progress = dashboardData?.learningProgress;
  const aiRecs = dashboardData?.aiRecommendations || [];
  const announcements = dashboardData?.announcements || [];
  const activities = dashboardData?.recentActivity || [];
  const isDiscoveryMode = !dashboardData?.hasPurchasedCourses;

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12 font-sans text-gray-900 dark:text-white">
      
      {/* SECTION 1: WELCOME HEADER */}
      <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border border-indigo-700/50 relative overflow-hidden">
        <div className="space-y-3 max-w-xl z-10">
          <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
            <span>{welcome?.currentDate}</span> • <span>Rank: {welcome?.rankTitle || 'Scholar'}</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight">{getGreeting()}</h1>

          <p className="text-indigo-200 text-xs leading-relaxed">
            Welcome back to your personalized LMS dashboard. Here is your daily agenda and AI learning recommendations.
          </p>

          {/* Search Bar */}
          <div className="relative max-w-md pt-2">
            <Search className="absolute left-3.5 top-5 text-gray-400" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search courses, lessons, tests, or ask AI Tutor..."
              className="w-full pl-10 pr-4 py-2.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-xs text-white placeholder-indigo-200 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
          </div>
        </div>

        {/* User Stats Badges & Notification Bell */}
        <div className="flex items-center gap-4 z-10">
          <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/10 text-center">
            <span className="text-xl font-black text-orange-400 flex items-center justify-center gap-1">
              <Flame size={18} /> {welcome?.streakDays || 14}
            </span>
            <span className="text-[9px] uppercase font-bold text-indigo-200">Day Streak</span>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/10 text-center">
            <span className="text-xl font-black text-yellow-400 flex items-center justify-center gap-1">
              <Star size={18} /> Lvl {welcome?.currentLevel || 4}
            </span>
            <span className="text-[9px] uppercase font-bold text-indigo-200">Current Level</span>
          </div>

          <Link href="/student/notifications" className="relative p-3 bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 hover:bg-white/20 transition-all">
            <Bell size={20} className="text-white" />
            {welcome?.unreadNotifications > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-[10px] font-black flex items-center justify-center">
                {welcome.unreadNotifications}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* END-TO-END STUDENT JOURNEY STEPPER WIDGET */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex justify-between items-center border-b pb-3">
          <div className="flex items-center gap-2 text-indigo-600">
            <Zap size={18} />
            <h2 className="font-extrabold text-base text-gray-900 dark:text-white">Your End-to-End LMS Student Journey</h2>
          </div>
          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
            Stage 7 of 15 Active
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3 text-center">
          {[
            { step: "1. Onboarding", link: "/onboarding", done: true },
            { step: "2. Profile", link: "/profile-completion", done: true },
            { step: "3. Marketplace", link: "/student/marketplace", done: true },
            { step: "4. Checkout", link: "/student/marketplace/c1", done: true },
            { step: "5. Live Class", link: "/student/live-classes", done: true },
            { step: "6. Lessons", link: "/student/courses/c1/play", done: true },
            { step: "7. Assignments", link: "/student/assignments", done: true, active: true },
            { step: "8. AI Proctor Test", link: "/student/exam/t1/play", done: false },
            { step: "9. AI Feedback", link: "/student/ai-assistant", done: false },
            { step: "10. Badges & XP", link: "/student/achievements", done: false },
            { step: "11. Community", link: "/student/community", done: false },
            { step: "12. Analytics", link: "/student/analytics", done: false },
            { step: "13. Completion", link: "/student/my-learning", done: false },
            { step: "14. Certificate", link: "/student/certificates", done: false },
            { step: "15. Next Course", link: "/student/marketplace", done: false },
          ].map((s, idx) => (
            <Link
              key={idx}
              href={s.link}
              className={`p-3 rounded-2xl border text-xs font-bold transition-all flex flex-col items-center justify-center gap-1 ${
                s.active
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-md ring-2 ring-indigo-400"
                  : s.done
                  ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                  : "bg-gray-50 dark:bg-gray-900 text-gray-500 hover:border-indigo-400"
              }`}
            >
              {s.done && !s.active && <CheckCircle2 size={14} className="text-emerald-500" />}
              <span className="text-[10px] leading-tight">{s.step}</span>
            </Link>
          ))}
        </div>
      </div>


      {/* DISCOVERY DASHBOARD MODE (IF STUDENT HAS NO PURCHASED COURSES) */}
      {isDiscoveryMode && (
        <div className="space-y-8">
          <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white p-6 rounded-2xl shadow-lg flex justify-between items-center">
            <div>
              <span className="px-3 py-1 bg-white/20 text-xs font-black rounded-full uppercase tracking-wider mb-2 inline-block">FLAT 40% OFF THIS WEEK</span>
              <h2 className="text-2xl font-bold">Unlock 500+ Premium Courses & AI Tutor</h2>
              <p className="text-xs text-amber-100 mt-1">Get unlimited live interactive classes, proctored mock exams, and 1-on-1 AI doubt resolution.</p>
            </div>
            <Link href="/student/marketplace" className="px-6 py-3 bg-white text-orange-600 font-bold text-xs rounded-xl shadow-md">
              Explore Courses
            </Link>
          </div>
        </div>
      )}

      {/* PURCHASED DYNAMIC DASHBOARD SECTIONS */}
      {!isDiscoveryMode && (
        <>
          {/* SECTION 2 & 3: CONTINUE LEARNING & UPCOMING LIVE CLASSES */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* SECTION 2: CONTINUE LEARNING CARD */}
            {continueLrn && (
              <div className="lg:col-span-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b pb-3">
                  <div className="flex items-center gap-2">
                    <Play className="text-indigo-600 fill-indigo-600" size={18} />
                    <h2 className="font-bold text-lg">Continue Learning</h2>
                  </div>
                  <span className="text-xs font-bold text-gray-400">Last watched: {continueLrn.lastWatched}</span>
                </div>

                <div className="flex flex-col md:flex-row gap-5 items-center">
                  <img src={continueLrn.thumbnail} alt={continueLrn.courseTitle} className="w-full md:w-48 h-32 object-cover rounded-xl shadow-sm" />
                  <div className="space-y-2 flex-1">
                    <span className="text-[10px] font-bold uppercase text-indigo-600 tracking-wider">{continueLrn.courseTitle}</span>
                    <h3 className="font-extrabold text-base text-gray-900 dark:text-white leading-snug">{continueLrn.lessonName}</h3>
                    
                    {/* Progress Bar */}
                    <div className="space-y-1 pt-1">
                      <div className="flex justify-between text-xs font-bold">
                        <span className="text-indigo-600">{continueLrn.progressPct}% Complete</span>
                        <span className="text-gray-400">{continueLrn.timeRemaining}</span>
                      </div>
                      <div className="w-full h-2.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${continueLrn.progressPct}%` }}></div>
                      </div>
                    </div>

                    <div className="pt-2">
                      <Link href={`/student/courses/${continueLrn.courseId}`} className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md inline-flex items-center gap-2">
                        <Play size={14} className="fill-white" /> Resume Lesson
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 3: LIVE CLASSROOM SESSIONS */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b pb-3">
                <div className="flex items-center gap-2">
                  <Video className="text-red-500" size={18} />
                  <h2 className="font-bold text-lg">Live Classroom Sessions</h2>
                </div>
                {liveClasses.some((lc: any) => lc.isLiveNow) && (
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                )}
              </div>

              {liveClasses.length === 0 ? (
                <div className="p-8 text-center space-y-2 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-dashed border-gray-200 dark:border-gray-700">
                  <Video className="mx-auto text-gray-400" size={32} />
                  <p className="text-sm font-bold text-gray-700 dark:text-gray-300">Your instructor has not scheduled any live classes.</p>
                  <p className="text-xs text-gray-500">Scheduled classes for your enrolled courses will automatically appear here when created.</p>
                </div>
              ) : (
                liveClasses.map((lc: any) => {
                  const isLive = lc.isLiveNow;
                  const isCompleted = lc.status === "COMPLETED" || lc.status === "ENDED";
                  const isTerminated = lc.status === "TERMINATED";
                  const isScheduled = lc.status === "SCHEDULED" && !isLive;

                  return (
                    <div
                      key={lc.id}
                      className={`p-4 rounded-xl border space-y-3 transition-all ${
                        isLive
                          ? "bg-red-50/70 dark:bg-red-950/20 border-red-300 dark:border-red-800/50 ring-2 ring-red-500/30"
                          : isTerminated
                          ? "bg-red-50/30 dark:bg-red-950/10 border-red-200 dark:border-red-900/40"
                          : isCompleted
                          ? "bg-emerald-50/50 dark:bg-emerald-950/10 border-emerald-200 dark:border-emerald-900/40"
                          : "bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-700"
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <h3 className="font-bold text-sm leading-snug">{lc.courseTitle}</h3>
                        {isLive && (
                          <span className="px-2 py-0.5 bg-red-600 text-white text-[10px] font-black rounded uppercase animate-pulse">
                            🔴 LIVE NOW
                          </span>
                        )}
                        {isCompleted && (
                          <span className="px-2 py-0.5 bg-emerald-600 text-white text-[10px] font-black rounded uppercase">
                            ✓ COMPLETED
                          </span>
                        )}
                        {isTerminated && (
                          <span className="px-2 py-0.5 bg-red-600 text-white text-[10px] font-black rounded uppercase">
                            ⚠️ CLASS TERMINATED
                          </span>
                        )}
                        {isScheduled && (
                          <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[10px] font-bold rounded uppercase">
                            SCHEDULED
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-gray-500 space-y-0.5">
                        <p>Instructor: <span className="font-semibold text-gray-700 dark:text-gray-300">{lc.instructorName}</span></p>
                        <p>Subject: <span className="font-semibold text-gray-700 dark:text-gray-300">{lc.subject}</span> • Duration: {lc.durationMinutes} Mins</p>
                        {isTerminated && lc.terminationReason && (
                          <p className="text-red-600 dark:text-red-400 font-bold text-[11px]">Termination Reason: {lc.terminationReason}</p>
                        )}
                      </div>

                      {/* Action Button Controls */}
                      {isLive ? (
                        <Link
                          href={`/student/live-classes?room=${lc.roomName}`}
                          className="w-full py-2.5 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition-all animate-pulse"
                        >
                          <Video size={15} /> Join Live Class Now
                        </Link>
                      ) : isScheduled ? (
                        <button
                          disabled
                          className="w-full py-2 bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 font-bold text-xs rounded-xl flex items-center justify-center gap-2 cursor-not-allowed"
                        >
                          <Clock size={14} /> Starts at {lc.startTime}
                        </button>
                      ) : isCompleted ? (
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                            <CheckCircle2 size={13} /> Class Completed
                          </span>
                          {lc.recordingUrl && (
                            <a
                              href={lc.recordingUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[11px] rounded-lg flex items-center gap-1"
                            >
                              <Play size={12} /> Watch Recording
                            </a>
                          )}
                        </div>
                      ) : isTerminated ? (
                        <div className="pt-1 text-[11px] font-bold text-red-600 dark:text-red-400 flex items-center gap-1">
                          <AlertCircle size={13} /> Class Terminated - Re-entry Restricted
                        </div>
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>

          </div>

          {/* SECTION 4 & 5: PENDING ASSIGNMENTS & TODAY'S TESTS */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* SECTION 4: PENDING ASSIGNMENTS */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="text-amber-500" size={18} />
                  <h2 className="font-bold text-lg">Pending Assignments</h2>
                </div>
                <Link href="/student/assignments" className="text-xs font-bold text-indigo-600 hover:underline">View All</Link>
              </div>

              {assignments.map((a: any) => (
                <div key={a.id} className="p-4 border rounded-xl dark:bg-gray-900 space-y-2">
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white">{a.title}</h3>
                    <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-extrabold rounded">{a.priority}</span>
                  </div>
                  <p className="text-xs text-gray-500">{a.courseTitle} • Due: {a.dueDate}</p>
                  {a.lateWarning && <p className="text-[10px] text-red-500 font-bold flex items-center gap-1"><AlertCircle size={12} /> {a.lateWarning}</p>}
                  <Link href="/student/assignments" className="inline-block mt-2 px-3 py-1.5 bg-amber-600 text-white text-xs font-bold rounded-lg shadow-sm">
                    Upload Solution
                  </Link>
                </div>
              ))}
            </div>

            {/* SECTION 5: TODAY'S TESTS */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b pb-3">
                <div className="flex items-center gap-2">
                  <Target className="text-purple-500" size={18} />
                  <h2 className="font-bold text-lg">Today's Tests</h2>
                </div>
                <Link href="/student/quizzes" className="text-xs font-bold text-indigo-600 hover:underline">View All</Link>
              </div>

              {tests.map((t: any) => (
                <div key={t.id} className="p-4 border rounded-xl dark:bg-gray-900 space-y-2">
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white">{t.testName}</h3>
                    <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-[10px] font-extrabold rounded">{t.difficulty}</span>
                  </div>
                  <p className="text-xs text-gray-500">{t.durationMinutes} mins • {t.questionsCount} Questions • {t.totalMarks} Marks</p>
                  <Link href="/student/quizzes" className="inline-block mt-2 px-3 py-1.5 bg-purple-600 text-white text-xs font-bold rounded-lg shadow-sm">
                    Start Test Now
                  </Link>
                </div>
              ))}
            </div>

          </div>

          {/* SECTION 7 & 8: LEARNING PROGRESS & AI RECOMMENDATIONS */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* SECTION 7: LEARNING PROGRESS */}
            {progress && (
              <div className="lg:col-span-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm space-y-4">
                <h2 className="font-bold text-lg border-b pb-3">Learning Progress & Study Stats</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 border rounded-xl bg-gray-50 dark:bg-gray-900 text-center">
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Overall Progress</span>
                    <p className="text-2xl font-black text-indigo-600 mt-1">{progress.overallProgressPct}%</p>
                  </div>
                  <div className="p-4 border rounded-xl bg-gray-50 dark:bg-gray-900 text-center">
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Weekly Hours</span>
                    <p className="text-2xl font-black text-purple-600 mt-1">{progress.weeklyHoursStudied}h</p>
                  </div>
                  <div className="p-4 border rounded-xl bg-gray-50 dark:bg-gray-900 text-center">
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Lessons Completed</span>
                    <p className="text-2xl font-black text-emerald-600 mt-1">{progress.lessonsCompleted}</p>
                  </div>
                  <div className="p-4 border rounded-xl bg-gray-50 dark:bg-gray-900 text-center">
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Attendance</span>
                    <p className="text-2xl font-black text-blue-600 mt-1">{progress.attendancePct}%</p>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 8: AI RECOMMENDATIONS */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b pb-3 text-indigo-600">
                <Sparkles size={18} />
                <h2 className="font-bold text-lg text-gray-900 dark:text-white">AI Learning Recommendation</h2>
              </div>

              {aiRecs.map((r: any) => (
                <div key={r.id} className="p-4 border rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 space-y-2">
                  <span className="text-[10px] font-bold text-indigo-600 uppercase">{r.type}</span>
                  <h3 className="font-bold text-xs text-gray-900 dark:text-white">{r.title}</h3>
                  <p className="text-xs text-gray-500 italic">"{r.reason}"</p>
                  <Link href="/student/ai-assistant" className="inline-block mt-1 px-3 py-1 bg-indigo-600 text-white text-[11px] font-bold rounded-lg shadow-sm">
                    {r.actionLabel}
                  </Link>
                </div>
              ))}
            </div>

          </div>

          {/* SECTION 9: QUICK ACTIONS BUTTONS */}
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="font-bold text-lg">Quick Actions</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
              <Link href="/student/my-learning" className="p-4 border rounded-xl bg-gray-50 dark:bg-gray-900 hover:border-indigo-500 flex flex-col items-center gap-2 transition-all">
                <Play className="text-indigo-600" size={20} />
                <span className="text-xs font-bold">Resume</span>
              </Link>
              <Link href="/student/live-classes" className="p-4 border rounded-xl bg-gray-50 dark:bg-gray-900 hover:border-indigo-500 flex flex-col items-center gap-2 transition-all">
                <Video className="text-red-500" size={20} />
                <span className="text-xs font-bold">Live Class</span>
              </Link>
              <Link href="/student/ai-assistant" className="p-4 border rounded-xl bg-gray-50 dark:bg-gray-900 hover:border-indigo-500 flex flex-col items-center gap-2 transition-all">
                <Sparkles className="text-purple-500" size={20} />
                <span className="text-xs font-bold">AI Tutor</span>
              </Link>
              <Link href="/student/quizzes" className="p-4 border rounded-xl bg-gray-50 dark:bg-gray-900 hover:border-indigo-500 flex flex-col items-center gap-2 transition-all">
                <Target className="text-emerald-500" size={20} />
                <span className="text-xs font-bold">Tests</span>
              </Link>
              <Link href="/student/assignments" className="p-4 border rounded-xl bg-gray-50 dark:bg-gray-900 hover:border-indigo-500 flex flex-col items-center gap-2 transition-all">
                <FileText className="text-amber-500" size={20} />
                <span className="text-xs font-bold">Assignments</span>
              </Link>
              <Link href="/student/calendar" className="p-4 border rounded-xl bg-gray-50 dark:bg-gray-900 hover:border-indigo-500 flex flex-col items-center gap-2 transition-all">
                <Calendar className="text-blue-500" size={20} />
                <span className="text-xs font-bold">Planner</span>
              </Link>
            </div>
          </div>
        </>
      )}

      {/* Real-Time Live Class Started Popup Notification Modal */}
      {liveClassPopupSession && (
        <LiveClassStartedPopup
          session={liveClassPopupSession}
          onJoin={() => {
            const room = liveClassPopupSession.roomName || liveClassPopupSession.id || 'lms-room-1';
            setLiveClassPopupSession(null);
            window.location.href = `/student/live-classes?room=${room}`;
          }}
          onDismiss={() => setLiveClassPopupSession(null)}
        />
      )}
    </div>
  );
}
