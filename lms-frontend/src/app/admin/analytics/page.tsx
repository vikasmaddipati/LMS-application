"use client";

import React, { useState, useEffect } from "react";
import {
  BarChart3, Users, TrendingUp, TrendingDown, BookOpen,
  Award, ArrowRight, Calendar, Filter, Clock
} from "lucide-react";
import BackButton from "@/components/ui/BackButton";
import Link from "next/link";
import api from "@/lib/api";

export default function AdminAnalyticsDashboardPage() {
  const [loading, setLoading] = useState(false);
  const [timeRange, setTimeRange] = useState("30d");

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16 font-sans">
      <BackButton label="Back to Admin Console" fallbackUrl="/admin" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <BarChart3 className="text-indigo-600" size={32} /> Institutional Analytics & Insights
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Real-time telemetry on student learning behavior, course progression, drop-off funnels, and faculty performance.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-200 focus:outline-none"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last Quarter (90 Days)</option>
            <option value="1y">Academic Year</option>
          </select>

          <Link
            href="/admin/analytics/cohorts"
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-1.5"
          >
            <span>Cohort Funnels</span> <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-gray-500">Active Learners</span>
            <span className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 rounded-xl">
              <Users size={18} />
            </span>
          </div>
          <p className="text-2xl font-black text-gray-900 dark:text-white">2,840</p>
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 font-bold mt-2">
            <TrendingUp size={14} /> +12.4% vs last period
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-gray-500">Course Completion Rate</span>
            <span className="p-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 rounded-xl">
              <BookOpen size={18} />
            </span>
          </div>
          <p className="text-2xl font-black text-gray-900 dark:text-white">78.6%</p>
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 font-bold mt-2">
            <TrendingUp size={14} /> +4.1% completion velocity
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-gray-500">Avg Study Time / Day</span>
            <span className="p-2 bg-purple-50 dark:bg-purple-950/40 text-purple-600 rounded-xl">
              <Clock size={18} />
            </span>
          </div>
          <p className="text-2xl font-black text-gray-900 dark:text-white">1.8 hrs</p>
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 font-bold mt-2">
            <TrendingUp size={14} /> +18m session length
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-gray-500">Certificates Issued</span>
            <span className="p-2 bg-amber-50 dark:bg-amber-950/40 text-amber-600 rounded-xl">
              <Award size={18} />
            </span>
          </div>
          <p className="text-2xl font-black text-gray-900 dark:text-white">512</p>
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-600 font-bold mt-2">
            <TrendingUp size={14} /> Verified on blockchain
          </div>
        </div>
      </div>

      {/* Cohort Progression & Performance Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Retention breakdown */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-base text-gray-900 dark:text-white">Student Retention by Module Stage</h3>
              <p className="text-xs text-gray-500">Average student progression through course syllabus</p>
            </div>
            <Link href="/admin/analytics/cohorts" className="text-xs font-bold text-indigo-600 hover:underline">
              Deep View
            </Link>
          </div>

          <div className="space-y-4">
            {[
              { stage: "Stage 1: Orientation & Fundamentals", pct: 98, color: "bg-indigo-600" },
              { stage: "Stage 2: Core Practical Labs", pct: 84, color: "bg-blue-600" },
              { stage: "Stage 3: Advanced Projects", pct: 72, color: "bg-purple-600" },
              { stage: "Stage 4: Mock Examinations", pct: 64, color: "bg-amber-500" },
              { stage: "Stage 5: Final Graduation & Capstone", pct: 58, color: "bg-emerald-600" },
            ].map((s, idx) => (
              <div key={idx} className="space-y-1.5 text-xs">
                <div className="flex justify-between font-bold">
                  <span className="text-gray-700 dark:text-gray-300">{s.stage}</span>
                  <span className="text-gray-900 dark:text-white">{s.pct}%</span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-800 h-2.5 rounded-full overflow-hidden">
                  <div className={`h-full ${s.color} rounded-full transition-all duration-500`} style={{ width: `${s.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top performing programs */}
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-base text-gray-900 dark:text-white">Top Performing Courses</h3>
              <p className="text-xs text-gray-500">Ranked by completion rate and student satisfaction</p>
            </div>
            <Link href="/admin/courses" className="text-xs font-bold text-indigo-600 hover:underline">
              All Courses
            </Link>
          </div>

          <div className="space-y-3">
            {[
              { name: "Full Stack Web Engineering", enrolled: "640 students", rating: "4.9", completion: "92%" },
              { name: "Data Science & Applied Machine Learning", enrolled: "510 students", rating: "4.8", completion: "86%" },
              { name: "Cloud Architecture & DevOps Masterclass", enrolled: "430 students", rating: "4.9", completion: "88%" },
              { name: "Enterprise Cyber Security Operations", enrolled: "380 students", rating: "4.7", completion: "79%" },
            ].map((c, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-xs text-gray-900 dark:text-white">{c.name}</h4>
                  <p className="text-[11px] text-gray-500 mt-0.5">{c.enrolled} • ★ {c.rating}</p>
                </div>
                <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-bold text-xs rounded-full">
                  {c.completion}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
