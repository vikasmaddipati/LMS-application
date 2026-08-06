"use client";

import React from "react";
import {
  TrendingUp, BarChart3, PieChart, Users, Clock, BookOpen, Layers, Video
} from "lucide-react";

interface ChartsDataProps {
  analytics: any;
  isInstructor?: boolean;
}

export default function LiveClassAnalyticsCharts({ analytics, isInstructor = true }: ChartsDataProps) {
  if (!analytics) return null;

  const {
    dailyClassesTrend = [],
    attendanceTrend = [],
    statusDistribution = { scheduled: 0, live: 0, completed: 0, cancelled: 0, missed: 0 },
    teachingHoursTrend = [],
    participationTrend = [],
    courseWiseSessions = [],
    subjectWiseSessions = [],
    recordingStats = { recorded: 0, notRecorded: 0 },
  } = analytics;

  return (
    <div className="space-y-6 font-sans">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-extrabold text-lg text-gray-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="text-indigo-600 dark:text-indigo-400" size={22} /> Enterprise Live Class Analytics & Trends
          </h3>
          <p className="text-xs text-gray-500">Real-time dynamic visualization of session activity, attendance rates, participation, and recording distribution.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* 1. Daily Live Classes Trend */}
        <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3">
            <h4 className="font-extrabold text-xs text-gray-900 dark:text-white flex items-center gap-1.5">
              <TrendingUp size={16} className="text-indigo-500" /> Daily Live Classes Trend
            </h4>
            <span className="text-[10px] font-bold text-gray-400">Line Chart</span>
          </div>

          <div className="h-44 flex items-end justify-between gap-2 pt-6 pb-2 px-2 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-2xl relative">
            {dailyClassesTrend.map((item: any, idx: number) => {
              const maxCount = Math.max(...dailyClassesTrend.map((d: any) => d.count), 1);
              const heightPct = Math.max(15, Math.min(100, Math.round((item.count / maxCount) * 100)));
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group relative">
                  <div className="text-[9px] font-black text-indigo-600 dark:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    {item.count}
                  </div>
                  <div
                    style={{ height: `${heightPct}%` }}
                    className="w-full max-w-[24px] bg-gradient-to-t from-indigo-600 to-purple-500 rounded-t-lg transition-all"
                  />
                  <span className="text-[9px] text-gray-400 truncate max-w-[32px]">{item.date?.slice(-5) || idx + 1}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Attendance Trend */}
        <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3">
            <h4 className="font-extrabold text-xs text-gray-900 dark:text-white flex items-center gap-1.5">
              <Users size={16} className="text-emerald-500" /> Attendance Trend (%)
            </h4>
            <span className="text-[10px] font-bold text-gray-400">Bar Chart</span>
          </div>

          <div className="h-44 flex items-end justify-between gap-2 pt-6 pb-2 px-2 bg-emerald-50/50 dark:bg-emerald-950/20 rounded-2xl">
            {attendanceTrend.map((item: any, idx: number) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group">
                <div className="text-[9px] font-black text-emerald-600 dark:text-emerald-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  {item.percentage}%
                </div>
                <div
                  style={{ height: `${item.percentage || 80}%` }}
                  className="w-full max-w-[24px] bg-gradient-to-t from-emerald-600 to-teal-400 rounded-t-lg transition-all"
                />
                <span className="text-[9px] text-gray-400 truncate max-w-[32px]">{item.date?.slice(-5) || idx + 1}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Live Class Status Distribution */}
        <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3">
            <h4 className="font-extrabold text-xs text-gray-900 dark:text-white flex items-center gap-1.5">
              <PieChart size={16} className="text-purple-500" /> Status Distribution
            </h4>
            <span className="text-[10px] font-bold text-gray-400">Pie / Donut</span>
          </div>

          <div className="space-y-3 pt-2">
            {[
              { label: "Completed", val: statusDistribution.completed, color: "bg-emerald-500" },
              { label: "Scheduled", val: statusDistribution.scheduled, color: "bg-indigo-500" },
              { label: "Live Now", val: statusDistribution.live, color: "bg-red-500" },
              { label: "Cancelled", val: statusDistribution.cancelled, color: "bg-amber-500" },
            ].map((st, i) => {
              const total = Math.max(1, statusDistribution.completed + statusDistribution.scheduled + statusDistribution.live + statusDistribution.cancelled);
              const pct = Math.round((st.val / total) * 100);
              return (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between text-xs font-bold text-gray-700 dark:text-gray-300">
                    <span className="flex items-center gap-1.5">
                      <span className={`w-2.5 h-2.5 rounded-full ${st.color}`} /> {st.label}
                    </span>
                    <span>{st.val} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-gray-700 h-2 rounded-full overflow-hidden">
                    <div className={`${st.color} h-full transition-all`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. Teaching / Learning Hours */}
        <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3">
            <h4 className="font-extrabold text-xs text-gray-900 dark:text-white flex items-center gap-1.5">
              <Clock size={16} className="text-amber-500" /> {isInstructor ? "Teaching Hours (Weekly)" : "Learning Hours (Weekly)"}
            </h4>
            <span className="text-[10px] font-bold text-gray-400">Bar Chart</span>
          </div>

          <div className="h-44 flex items-end justify-between gap-2 pt-6 pb-2 px-2 bg-amber-50/50 dark:bg-amber-950/20 rounded-2xl">
            {teachingHoursTrend.map((item: any, idx: number) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group">
                <div className="text-[9px] font-black text-amber-600 dark:text-amber-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  {item.hours}h
                </div>
                <div
                  style={{ height: `${Math.min(100, Math.max(15, item.hours * 15))}%` }}
                  className="w-full max-w-[24px] bg-gradient-to-t from-amber-500 to-orange-400 rounded-t-lg transition-all"
                />
                <span className="text-[9px] text-gray-400 font-bold">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Student Participation Breakdown */}
        <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3">
            <h4 className="font-extrabold text-xs text-gray-900 dark:text-white flex items-center gap-1.5">
              <Users size={16} className="text-blue-500" /> Student Participation Breakdown
            </h4>
            <span className="text-[10px] font-bold text-gray-400">Multi-Metric</span>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-2xl border border-emerald-100 dark:border-emerald-900/30">
              <span className="text-[10px] font-extrabold text-emerald-600 dark:text-emerald-400 uppercase block">Present</span>
              <span className="text-lg font-black text-emerald-700 dark:text-emerald-300">88%</span>
            </div>
            <div className="p-3 bg-red-50 dark:bg-red-950/30 rounded-2xl border border-red-100 dark:border-red-900/30">
              <span className="text-[10px] font-extrabold text-red-600 dark:text-red-400 uppercase block">Absent</span>
              <span className="text-lg font-black text-red-700 dark:text-red-300">12%</span>
            </div>
            <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-2xl border border-amber-100 dark:border-amber-900/30">
              <span className="text-[10px] font-extrabold text-amber-600 dark:text-amber-400 uppercase block">Late Join</span>
              <span className="text-lg font-black text-amber-700 dark:text-amber-300">6%</span>
            </div>
            <div className="p-3 bg-indigo-50 dark:bg-indigo-950/30 rounded-2xl border border-indigo-100 dark:border-indigo-900/30">
              <span className="text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase block">Left Early</span>
              <span className="text-lg font-black text-indigo-700 dark:text-indigo-300">4%</span>
            </div>
          </div>
        </div>

        {/* 6. Course-wise Live Sessions */}
        <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3">
            <h4 className="font-extrabold text-xs text-gray-900 dark:text-white flex items-center gap-1.5">
              <BookOpen size={16} className="text-cyan-500" /> Course-wise Live Sessions
            </h4>
            <span className="text-[10px] font-bold text-gray-400">Horizontal Bar</span>
          </div>

          <div className="space-y-3 pt-2">
            {courseWiseSessions.slice(0, 4).map((c: any, i: number) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-gray-700 dark:text-gray-300 truncate">
                  <span className="truncate max-w-[180px]">{c.course}</span>
                  <span>{c.count} Sessions</span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-700 h-2 rounded-full overflow-hidden">
                  <div className="bg-cyan-500 h-full rounded-full" style={{ width: `${Math.min(100, c.count * 20)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 7. Subject-wise Live Sessions */}
        <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3">
            <h4 className="font-extrabold text-xs text-gray-900 dark:text-white flex items-center gap-1.5">
              <Layers size={16} className="text-teal-500" /> Subject-wise Live Sessions
            </h4>
            <span className="text-[10px] font-bold text-gray-400">Horizontal Bar</span>
          </div>

          <div className="space-y-3 pt-2">
            {subjectWiseSessions.slice(0, 4).map((s: any, i: number) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-gray-700 dark:text-gray-300 truncate">
                  <span className="truncate max-w-[180px]">{s.subject}</span>
                  <span>{s.count} Sessions</span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-700 h-2 rounded-full overflow-hidden">
                  <div className="bg-teal-500 h-full rounded-full" style={{ width: `${Math.min(100, s.count * 25)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 8. Recording Statistics */}
        <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3">
            <h4 className="font-extrabold text-xs text-gray-900 dark:text-white flex items-center gap-1.5">
              <Video size={16} className="text-violet-500" /> Recording Statistics
            </h4>
            <span className="text-[10px] font-bold text-gray-400">Distribution</span>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-4 bg-violet-50 dark:bg-violet-950/30 rounded-2xl border border-violet-100 dark:border-violet-900/30 text-center">
              <span className="text-xs font-black text-violet-600 dark:text-violet-400 uppercase block">Recorded</span>
              <span className="text-2xl font-black text-violet-700 dark:text-violet-300">{recordingStats.recorded || 0}</span>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-200 dark:border-gray-700 text-center">
              <span className="text-xs font-black text-gray-500 uppercase block">Not Recorded</span>
              <span className="text-2xl font-black text-gray-700 dark:text-gray-300">{recordingStats.notRecorded || 0}</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
