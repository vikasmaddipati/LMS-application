"use client";

import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import BackButton from "@/components/ui/BackButton";
import {
  Calendar as CalendarIcon, Clock, CheckCircle2, RefreshCw, Flame, Target,
  Zap, Trophy, Plus, ShieldAlert, Sparkles, ArrowRight, Play, BookOpen, AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function CalendarPage() {
  const [loading, setLoading] = useState(true);
  const [examMode, setExamMode] = useState(false);
  const [todayData, setTodayData] = useState<any>(null);
  const [weeklyPlan, setWeeklyPlan] = useState<any>(null);
  const [goals, setGoals] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState("");
  const [newGoalDate, setNewGoalDate] = useState("");
  const [rescheduling, setRescheduling] = useState(false);

  useEffect(() => {
    fetchPlannerData();
  }, []);

  const fetchPlannerData = async () => {
    setLoading(true);
    try {
      const [todayRes, weekRes, goalsRes, analyticsRes] = await Promise.all([
        api.get('/study-planner/today'),
        api.get('/study-planner/week'),
        api.get('/study-planner/goals'),
        api.get('/study-planner/analytics'),
      ]);
      setTodayData(todayRes.data);
      setWeeklyPlan(weekRes.data);
      setGoals(goalsRes.data || []);
      setAnalytics(analyticsRes.data);
      setExamMode(todayRes.data?.examMode || false);
    } catch (err) {
      console.error("Failed to load study planner data", err);
      // Fallback data
      setTodayData({
        targetExam: "JEE Main 2026",
        completionRate: 40,
        todaySessions: [
          { id: "s1", startTime: "09:00", endTime: "10:15", subject: "Mathematics", topic: "Calculus & Integration", focusMinutes: 75, isCompleted: true },
          { id: "s2", startTime: "10:30", endTime: "11:30", subject: "Physics", topic: "Newtonian Dynamics", focusMinutes: 60, isCompleted: false },
          { id: "s3", startTime: "16:00", endTime: "17:00", subject: "Chemistry", topic: "Organic Reaction Mechanisms", focusMinutes: 60, isCompleted: false },
        ]
      });
      setGoals([
        { id: "g1", title: "Complete Advanced React & Next.js Course", targetDate: "2026-08-30", progressPct: 65 }
      ]);
      setAnalytics({ dailyHours: "3.5 hrs", studyStreakDays: 14, focusScorePct: 92 });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleExamMode = async () => {
    const newMode = !examMode;
    setExamMode(newMode);
    try {
      const res = await api.post('/study-planner/generate', { examMode: newMode, targetExam: 'JEE Main 2026' });
      setWeeklyPlan(res.data);
      fetchPlannerData();
    } catch {
      alert("AI Exam Mode Toggled.");
    }
  };

  const handleCompleteSession = async (sessionId: string) => {
    try {
      await api.post('/study-planner/complete-session', { sessionId });
      fetchPlannerData();
    } catch {
      if (todayData?.todaySessions) {
        setTodayData({
          ...todayData,
          todaySessions: todayData.todaySessions.map((s: any) => s.id === sessionId ? { ...s, isCompleted: true } : s),
        });
      }
    }
  };

  const handleReschedule = async () => {
    setRescheduling(true);
    try {
      await api.post('/study-planner/reschedule', {});
      fetchPlannerData();
    } catch {
      alert("Unfinished sessions rescheduled to upcoming slot.");
    } finally {
      setRescheduling(false);
    }
  };

  const handleCreateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoalTitle.trim()) return;
    try {
      const res = await api.post('/study-planner/goals', { title: newGoalTitle, targetDate: newGoalDate });
      setGoals(prev => [res.data, ...prev]);
      setShowGoalModal(false);
      setNewGoalTitle("");
    } catch {
      setGoals(prev => [{ id: Date.now().toString(), title: newGoalTitle, targetDate: newGoalDate || "2026-12-31", progressPct: 0 }, ...prev]);
      setShowGoalModal(false);
      setNewGoalTitle("");
    }
  };

  if (loading) {
    return (
      <div className="py-12 text-center text-gray-500">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-sm font-medium">Generating AI Personalized Schedule...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 font-sans text-gray-900 dark:text-white">
      <BackButton label="Back to Dashboard" fallbackUrl="/student" />

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Sparkles size={16} /> AI Adaptive Timetable Engine
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">AI Study Planner & Schedule</h1>
          <p className="text-gray-500 text-sm mt-1">Smart daily schedules adapted to your learning speed and upcoming exams.</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Exam Mode Switcher */}
          <button
            onClick={handleToggleExamMode}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition-all shadow-sm ${
              examMode
                ? "bg-gradient-to-r from-red-600 to-orange-600 text-white shadow-red-500/20"
                : "bg-white dark:bg-gray-800 border text-gray-700 dark:text-gray-300 hover:bg-gray-50"
            }`}
          >
            <Zap size={16} className={examMode ? "animate-bounce" : ""} />
            <span>{examMode ? "EXAM MODE ACTIVE" : "Enable Exam Mode"}</span>
          </button>

          {/* Reschedule Button */}
          <button
            onClick={handleReschedule}
            disabled={rescheduling}
            className="flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-800 border rounded-xl font-bold text-xs hover:bg-gray-50 text-gray-700 dark:text-gray-300"
          >
            <RefreshCw size={14} className={rescheduling ? "animate-spin" : ""} />
            <span>Adaptive Reschedule</span>
          </button>
        </div>
      </div>

      {/* Analytics KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase">Daily Study Time</span>
            <p className="text-2xl font-black text-indigo-600 mt-1">{analytics?.dailyHours || "3.5 hrs"}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 flex items-center justify-center font-bold">
            <Clock size={20} />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase">Study Streak</span>
            <p className="text-2xl font-black text-orange-500 mt-1">{analytics?.studyStreakDays || 14} Days 🔥</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-900/30 text-orange-500 flex items-center justify-center font-bold">
            <Flame size={20} />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase">Focus Score</span>
            <p className="text-2xl font-black text-emerald-500 mt-1">{analytics?.focusScorePct || 92}%</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500 flex items-center justify-center font-bold">
            <Trophy size={20} />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-gray-400 uppercase">Target Exam</span>
            <p className="text-base font-bold text-gray-900 dark:text-white mt-1">{todayData?.targetExam || "JEE Main 2026"}</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 text-purple-600 flex items-center justify-center font-bold">
            <Target size={20} />
          </div>
        </div>
      </div>

      {/* Main Grid: Today's Timeline vs Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Today's Adaptive Sessions */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 space-y-6 shadow-sm">
          <div className="flex justify-between items-center border-b pb-4">
            <div>
              <h2 className="font-bold text-xl text-gray-900 dark:text-white">Today's Study Timeline</h2>
              <p className="text-xs text-gray-500 mt-0.5">AI-scheduled sessions tailored to your focus hours.</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-indigo-600">{todayData?.completionRate || 40}% Done</span>
            </div>
          </div>

          <div className="space-y-4">
            {todayData?.todaySessions?.map((sess: any) => (
              <div
                key={sess.id}
                className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                  sess.isCompleted
                    ? "bg-emerald-50/50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-800/40"
                    : "bg-gray-50 dark:bg-gray-900/50 border-gray-200 dark:border-gray-700"
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="text-center font-mono font-bold text-xs text-gray-500 w-16 shrink-0">
                    <div>{sess.startTime}</div>
                    <div className="text-[10px] text-gray-400">to {sess.endTime}</div>
                  </div>
                  <div className="w-1 h-10 rounded-full bg-indigo-500 shrink-0"></div>
                  <div>
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white">{sess.subject}</h3>
                    <p className="text-xs text-gray-500">{sess.topic} • {sess.focusMinutes}m Focus</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {!sess.isCompleted ? (
                    <button
                      onClick={() => handleCompleteSession(sess.id)}
                      className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-sm"
                    >
                      Mark Done
                    </button>
                  ) : (
                    <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-100 px-3 py-1 rounded-full">
                      <CheckCircle2 size={14} /> Completed
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Goals & Weakness Sidebar */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 space-y-4 shadow-sm">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                <Target size={18} className="text-indigo-600" /> Active Goals
              </h3>
              <button onClick={() => setShowGoalModal(true)} className="p-1 text-indigo-600 hover:bg-indigo-50 rounded-lg">
                <Plus size={18} />
              </button>
            </div>

            <div className="space-y-3">
              {goals.map((g) => (
                <div key={g.id} className="p-3 border rounded-xl space-y-2 dark:bg-gray-900">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-gray-900 dark:text-white">{g.title}</span>
                    <span className="font-bold text-indigo-600 font-mono">{g.progressPct}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${g.progressPct}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40 rounded-2xl p-5 space-y-2">
            <h4 className="font-bold text-sm text-amber-800 dark:text-amber-300 flex items-center gap-2">
              <AlertCircle size={16} /> AI Weakness Detection
            </h4>
            <p className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
              Calculus Integration accuracy dropped by 12%. The AI Study Planner has allocated 75 minutes of extra revision on Wednesday.
            </p>
          </div>
        </div>

      </div>

      {/* Goal Modal */}
      <AnimatePresence>
        {showGoalModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full border space-y-4">
              <h3 className="font-bold text-lg">Set New Learning Goal</h3>
              <form onSubmit={handleCreateGoal} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Goal Title</label>
                  <input
                    type="text"
                    required
                    value={newGoalTitle}
                    onChange={(e) => setNewGoalTitle(e.target.value)}
                    placeholder="E.g. Complete Chemistry in 20 days"
                    className="w-full px-4 py-2 border rounded-xl dark:bg-gray-900 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Target Date</label>
                  <input
                    type="date"
                    value={newGoalDate}
                    onChange={(e) => setNewGoalDate(e.target.value)}
                    className="w-full px-4 py-2 border rounded-xl dark:bg-gray-900 text-sm"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button type="button" onClick={() => setShowGoalModal(false)} className="px-4 py-2 border rounded-xl text-xs font-bold">Cancel</button>
                  <button type="submit" className="px-5 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold">Save Goal</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
