"use client";

import React, { useState, useEffect } from "react";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  Search,
  Filter,
  PlayCircle,
  ShieldCheck,
  Award,
  BookOpen,
} from "lucide-react";
import { examApi } from "@/lib/exam-api";
import api from "@/lib/api";
import { useRouter } from "next/navigation";
import BackButton from "@/components/ui/BackButton";

export default function StudentExaminationsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("all");
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    setLoading(true);
    try {
      const res = await api.get("/exams");
      const list = res.data?.data || res.data || [];
      setExams(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Failed to load exams", err);
      try {
        const fallbackRes = await examApi.list();
        setExams(fallbackRes.data?.data || fallbackRes.data || []);
      } catch (_) {
        setExams([]);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStartExam = async (examId: string) => {
    try {
      const res = await examApi.startAttempt(examId);
      const attempt = res.data?.data || res.data;
      if (attempt?.id) {
        router.push(`/student/exam/${attempt.id}/play`);
      } else {
        router.push(`/student/exam/${examId}/play`);
      }
    } catch (err) {
      console.warn("Attempt redirect fallback to direct exam id", err);
      router.push(`/student/exam/${examId}/play`);
    }
  };

  const filteredExams = exams.filter((e) => {
    if (search && !e.title?.toLowerCase().includes(search.toLowerCase())) {
      return false;
    }
    if (selectedCategory !== "ALL" && e.category !== selectedCategory) {
      return false;
    }
    if (activeTab === "active") {
      return e.status === "PUBLISHED" || e.status === "DRAFT" || !e.status;
    }
    if (activeTab === "upcoming") {
      return e.status === "SCHEDULED";
    }
    if (activeTab === "completed") {
      return e.status === "COMPLETED" || e.status === "GRADED";
    }
    return true;
  });

  const categories = Array.from(
    new Set(exams.map((e) => e.category).filter(Boolean))
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 font-sans text-gray-900 dark:text-white">
      <BackButton label="Back to Dashboard" fallbackUrl="/student" />

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Examinations & Assessments
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Access your scheduled tests, mock entrance exams, and comprehensive assessments.
          </p>
        </div>

        <div className="flex gap-3 w-full md:w-auto items-center">
          <div className="relative flex-1 md:w-64">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={16}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search assessments..."
              className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowFilterDropdown(!showFilterDropdown)}
              className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm"
            >
              <Filter size={16} /> Filter
            </button>

            {showFilterDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 py-2 z-20 text-xs">
                <div className="px-3 py-1 font-bold text-gray-400 uppercase text-[10px]">
                  Category
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("ALL");
                    setShowFilterDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 ${
                    selectedCategory === "ALL" ? "font-bold text-indigo-600" : ""
                  }`}
                >
                  All Categories
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setShowFilterDropdown(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 ${
                      selectedCategory === cat ? "font-bold text-indigo-600" : ""
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400 rounded-2xl flex items-center justify-center shrink-0">
            <BookOpen size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Available Exams
            </p>
            <p className="text-2xl font-black">{exams.length} Total</p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400 rounded-2xl flex items-center justify-center shrink-0">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Average Duration
            </p>
            <p className="text-2xl font-black">
              {exams.length > 0
                ? Math.round(
                    exams.reduce(
                      (acc, e) => acc + (e.durationMinutes || 60),
                      0
                    ) / exams.length
                  )
                : 60}{" "}
              Mins
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 rounded-2xl flex items-center justify-center shrink-0">
            <ShieldCheck size={24} />
          </div>
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Proctored Engine
            </p>
            <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              Active
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700 flex gap-6">
        {[
          { key: "all", label: "All Examinations" },
          { key: "active", label: "Active & Available" },
          { key: "upcoming", label: "Scheduled / Upcoming" },
          { key: "completed", label: "Completed / Graded" },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActiveTab(t.key)}
            className={`py-3 text-xs font-bold border-b-2 transition-colors ${
              activeTab === t.key
                ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                : "border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Exams Grid */}
      {loading ? (
        <div className="py-16 text-center text-gray-500">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs font-bold">Loading examination papers...</p>
        </div>
      ) : filteredExams.length === 0 ? (
        <div className="py-16 text-center bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700">
          <AlertTriangle size={36} className="text-gray-400 mx-auto mb-2 opacity-60" />
          <h3 className="text-sm font-bold">No Examinations Found</h3>
          <p className="text-xs text-gray-500 mt-1">
            There are no exams matching your search or active filter.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredExams.map((exam) => (
            <div
              key={exam.id}
              className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start gap-2">
                  <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 text-[10px] font-black uppercase rounded-lg">
                    {exam.category || "Assessment"}
                  </span>
                  {exam.isProctored && (
                    <span className="flex items-center gap-1 text-[10px] font-extrabold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full">
                      <ShieldCheck size={12} /> Proctored
                    </span>
                  )}
                </div>

                <h3 className="font-bold text-base leading-snug line-clamp-2">
                  {exam.title}
                </h3>

                <p className="text-xs text-gray-500 line-clamp-2">
                  {exam.instructions ||
                    "Standard evaluation examination with timed sectional scoring and negative marking."}
                </p>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t dark:border-gray-700 text-center">
                  <div className="p-2 bg-gray-50 dark:bg-gray-900 rounded-xl">
                    <span className="text-[10px] font-bold text-gray-400 block uppercase">
                      Duration
                    </span>
                    <span className="font-extrabold text-xs">
                      {exam.durationMinutes}m
                    </span>
                  </div>
                  <div className="p-2 bg-gray-50 dark:bg-gray-900 rounded-xl">
                    <span className="text-[10px] font-bold text-gray-400 block uppercase">
                      Questions
                    </span>
                    <span className="font-extrabold text-xs">
                      {exam.questionsCount || 30}
                    </span>
                  </div>
                  <div className="p-2 bg-gray-50 dark:bg-gray-900 rounded-xl">
                    <span className="text-[10px] font-bold text-gray-400 block uppercase">
                      Total Marks
                    </span>
                    <span className="font-extrabold text-xs">
                      {exam.totalMarks}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-5 mt-4 border-t dark:border-gray-700">
                <button
                  type="button"
                  onClick={() => handleStartExam(exam.id)}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition-colors"
                >
                  <PlayCircle size={16} /> Start Examination
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
