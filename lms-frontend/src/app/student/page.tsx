"use client";

import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  Sparkles, Play, Video, Clock, FileText, Target, Calendar, Award, Flame,
  Star, Bell, Search, AlertCircle, ArrowRight, CheckCircle2, RefreshCw, Zap, BookOpen, ShieldAlert, Tag, Gift, Settings2, Filter, X
} from "lucide-react";
import { motion } from "framer-motion";
import { DashboardWidgetEngine } from "@/components/student/dashboard/DashboardWidgetEngine";

export default function DynamicStudentDashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [testSearch, setTestSearch] = useState("");
  const [testDifficultyFilter, setTestDifficultyFilter] = useState("ALL");
  const [mounted, setMounted] = useState(false);
  const [liveAlert, setLiveAlert] = useState<any>(null);
  const [isEditMode, setIsEditMode] = useState(false);

  useEffect(() => {
    setMounted(true);
    fetchDashboard();

    if (user?.id) {
      let socketInstance: any = null;
      try {
        const socketModule = 'socket.io-client';
        import(/* webpackIgnore: true */ socketModule)
          .then((mod: any) => {
            const io = mod?.io || mod?.default || mod;
            if (typeof io === 'function') {
              socketInstance = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000/live-broadcast', { transports: ['websocket', 'polling'] });
              socketInstance.emit('join-user-room', { userId: user.id });
              socketInstance.on('live-class-started', (data: any) => {
                setLiveAlert(data);
                fetchDashboard();
              });
              socketInstance.on('notification-received', (data: any) => {
                if (data?.type === 'LIVE_CLASS') {
                  setLiveAlert(data);
                }
              });
            }
          })
          .catch(() => {});
      } catch (_) {}

      return () => {
        if (socketInstance && typeof socketInstance.disconnect === 'function') {
          socketInstance.disconnect();
        }
      };
    }
  }, [user?.id]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setShowSearchDropdown(false);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await api.get('/search', { params: { q: searchQuery } });
        setSearchResults(res.data?.results || []);
        setShowSearchDropdown(true);
      } catch (err) {
        console.error("Search error", err);
      } finally {
        setIsSearching(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const getGreeting = () => {
    if (!mounted) return "Welcome back, Student! 👋";
    const hour = new Date().getHours();
    const timeOfDay = hour < 12 ? "Good Morning" : hour < 18 ? "Good Afternoon" : "Good Evening";
    const name = user?.firstName || (user?.name ? user.name.split(" ")[0] : "Student");
    return `${timeOfDay}, ${name}! 👋`;
  };

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const [dashRes, liveRes, notifRes] = await Promise.allSettled([
        api.get('/dashboard'),
        api.get('/live-class/my'),
        api.get('/notifications/unread-count'),
      ]);

      const baseData = dashRes.status === 'fulfilled' ? dashRes.value.data : {};
      const liveClassesData = liveRes.status === 'fulfilled' && Array.isArray(liveRes.value.data)
        ? liveRes.value.data
        : (liveRes.status === 'fulfilled' && Array.isArray(liveRes.value.data?.data) ? liveRes.value.data.data : []);
      const unreadNotifsData = notifRes.status === 'fulfilled' ? notifRes.value.data?.unreadCount || 0 : 0;

      if (liveClassesData.length > 0) {
        const activeClass = liveClassesData.find((c: any) => c.isLive || c.status === 'LIVE' || c.status === 'LIVE NOW') || liveClassesData[0];
        if (activeClass) {
          setLiveAlert({
            title: activeClass.title || 'Live Interactive Session',
            teacher: activeClass.teacher || 'Instructor',
            roomName: activeClass.roomName || 'room-basics',
            liveClassId: activeClass.id || activeClass.roomName,
          });
        }
      } else {
        setLiveAlert(null);
      }

      const formattedLiveClasses = liveClassesData.map((lc: any) => ({
        id: lc.id || lc.roomName,
        courseTitle: lc.course || lc.title || 'Enrolled Course',
        instructorName: lc.teacher || 'Instructor',
        startTime: lc.isLive ? 'LIVE NOW' : 'Scheduled',
        startsInMinutes: lc.isLive ? 0 : 15,
        roomName: lc.roomName || 'room-basics',
        joinUrl: `/student/live-room/${lc.roomName || 'room-basics'}`,
        isLiveNow: lc.isLive || lc.status === 'LIVE' || lc.status === 'LIVE NOW',
      }));

      const hasPurchased = baseData?.hasPurchasedCourses ?? (baseData?.enrolledCourses?.length > 0 || baseData?.continueLearning !== null);

      setDashboardData({
        ...baseData,
        hasPurchasedCourses: hasPurchased,
        onboardingStatus: baseData?.onboardingStatus || null,
        welcomeHeader: {
          greeting: getGreeting(),
          studentName: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : (baseData?.welcomeHeader?.studentName || "Student"),
          email: user?.email || baseData?.welcomeHeader?.email || "student@lms.com",
          profileImage: user?.avatarUrl || baseData?.welcomeHeader?.profileImage || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
          streakDays: baseData?.welcomeHeader?.streakDays ?? 0,
          currentLevel: baseData?.welcomeHeader?.currentLevel ?? 1,
          xp: baseData?.welcomeHeader?.xp ?? 0,
          rankTitle: baseData?.welcomeHeader?.rankTitle || "Scholar",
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
      setDashboardData({
        hasPurchasedCourses: false,
        welcomeHeader: {
          greeting: getGreeting(),
          studentName: user ? `${user.firstName || ''} ${user.lastName || ''}`.trim() : "Student",
          email: user?.email || "student@lms.com",
          profileImage: user?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
          streakDays: 0,
          currentLevel: 1,
          xp: 0,
          rankTitle: "Scholar",
          unreadNotifications: 0,
          currentDate: mounted ? new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) : 'Today',
        },
        upcomingLiveClasses: [],
        continueLearning: null,
        pendingAssignments: [],
        todaysTests: [],
        announcements: [],
        learningProgress: { overallProgressPct: 0, attendancePct: 100 },
        aiRecommendations: [],
        recentActivity: [],
        quickActions: [
          { label: "Resume Learning", icon: "Play", link: "/student/my-learning" },
          { label: "Join Live Class", icon: "Video", link: "/student/live-classes" },
          { label: "AI Tutor", icon: "Sparkles", link: "/student/ai-assistant" },
          { label: "Take Test", icon: "Target", link: "/student/quizzes" },
          { label: "Assignments", icon: "FileText", link: "/student/assignments" },
          { label: "Study Planner", icon: "Calendar", link: "/student/calendar" },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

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
      
      {/* REAL-TIME PUSH NOTIFICATION ALERT BANNER */}
      {liveAlert && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 text-white rounded-2xl p-5 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4 border border-white/20 animate-pulse"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/20 rounded-xl">
              <Video className="w-6 h-6 text-white animate-bounce" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-white text-red-700 text-[10px] font-black uppercase tracking-wider rounded-full">LIVE NOW</span>
                <span className="text-xs font-semibold opacity-90">{liveAlert.teacher || 'Instructor'}</span>
              </div>
              <h3 className="text-sm font-bold text-white">{liveAlert.title || 'Live Class Session'}</h3>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={`/student/live-room/${liveAlert.roomName || liveAlert.liveClassId}`}
              className="px-5 py-2.5 bg-white text-red-700 hover:bg-amber-100 font-extrabold text-xs rounded-xl shadow-lg transition-all"
            >
              🚀 Join Live Class Now
            </Link>
            <button
              onClick={() => setLiveAlert(null)}
              className="text-white/80 hover:text-white text-xs px-2"
            >
              Dismiss
            </button>
          </div>
        </motion.div>
      )}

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
              onKeyDown={(e) => {
                if (e.key === "Enter" && searchQuery.trim()) {
                  if (searchResults.length > 0) {
                    router.push(searchResults[0].url);
                  } else {
                    router.push(`/student/marketplace?q=${encodeURIComponent(searchQuery)}`);
                  }
                  setShowSearchDropdown(false);
                }
              }}
              onFocus={() => {
                if (searchResults.length > 0) setShowSearchDropdown(true);
              }}
              placeholder="Search courses, lessons, tests, or ask AI Tutor..."
              className="w-full pl-10 pr-10 py-2.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-xs text-white placeholder-indigo-200 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSearchResults([]);
                  setShowSearchDropdown(false);
                }}
                className="absolute right-3 top-5 text-gray-300 hover:text-white"
              >
                <X size={16} />
              </button>
            )}

            {/* Live Search Results Dropdown */}
            {showSearchDropdown && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden z-50 text-gray-900 dark:text-white max-h-80 overflow-y-auto">
                <div className="p-3 border-b dark:border-gray-700 flex justify-between items-center text-xs text-gray-500">
                  <span className="font-bold">Search Results ({searchResults.length})</span>
                  {isSearching && <span className="animate-pulse">Searching...</span>}
                </div>
                {searchResults.length === 0 ? (
                  <div className="p-4 text-center text-xs text-gray-500">
                    No matching courses, lessons, or tests found.
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100 dark:divide-gray-700">
                    {searchResults.map((item: any) => (
                      <Link
                        key={item.id}
                        href={item.url || "/student/marketplace"}
                        onClick={() => setShowSearchDropdown(false)}
                        className="p-3.5 flex items-center justify-between hover:bg-indigo-50 dark:hover:bg-gray-700/50 transition-colors block"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                              {item.type || item.badge || "ITEM"}
                            </span>
                            <h4 className="font-bold text-xs">{item.title}</h4>
                          </div>
                          {item.subtitle && (
                            <p className="text-[11px] text-gray-500 mt-0.5 line-clamp-1">
                              {item.subtitle}
                            </p>
                          )}
                        </div>
                        <ArrowRight size={14} className="text-gray-400 shrink-0 ml-2" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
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

      {!isDiscoveryMode && (
        <div className="flex justify-end">
          <button 
            onClick={() => setIsEditMode(!isEditMode)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold shadow-sm transition-all ${
              isEditMode 
                ? "bg-indigo-600 text-white" 
                : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700"
            }`}
          >
            <Settings2 size={16} />
            {isEditMode ? "Done Editing" : "Customize Dashboard"}
          </button>
        </div>
      )}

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
        <DashboardWidgetEngine
          isEditMode={isEditMode}
          initialLayout={dashboardData?.widgetLayout}
          widgets={{
            "journey-stepper": (
              <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-3xl p-6 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-gray-100 dark:border-gray-700 pb-4">
                  <div className="flex items-center gap-3 text-indigo-600 dark:text-indigo-400">
                    <div className="p-2 bg-indigo-50 dark:bg-indigo-950/50 rounded-xl">
                      <Sparkles size={20} />
                    </div>
                    <div>
                      <h2 className="font-extrabold text-base text-gray-900 dark:text-white">Onboarding & Profile Completion</h2>
                      <p className="text-xs text-gray-500 mt-0.5">Track your verified profile, course progress, and academic setup.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
                      {dashboardData?.onboardingStatus?.completedCount ?? 4} of {dashboardData?.onboardingStatus?.totalCount ?? 7} Tasks Completed
                    </span>
                    <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 px-3 py-1 rounded-full border border-indigo-200 dark:border-indigo-800">
                      {dashboardData?.onboardingStatus?.percentage ?? 57}%
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="w-full h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden p-0.5 border border-gray-200 dark:border-gray-600">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-500 rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(5, dashboardData?.onboardingStatus?.percentage ?? 57)}%` }}
                    />
                  </div>
                </div>

                {/* Task Items */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 pt-1">
                  {(dashboardData?.onboardingStatus?.tasks || [
                    { id: 'account_onboarding', title: 'Platform Introduction & Onboarding', description: 'Complete student walkthrough slides and configure learning preferences.', status: 'COMPLETED', link: '/onboarding', actionLabel: 'Review' },
                    { id: 'profile_setup', title: 'Personal Information & Bio', description: 'Set up your legal name, grade level, institution, and learning goals.', status: 'COMPLETED', link: '/profile-completion', actionLabel: 'Edit Profile' },
                    { id: 'profile_photo', title: 'Profile Picture / Avatar', description: 'Upload a clear profile photo for verification and classroom attendance.', status: 'IN_PROGRESS', link: '/profile-completion', actionLabel: 'Upload Photo' },
                    { id: 'course_enrollment', title: 'Course Enrollment', description: 'Enroll in your required syllabus or elective training courses.', status: 'COMPLETED', link: '/student/marketplace', actionLabel: 'Browse Catalogue' },
                    { id: 'first_lesson', title: 'First Lesson Completion', description: 'Watch video modules and interact with course materials.', status: 'COMPLETED', link: '/student/my-learning', actionLabel: 'Resume Lesson' },
                    { id: 'first_assignment', title: 'Assignment Submission', description: 'Submit your homework and review instructor feedback and grades.', status: 'IN_PROGRESS', link: '/student/assignments', actionLabel: 'View Assignments' },
                    { id: 'assessment', title: 'Online Examination / Quiz', description: 'Attempt your mock tests and proctored examinations.', status: 'COMPLETED', link: '/student/exams', actionLabel: 'View Results' }
                  ]).map((t: any) => {
                    const isDone = t.status === 'COMPLETED';
                    const isInProg = t.status === 'IN_PROGRESS';
                    return (
                      <div
                        key={t.id}
                        className={`p-4 rounded-2xl border text-xs transition-all flex flex-col justify-between gap-3 ${
                          isDone
                            ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60"
                            : isInProg
                            ? "bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800/60"
                            : "bg-gray-50/50 dark:bg-gray-900/40 border-gray-200 dark:border-gray-800"
                        }`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider flex items-center gap-1 ${
                                isDone
                                  ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-200"
                                  : isInProg
                                  ? "bg-amber-100 text-amber-800 dark:bg-amber-900/60 dark:text-amber-200"
                                  : "bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                              }`}
                            >
                              {isDone ? (
                                <>
                                  <CheckCircle2 size={12} className="text-emerald-600" /> Completed
                                </>
                              ) : isInProg ? (
                                <>
                                  <Clock size={12} className="text-amber-600" /> In Progress
                                </>
                              ) : (
                                <>
                                  <AlertCircle size={12} className="text-gray-400" /> Not Started
                                </>
                              )}
                            </span>
                          </div>
                          <h4 className="font-bold text-gray-900 dark:text-white text-xs leading-snug">{t.title}</h4>
                          <p className="text-[11px] text-gray-500 leading-relaxed line-clamp-2">{t.description}</p>
                        </div>

                        <Link
                          href={t.link || "/student"}
                          className={`w-full py-2 px-3 rounded-xl font-bold text-center text-[11px] transition-all flex items-center justify-center gap-1.5 shadow-sm ${
                            isDone
                              ? "bg-white dark:bg-gray-800 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/50"
                              : isInProg
                              ? "bg-amber-500 hover:bg-amber-600 text-white"
                              : "bg-indigo-600 hover:bg-indigo-700 text-white"
                          }`}
                        >
                          {t.actionLabel || "Open Task"} <ArrowRight size={12} />
                        </Link>
                      </div>
                    );
                  })}
                </div>
              </div>
            ),
            "continue-learning-row": (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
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

                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex justify-between items-center border-b pb-3">
                    <div className="flex items-center gap-2">
                      <Video className="text-red-500" size={18} />
                      <h2 className="font-bold text-lg">Upcoming Live Class</h2>
                    </div>
                    <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span>
                  </div>

                  {liveClasses.map((lc: any) => (
                    <div
                      key={lc.id}
                      className={`p-4 rounded-xl border space-y-3 transition-all ${
                        lc.startsInMinutes <= 10
                          ? "bg-red-50 dark:bg-red-950/20 border-red-300 dark:border-red-800/50 ring-2 ring-red-500/30"
                          : "bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-700"
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <h3 className="font-bold text-sm leading-snug">{lc.courseTitle}</h3>
                        {lc.startsInMinutes <= 10 && <span className="px-2 py-0.5 bg-red-500 text-white text-[10px] font-extrabold rounded">STARTS IN {lc.startsInMinutes}M</span>}
                      </div>
                      <p className="text-xs text-gray-500">Instructor: {lc.instructorName} • {lc.startTime}</p>
                      
                      <a href={lc.joinUrl} target="_blank" rel="noreferrer" className="w-full py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg shadow-sm flex items-center justify-center gap-2">
                        <Video size={14} /> Join Live Class Now
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            ),
            "assignments-tests-row": (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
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

                <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm space-y-4">
                  <div className="flex justify-between items-center border-b pb-3">
                    <div className="flex items-center gap-2">
                      <Target className="text-purple-500" size={18} />
                      <h2 className="font-bold text-lg">Today's Tests</h2>
                    </div>
                    <Link href="/student/examinations" className="text-xs font-bold text-indigo-600 hover:underline">View All</Link>
                  </div>

                  {/* Search & Filter for Today's Tests */}
                  <div className="flex flex-col sm:flex-row gap-2">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-2.5 text-gray-400" size={14} />
                      <input
                        type="text"
                        value={testSearch}
                        onChange={(e) => setTestSearch(e.target.value)}
                        placeholder="Search tests..."
                        className="w-full pl-8 pr-3 py-1.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-purple-500"
                      />
                    </div>
                    <select
                      value={testDifficultyFilter}
                      onChange={(e) => setTestDifficultyFilter(e.target.value)}
                      className="px-2 py-1.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-semibold text-gray-700 dark:text-gray-300 focus:outline-none"
                    >
                      <option value="ALL">All Levels</option>
                      <option value="EASY">Easy</option>
                      <option value="MEDIUM">Medium</option>
                      <option value="HARD">Hard</option>
                    </select>
                  </div>

                  {tests
                    .filter((t: any) => {
                      const matchesSearch = !testSearch || (t.testName || "").toLowerCase().includes(testSearch.toLowerCase());
                      const matchesDiff = testDifficultyFilter === "ALL" || (t.difficulty || "").toUpperCase() === testDifficultyFilter;
                      return matchesSearch && matchesDiff;
                    })
                    .map((t: any) => (
                      <div key={t.id} className="p-4 border rounded-xl dark:bg-gray-900 space-y-2">
                        <div className="flex justify-between items-start">
                          <h3 className="font-bold text-sm text-gray-900 dark:text-white">{t.testName}</h3>
                          <span className="px-2 py-0.5 bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 text-[10px] font-extrabold rounded">{t.difficulty}</span>
                        </div>
                        <p className="text-xs text-gray-500">{t.durationMinutes} mins • {t.questionsCount} Questions • {t.totalMarks} Marks</p>
                        <Link href={`/student/exam/${t.id}/play`} className="inline-block mt-2 px-3 py-1.5 bg-purple-600 text-white text-xs font-bold rounded-lg shadow-sm hover:bg-purple-700 transition-colors">
                          Start Test Now
                        </Link>
                      </div>
                    ))}
                  {tests.filter((t: any) => {
                    const matchesSearch = !testSearch || (t.testName || "").toLowerCase().includes(testSearch.toLowerCase());
                    const matchesDiff = testDifficultyFilter === "ALL" || (t.difficulty || "").toUpperCase() === testDifficultyFilter;
                    return matchesSearch && matchesDiff;
                  }).length === 0 && (
                    <div className="p-6 text-center text-xs text-gray-400">
                      No tests match your search or filter.
                    </div>
                  )}
                </div>
              </div>
            ),
            "progress-recommendations-row": (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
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
            ),
            "quick-actions": (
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
            )
          }}
        />
      )}
    </div>
  );
}
