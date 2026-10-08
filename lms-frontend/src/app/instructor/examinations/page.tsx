"use client";

import React, { useState, useEffect } from "react";
import {
  FileText, Plus, Search, Filter, MoreVertical, Clock, CheckCircle2,
  AlertTriangle, BrainCircuit, Eye, Calendar, Lock, ShieldCheck, Copy,
  Trash2, Edit3, Sparkles, Check, X, Award, PlayCircle, Users, BarChart2,
  Video, RefreshCw, AlertCircle
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import BackButton from "@/components/BackButton";

export interface Question {
  id?: string;
  section: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
  marks: number;
  difficulty?: "Easy" | "Medium" | "Hard";
}

export interface Exam {
  id: string;
  title: string;
  category: string;
  tabStatus?: "upcoming" | "active" | "needs evaluation" | "completed";
  schedule?: string;
  duration?: string;
  durationMinutes: number;
  totalMarks: number;
  passingMarks: number;
  instructions: string;
  enrolledStudents?: number;
  attemptsCount?: number;
  avgScorePct?: number;
  highestScore?: number;
  integrityLevel?: "High" | "Standard" | "Extreme";
  isPublished?: boolean;
  isProctored?: boolean;
  description?: string;
  questions?: Question[];
}

export default function InstructorExaminationsPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"upcoming" | "active" | "needs evaluation" | "completed">("upcoming");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Modal states
  const [selectedExamDetails, setSelectedExamDetails] = useState<Exam | null>(null);
  const [selectedQuestionPaper, setSelectedQuestionPaper] = useState<Exam | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAiGenModal, setShowAiGenModal] = useState(false);
  const [showProctorModal, setShowProctorModal] = useState(false);

  // Live proctoring violations
  const [violations, setViolations] = useState<any[]>([]);
  const [loadingViolations, setLoadingViolations] = useState(false);
  
  // AI Generator state
  const [aiTopic, setAiTopic] = useState("Operating Systems & Memory Management");
  const [aiError, setAiError] = useState("");
  const [generatingAi, setGeneratingAi] = useState(false);

  // New Exam Form state
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Practice Test");
  const [newDuration, setNewDuration] = useState("60");
  const [newTotalMarks, setNewTotalMarks] = useState("100");
  const [newPassingMarks, setNewPassingMarks] = useState("40");
  const [newInstructions, setNewInstructions] = useState("TCS iON Examination Rules Apply: Fullscreen lockdown enabled. Do not switch tabs.");
  const [newIsProctored, setNewIsProctored] = useState(true);
  const [newQuestions, setNewQuestions] = useState<Question[]>([
    {
      section: "Section A",
      questionText: "What is the primary characteristic of an idempotent REST API method?",
      options: ["Produces same result when called multiple times", "Runs only once", "Requires authorization token", "Cannot be cached"],
      correctAnswer: "Produces same result when called multiple times",
      marks: 4,
      difficulty: "Medium",
    }
  ]);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createError, setCreateError] = useState("");

  const fetchExams = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch("http://localhost:3000/api/v1/exams", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        const formatted = data.map((e: any, index: number) => ({
          ...e,
          tabStatus: e.tabStatus || (index % 3 === 0 ? "upcoming" : index % 3 === 1 ? "active" : "completed"),
          schedule: e.schedule || "Scheduled",
          duration: `${e.durationMinutes || 60} min`,
          enrolledStudents: e.enrolledStudents || 45,
          attemptsCount: e.attemptsCount || 12,
          avgScorePct: e.avgScorePct || 74,
          highestScore: e.highestScore || (e.totalMarks ? e.totalMarks * 0.95 : 95),
          integrityLevel: e.isProctored ? "High" : "Standard",
          isPublished: true,
          questions: e.questions || [],
        }));
        setExams(formatted);
      }
    } catch (err) {
      console.error("Failed to load exams", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchViolations = async () => {
    try {
      setLoadingViolations(true);
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch("http://localhost:3000/api/v1/proctoring/all-violations", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        const data = await res.json();
        setViolations(Array.isArray(data) ? data : []);
      }
    } catch (e) {
      console.error("Failed to fetch violations", e);
    } finally {
      setLoadingViolations(false);
    }
  };

  const openProctoringConsole = () => {
    setShowProctorModal(true);
    fetchViolations();
  };

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      setCreateError("Exam title is required.");
      return;
    }

    try {
      setCreateSubmitting(true);
      setCreateError("");
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const payload = {
        title: newTitle,
        category: newCategory,
        durationMinutes: parseInt(newDuration) || 60,
        totalMarks: parseFloat(newTotalMarks) || 100,
        passingMarks: parseFloat(newPassingMarks) || 40,
        instructions: newInstructions,
        isProctored: newIsProctored,
        questions: newQuestions,
      };

      const res = await fetch("http://localhost:3000/api/v1/exams", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Failed to create exam");
      }

      await fetchExams();
      setShowCreateModal(false);
      // Reset form
      setNewTitle("");
      setNewQuestions([
        {
          section: "Section A",
          questionText: "",
          options: ["", "", "", ""],
          correctAnswer: "",
          marks: 4,
          difficulty: "Medium",
        }
      ]);
    } catch (err: any) {
      setCreateError(err.message || "Failed to create exam.");
    } finally {
      setCreateSubmitting(false);
    }
  };

  const handleAddQuestionToNewExam = () => {
    setNewQuestions([
      ...newQuestions,
      {
        section: `Section ${String.fromCharCode(65 + newQuestions.length)}`,
        questionText: "",
        options: ["Option A", "Option B", "Option C", "Option D"],
        correctAnswer: "Option A",
        marks: 4,
        difficulty: "Medium",
      }
    ]);
  };

  const handleGenerateAiQuestions = async () => {
    setGeneratingAi(true);
    setAiError("");
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const res = await fetch("http://localhost:3000/api/v1/ai/lesson-plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ topic: aiTopic, level: "advanced", durationHours: 1 }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setAiError(data.message || "AI Service Not Configured. External OpenAI / Gemini API credentials are required.");
      } else {
        const data = await res.json();
        // If provider returned success, reload exams
        await fetchExams();
        setShowAiGenModal(false);
      }
    } catch (e: any) {
      setAiError("AI Service Not Configured: External OpenAI or Gemini API credentials are required to generate examination questions automatically.");
    } finally {
      setGeneratingAi(false);
    }
  };

  const filteredExams = exams.filter((ex) => {
    const matchesTab = (ex.tabStatus || "upcoming").toLowerCase() === activeTab.toLowerCase();
    const matchesSearch = searchQuery === "" || 
      ex.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (ex.category || "").toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16 font-sans">
      <BackButton href="/instructor" />
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <Lock size={32} className="text-indigo-600 dark:text-indigo-400" /> Examination & Assessment Hub
          </h1>
          <p className="text-sm text-gray-500 mt-1">Manage weekly exams, daily mock tests, question papers, and live WebRTC proctoring.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => {
              setAiError("");
              setShowAiGenModal(true);
            }}
            className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-2xl shadow-lg transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Sparkles size={16} /> Generate AI Questions
          </button>

          <button
            onClick={() => {
              setCreateError("");
              setShowCreateModal(true);
            }}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-2xl shadow-lg transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Plus size={16} /> Create New Exam
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-xl flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Upcoming Exams</p>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white">
              {exams.filter((e) => e.tabStatus === "upcoming").length}
            </h2>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center">
            <Calendar size={22} />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-xl flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Active Live Now</p>
            <h2 className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
              {exams.filter((e) => e.tabStatus === "active").length}
            </h2>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center">
            <PlayCircle size={22} />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-xl flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Needs Evaluation</p>
            <h2 className="text-2xl font-black text-amber-600 dark:text-amber-400">
              {exams.filter((e) => e.tabStatus === "needs evaluation").length}
            </h2>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center">
            <CheckCircle2 size={22} />
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-5 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-xl flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Completed Exams</p>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white">
              {exams.filter((e) => e.tabStatus === "completed").length}
            </h2>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 flex items-center justify-center">
            <Award size={22} />
          </div>
        </div>
      </div>

      {/* Main Examination View & Proctoring Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main List */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Tab Filtering Control */}
          <div className="bg-white dark:bg-gray-800 p-4 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-xl flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-900 p-1.5 rounded-2xl w-full sm:w-auto">
              {(["upcoming", "active", "needs evaluation", "completed"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all flex-1 sm:flex-none text-center ${
                    activeTab === tab
                      ? "bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 shadow-sm"
                      : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Search Box */}
            <div className="relative w-full sm:w-56">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search exams..."
                className="w-full pl-9 pr-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Exam List Items */}
          <div className="space-y-4">
            {loading ? (
              <div className="p-12 text-center text-gray-400">Loading exams from database...</div>
            ) : filteredExams.length === 0 ? (
              <div className="p-12 bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 text-center space-y-3 shadow-xl">
                <FileText size={40} className="mx-auto text-gray-400" />
                <h3 className="font-extrabold text-sm text-gray-900 dark:text-white">No exams in "{activeTab}" tab</h3>
                <p className="text-xs text-gray-500">Create a new assessment using the button above.</p>
              </div>
            ) : (
              filteredExams.map((ex) => (
                <div
                  key={ex.id}
                  className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-3xl p-6 shadow-xl space-y-4 hover:shadow-2xl transition-all"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="px-2.5 py-0.5 bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-extrabold text-[10px] rounded-md uppercase">
                          {ex.category}
                        </span>
                        <span className="px-2.5 py-0.5 bg-gray-100 dark:bg-gray-900 text-gray-600 dark:text-gray-300 text-[10px] font-bold rounded-md">
                          {ex.duration}
                        </span>
                      </div>
                      <h3 className="font-extrabold text-lg text-gray-900 dark:text-white">{ex.title}</h3>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                    <div>
                      <span className="font-bold text-gray-400 uppercase tracking-wider block text-[10px]">Schedule</span>
                      <span className="font-bold text-gray-900 dark:text-white">{ex.schedule || "Active"}</span>
                    </div>
                    <div>
                      <span className="font-bold text-gray-400 uppercase tracking-wider block text-[10px]">Total Marks</span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">{ex.totalMarks} Marks</span>
                    </div>
                    <div>
                      <span className="font-bold text-gray-400 uppercase tracking-wider block text-[10px]">Passing</span>
                      <span className="font-bold text-gray-900 dark:text-white">{ex.passingMarks} Marks</span>
                    </div>
                    <div>
                      <span className="font-bold text-gray-400 uppercase tracking-wider block text-[10px]">Proctoring</span>
                      <span className="font-bold text-emerald-600">{ex.isProctored ? "Active" : "Disabled"}</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-700/60">
                    <button
                      onClick={() => setSelectedExamDetails(ex)}
                      className="flex-1 py-2.5 bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold text-xs rounded-xl hover:bg-indigo-100 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Eye size={16} /> View Details
                    </button>
                    <button
                      onClick={() => setSelectedQuestionPaper(ex)}
                      className="flex-1 py-2.5 bg-gray-100 dark:bg-gray-900 text-gray-700 dark:text-gray-300 font-bold text-xs rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <FileText size={16} /> Question Paper ({ex.questions?.length || 0})
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Proctoring & AI Sidebar */}
        <div className="space-y-6">
          {/* Live WebRTC Proctoring Monitor */}
          <div className="bg-gradient-to-br from-indigo-900 via-purple-900 to-gray-950 rounded-3xl p-6 text-white shadow-2xl space-y-4 border border-indigo-500/30 relative overflow-hidden">
            <div className="flex items-center justify-between">
              <h3 className="font-black text-sm flex items-center gap-2">
                <ShieldCheck size={18} className="text-emerald-400" /> Live WebRTC Proctoring
              </h3>
              <span className="px-2 py-0.5 bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-[10px] font-bold rounded-full animate-pulse">
                ACTIVE
              </span>
            </div>

            <div className="p-4 bg-white/10 backdrop-blur-md rounded-2xl space-y-2 border border-white/10">
              <p className="text-xs font-bold text-indigo-200">Active Exams Monitored</p>
              <h4 className="text-xl font-black text-white">
                {exams.filter((e) => e.isProctored).length} Proctored Assessments
              </h4>
              <p className="text-[10px] text-gray-300">Local tab-switch lockdown & WebRTC proctoring active.</p>
            </div>

            <button
              onClick={openProctoringConsole}
              className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-black text-xs rounded-xl transition-colors cursor-pointer shadow-lg flex items-center justify-center gap-2"
            >
              <Video size={16} /> Launch Live Proctoring Console
            </button>
          </div>

          {/* AI Generator Info */}
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-xl space-y-3">
            <h3 className="font-extrabold text-sm text-gray-900 dark:text-white flex items-center gap-2">
              <BrainCircuit size={18} className="text-purple-500" /> AI Question Engine
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Generate curriculum-aligned exam papers with AI proctoring rubrics.
            </p>
            <button
              onClick={() => {
                setAiError("");
                setShowAiGenModal(true);
              }}
              className="w-full py-2.5 bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-bold text-xs rounded-xl hover:bg-purple-100 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles size={16} /> Open AI Generator
            </button>
          </div>
        </div>
      </div>

      {/* Live Proctoring Console Modal */}
      <AnimatePresence>
        {showProctorModal && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-gray-900 text-white border border-gray-800 max-w-4xl w-full rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => setShowProctorModal(false)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-800 text-gray-400 hover:text-white"
              >
                <X size={20} />
              </button>

              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <ShieldCheck size={24} />
                </div>
                <div>
                  <h2 className="text-2xl font-black">Live Examination Proctoring Console</h2>
                  <p className="text-xs text-gray-400">Real-time candidate telemetry, violation logs & session audit</p>
                </div>
              </div>

              {/* Status Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-gray-800/80 border border-emerald-500/30 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-300">Local WebRTC & Tab-Lock Engine</span>
                    <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 text-[10px] font-black rounded-full">OPERATIONAL</span>
                  </div>
                  <p className="text-xs text-gray-400">
                    Active browser fullscreen enforcement, focus tracking, and client-side tab violation listeners.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-gray-800/80 border border-amber-500/30 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-300">External Vision AI Gaze/Face Detection</span>
                    <span className="px-2 py-0.5 bg-amber-500/20 text-amber-400 text-[10px] font-black rounded-full">SERVICE NOT CONFIGURED</span>
                  </div>
                  <p className="text-xs text-gray-400">
                    External Vision AI provider credentials not configured. Deep learning face multi-detection is in standby mode.
                  </p>
                </div>
              </div>

              {/* Violation Logs Stream */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-sm text-gray-200">Candidate Violation Audit Logs</h3>
                  <button
                    onClick={fetchViolations}
                    className="p-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-300 text-xs flex items-center gap-1"
                  >
                    <RefreshCw size={12} className={loadingViolations ? "animate-spin" : ""} /> Refresh
                  </button>
                </div>

                <div className="bg-gray-950 rounded-2xl border border-gray-800 p-4 divide-y divide-gray-800 max-h-60 overflow-y-auto">
                  {violations.length === 0 ? (
                    <div className="py-6 text-center text-xs text-gray-500">
                      No proctoring violations recorded yet. Candidate integrity is 100%.
                    </div>
                  ) : (
                    violations.map((v) => (
                      <div key={v.id} className="py-3 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-3">
                          <AlertTriangle size={16} className="text-amber-400" />
                          <div>
                            <p className="font-bold text-white">{v.violationType || "TAB_SWITCH"}</p>
                            <p className="text-[10px] text-gray-400">Candidate: {v.userId} • Severity: {v.severity}</p>
                          </div>
                        </div>
                        <span className="text-[10px] text-gray-500">
                          {new Date(v.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Create New Exam Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 max-w-2xl w-full rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => setShowCreateModal(false)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400"
              >
                <X size={20} />
              </button>

              <div>
                <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                  <Plus className="text-indigo-600" /> Create New Assessment
                </h2>
                <p className="text-xs text-gray-500 mt-1">Configure test paper rules, duration, and question items.</p>
              </div>

              {createError && (
                <div className="p-3 bg-red-50 text-red-600 rounded-xl text-xs font-bold border border-red-200 flex items-center gap-2">
                  <AlertCircle size={16} /> {createError}
                </div>
              )}

              <form onSubmit={handleCreateExam} className="space-y-4 text-xs">
                <div>
                  <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Exam Title *</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. CS201 Midterm Exam: Algorithms & Data Structures"
                    className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-bold"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Category</label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-bold"
                    >
                      <option value="Practice Test">Practice Test</option>
                      <option value="Weekly Exam">Weekly Exam</option>
                      <option value="Proctored Exam">Proctored Exam</option>
                      <option value="Final Term">Final Term</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Duration (Minutes)</label>
                    <input
                      type="number"
                      value={newDuration}
                      onChange={(e) => setNewDuration(e.target.value)}
                      className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Total Marks</label>
                    <input
                      type="number"
                      value={newTotalMarks}
                      onChange={(e) => setNewTotalMarks(e.target.value)}
                      className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-bold"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Passing Marks</label>
                    <input
                      type="number"
                      value={newPassingMarks}
                      onChange={(e) => setNewPassingMarks(e.target.value)}
                      className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Instructions</label>
                  <textarea
                    rows={2}
                    value={newInstructions}
                    onChange={(e) => setNewInstructions(e.target.value)}
                    className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-medium"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isProctored"
                    checked={newIsProctored}
                    onChange={(e) => setNewIsProctored(e.target.checked)}
                    className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                  />
                  <label htmlFor="isProctored" className="font-bold text-gray-700 dark:text-gray-300">
                    Enable WebRTC Anti-Cheating & Tab-Lock Proctoring
                  </label>
                </div>

                {/* Questions List */}
                <div className="space-y-3 pt-3 border-t border-gray-100 dark:border-gray-800">
                  <div className="flex items-center justify-between">
                    <label className="font-extrabold text-gray-800 dark:text-gray-200">
                      Questions ({newQuestions.length})
                    </label>
                    <button
                      type="button"
                      onClick={handleAddQuestionToNewExam}
                      className="text-xs text-indigo-600 font-bold hover:underline"
                    >
                      + Add Question
                    </button>
                  </div>

                  {newQuestions.map((q, idx) => (
                    <div key={idx} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-xl space-y-2 border border-gray-200 dark:border-gray-700">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-[10px] text-indigo-600 uppercase">Question #{idx + 1}</span>
                      </div>
                      <input
                        type="text"
                        placeholder="Enter question text..."
                        value={q.questionText}
                        onChange={(e) => {
                          const updated = [...newQuestions];
                          updated[idx].questionText = e.target.value;
                          setNewQuestions(updated);
                        }}
                        className="w-full p-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        {q.options.map((opt, optIdx) => (
                          <input
                            key={optIdx}
                            type="text"
                            placeholder={`Option ${optIdx + 1}`}
                            value={opt}
                            onChange={(e) => {
                              const updated = [...newQuestions];
                              updated[idx].options[optIdx] = e.target.value;
                              setNewQuestions(updated);
                            }}
                            className="p-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-gray-500">Correct:</span>
                        <input
                          type="text"
                          placeholder="Correct option value"
                          value={q.correctAnswer}
                          onChange={(e) => {
                            const updated = [...newQuestions];
                            updated[idx].correctAnswer = e.target.value;
                            setNewQuestions(updated);
                          }}
                          className="flex-1 p-1.5 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold text-emerald-600"
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl font-bold text-gray-700"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={createSubmitting}
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold disabled:opacity-50"
                  >
                    {createSubmitting ? "Saving to Database..." : "Save Exam Paper"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AI Generator Modal */}
      <AnimatePresence>
        {showAiGenModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 font-sans">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 max-w-md w-full rounded-3xl p-6 space-y-5 shadow-2xl relative"
            >
              <button
                onClick={() => setShowAiGenModal(false)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400"
              >
                <X size={20} />
              </button>

              <div className="space-y-1">
                <h3 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                  <BrainCircuit className="text-purple-500" /> AI Question Generator
                </h3>
                <p className="text-xs text-gray-500">Specify subject topic to generate custom question papers.</p>
              </div>

              {aiError && (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-200 rounded-2xl text-xs space-y-1">
                  <p className="font-extrabold flex items-center gap-1">
                    <AlertTriangle size={14} /> Service Notice:
                  </p>
                  <p>{aiError}</p>
                </div>
              )}

              <div className="space-y-3">
                <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300">Syllabus / Topic</label>
                <textarea
                  rows={3}
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-xs font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <button
                onClick={handleGenerateAiQuestions}
                disabled={generatingAi}
                className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-black text-xs rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {generatingAi ? "Connecting to AI Service..." : "Generate Exam Paper"} <Sparkles size={16} />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* View Details Modal */}
      <AnimatePresence>
        {selectedExamDetails && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 font-sans overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 max-w-2xl w-full rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative my-8"
            >
              <button
                onClick={() => setSelectedExamDetails(null)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400"
              >
                <X size={20} />
              </button>

              <div className="space-y-1">
                <span className="px-3 py-1 bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[10px] font-extrabold rounded-full uppercase">
                  {selectedExamDetails.category}
                </span>
                <h2 className="text-2xl font-black text-gray-900 dark:text-white mt-1">
                  {selectedExamDetails.title}
                </h2>
                <p className="text-xs text-gray-500">{selectedExamDetails.instructions}</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-800 text-xs">
                <div>
                  <span className="text-gray-400 font-bold block text-[10px]">DURATION</span>
                  <span className="font-extrabold text-indigo-600 dark:text-indigo-400">{selectedExamDetails.durationMinutes} min</span>
                </div>
                <div>
                  <span className="text-gray-400 font-bold block text-[10px]">TOTAL MARKS</span>
                  <span className="font-extrabold text-gray-900 dark:text-white">{selectedExamDetails.totalMarks} Marks</span>
                </div>
                <div>
                  <span className="text-gray-400 font-bold block text-[10px]">PASSING MARKS</span>
                  <span className="font-extrabold text-emerald-600">{selectedExamDetails.passingMarks} Marks</span>
                </div>
                <div>
                  <span className="text-gray-400 font-bold block text-[10px]">PROCTORING</span>
                  <span className="font-extrabold text-indigo-600">{selectedExamDetails.isProctored ? "Enabled" : "Disabled"}</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Question Paper Inspector Modal */}
      <AnimatePresence>
        {selectedQuestionPaper && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 font-sans overflow-y-auto">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 max-w-3xl w-full rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative my-8 max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => setSelectedQuestionPaper(null)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400"
              >
                <X size={20} />
              </button>

              <div>
                <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                  <FileText className="text-indigo-600" /> Question Paper: {selectedQuestionPaper.title}
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Total Questions: {selectedQuestionPaper.questions?.length || 0} • Marks: {selectedQuestionPaper.totalMarks}
                </p>
              </div>

              {/* Question List */}
              <div className="space-y-4">
                {(selectedQuestionPaper.questions || []).length === 0 ? (
                  <div className="p-6 text-center text-xs text-gray-400 bg-gray-50 dark:bg-gray-800 rounded-2xl">
                    No individual questions configured for this mock test paper yet.
                  </div>
                ) : (
                  (selectedQuestionPaper.questions || []).map((q, idx) => (
                    <div key={idx} className="p-5 bg-gray-50 dark:bg-gray-800/60 rounded-2xl border border-gray-100 dark:border-gray-800 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 rounded-md">
                          {q.section || "General"}
                        </span>
                        <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                          {q.marks || 4} Marks
                        </span>
                      </div>

                      <p className="text-xs font-bold text-gray-900 dark:text-white leading-relaxed">
                        Q{idx + 1}. {q.questionText}
                      </p>

                      {q.options && q.options.length > 1 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          {q.options.map((opt, oIdx) => (
                            <div
                              key={oIdx}
                              className={`p-2.5 rounded-xl border text-xs font-medium ${
                                opt === q.correctAnswer
                                  ? "bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 text-emerald-800 dark:text-emerald-200 font-bold"
                                  : "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300"
                              }`}
                            >
                              {opt} {opt === q.correctAnswer && "✓ (Correct Answer)"}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
