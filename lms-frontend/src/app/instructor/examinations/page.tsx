"use client";

import React, { useState } from "react";
import {
  FileText, Plus, Search, Filter, MoreVertical, Clock, CheckCircle2,
  AlertTriangle, BrainCircuit, Eye, Calendar, Lock, ShieldCheck, Copy,
  Trash2, Edit3, Sparkles, Check, X, Award, PlayCircle, Users, BarChart2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface Question {
  id: string;
  section: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
  marks: number;
  difficulty: "Easy" | "Medium" | "Hard";
}

export interface Exam {
  id: string;
  title: string;
  category: "Weekly Exam" | "Daily Mock Test" | "Proctored Exam" | "Final Term";
  tabStatus: "upcoming" | "active" | "needs evaluation" | "completed";
  schedule: string;
  duration: string;
  durationMinutes: number;
  totalMarks: number;
  passingMarks: number;
  instructions: string;
  enrolledStudents: number;
  attemptsCount: number;
  avgScorePct: number;
  highestScore: number;
  integrityLevel: "High" | "Standard" | "Extreme";
  isPublished: boolean;
  description: string;
  questions: Question[];
}

const INITIAL_EXAMS: Exam[] = [
  // 1. Weekly Exams
  {
    id: "ex-w1",
    title: "Weekly Assessment #4: Data Structures & Trees",
    category: "Weekly Exam",
    tabStatus: "upcoming",
    schedule: "Tomorrow • 10:00 AM",
    duration: "90 min",
    durationMinutes: 90,
    totalMarks: 100,
    passingMarks: 40,
    instructions: "1. No external tabs allowed.\n2. Complete all MCQs and Tree rotation coding questions.\n3. Webcam proctoring enabled.",
    enrolledStudents: 142,
    attemptsCount: 0,
    avgScorePct: 0,
    highestScore: 0,
    integrityLevel: "High",
    isPublished: true,
    description: "Evaluates Red-Black Tree balancing, B-Tree searching algorithms, and heap priority queue implementations.",
    questions: [
      {
        id: "q1",
        section: "Section A: Multiple Choice",
        questionText: "What is the worst-case search time complexity for a Red-Black Tree with N nodes?",
        options: ["O(1)", "O(log N)", "O(N)", "O(N log N)"],
        correctAnswer: "O(log N)",
        marks: 5,
        difficulty: "Medium"
      },
      {
        id: "q2",
        section: "Section A: Multiple Choice",
        questionText: "In a Min-Heap priority queue, where is the smallest element always located?",
        options: ["At the root (Index 0)", "At the last leaf node", "In the left subtree", "In the rightmost leaf"],
        correctAnswer: "At the root (Index 0)",
        marks: 5,
        difficulty: "Easy"
      },
      {
        id: "q3",
        section: "Section B: Coding & Analysis",
        questionText: "Write the pseudo-code for left rotation operation on a Red-Black Tree node X.",
        options: ["Code submission checked by AI test cases"],
        correctAnswer: "Left-rotate pivots Y=X.right, assigns Y.left to X.right and sets Y as new subtree parent.",
        marks: 15,
        difficulty: "Hard"
      }
    ]
  },
  {
    id: "ex-w2",
    title: "Weekly Assessment #5: Operating Systems & Virtual Memory",
    category: "Weekly Exam",
    tabStatus: "active",
    schedule: "LIVE NOW • Ends at 05:00 PM",
    duration: "120 min",
    durationMinutes: 120,
    totalMarks: 100,
    passingMarks: 45,
    instructions: "1. Live WebRTC proctoring active.\n2. Tab switching triggers 3 warning flags before auto-submit.",
    enrolledStudents: 185,
    attemptsCount: 64,
    avgScorePct: 76,
    highestScore: 98,
    integrityLevel: "Extreme",
    isPublished: true,
    description: "Covers Multi-level CPU Scheduling, LRU Page Replacement, Memory Paging, and Deadlock Prevention (Banker's Algorithm).",
    questions: [
      {
        id: "q10",
        section: "Section A: Memory Management",
        questionText: "Which page replacement algorithm suffers from Belady's Anomaly?",
        options: ["FIFO", "LRU", "Optimal", "Clock"],
        correctAnswer: "FIFO",
        marks: 5,
        difficulty: "Medium"
      },
      {
        id: "q11",
        section: "Section B: Process Synchronization",
        questionText: "What condition is NOT required for a deadlock to occur?",
        options: ["Mutual Exclusion", "Hold and Wait", "Preemption allowed", "Circular Wait"],
        correctAnswer: "Preemption allowed",
        marks: 5,
        difficulty: "Easy"
      }
    ]
  },

  // 2. Daily Mock Tests
  {
    id: "ex-m1",
    title: "Daily Mock Test #28: Java & Multithreading",
    category: "Daily Mock Test",
    tabStatus: "active",
    schedule: "Active Today",
    duration: "30 min",
    durationMinutes: 30,
    totalMarks: 50,
    passingMarks: 20,
    instructions: "Speed mock exam evaluating Java concurrency, synchronized locks, and ExecutorService thread pools.",
    enrolledStudents: 230,
    attemptsCount: 198,
    avgScorePct: 82,
    highestScore: 50,
    integrityLevel: "Standard",
    isPublished: true,
    description: "Rapid practice test for Java Developers & GATE CS Aspirants.",
    questions: [
      {
        id: "qm1",
        section: "Section A: Core Java",
        questionText: "Which keyword guarantees variable visibility across multiple concurrent threads without lock overhead?",
        options: ["volatile", "transient", "synchronized", "final"],
        correctAnswer: "volatile",
        marks: 5,
        difficulty: "Medium"
      }
    ]
  },
  {
    id: "ex-m2",
    title: "Daily Mock Test #29: React 19 & Next.js 15 App Router",
    category: "Daily Mock Test",
    tabStatus: "upcoming",
    schedule: "Starts at 08:00 PM Today",
    duration: "45 min",
    durationMinutes: 45,
    totalMarks: 60,
    passingMarks: 25,
    instructions: "Daily speed test on React Server Components, Server Actions, and Next.js 15 App Router dynamic caching.",
    enrolledStudents: 156,
    attemptsCount: 0,
    avgScorePct: 0,
    highestScore: 0,
    integrityLevel: "Standard",
    isPublished: true,
    description: "Covers Next.js 15 App Router routing conventions, parallel routes, and Server Action mutations.",
    questions: [
      {
        id: "qm2",
        section: "Section A: Next.js 15 Architecture",
        questionText: "Which function triggers instant server-side cache revalidation after a Server Action mutation?",
        options: ["revalidatePath()", "refreshCache()", "purgeServerStore()", "mutateSWR()"],
        correctAnswer: "revalidatePath()",
        marks: 5,
        difficulty: "Easy"
      }
    ]
  },

  // 3. Needs Evaluation
  {
    id: "ex-ev1",
    title: "System Design & Distributed Microservices Final",
    category: "Proctored Exam",
    tabStatus: "needs evaluation",
    schedule: "Completed Yesterday",
    duration: "180 min",
    durationMinutes: 180,
    totalMarks: 150,
    passingMarks: 60,
    instructions: "Evaluation of architectural sequence diagrams, Raft Consensus, and load balancing design submissions.",
    enrolledStudents: 94,
    attemptsCount: 94,
    avgScorePct: 71,
    highestScore: 145,
    integrityLevel: "Extreme",
    isPublished: true,
    description: "Needs instructor evaluation for free-form architectural design essays.",
    questions: [
      {
        id: "qev1",
        section: "Section A: Architecture Essay",
        questionText: "Design a consistent hashing ring topology for 10 million concurrent cache writes with virtual node replication.",
        options: ["Freeform Design Submission"],
        correctAnswer: "Evaluated by Instructor against Scalability & Replication Rubric.",
        marks: 50,
        difficulty: "Hard"
      }
    ]
  },

  // 4. Completed
  {
    id: "ex-c1",
    title: "Database Systems & SQL Tuning Mid-Term",
    category: "Proctored Exam",
    tabStatus: "completed",
    schedule: "Finished Jul 20, 2026",
    duration: "120 min",
    durationMinutes: 120,
    totalMarks: 100,
    passingMarks: 40,
    instructions: "Evaluated SQL queries, B-Tree index execution plans, and ACID transaction isolation scenarios.",
    enrolledStudents: 160,
    attemptsCount: 160,
    avgScorePct: 84,
    highestScore: 100,
    integrityLevel: "High",
    isPublished: true,
    description: "Comprehensive Mid-Term exam covering Relational Algebra, Normalization, and Query Execution Tuning.",
    questions: [
      {
        id: "qc1",
        section: "Section A: SQL Optimization",
        questionText: "Which clause forces MySQL/PostgreSQL execution engine to evaluate CTEs eagerly?",
        options: ["MATERIALIZED", "FORCE INDEX", "IMMEDIATE", "EAGER"],
        correctAnswer: "MATERIALIZED",
        marks: 10,
        difficulty: "Medium"
      }
    ]
  }
];

export default function InstructorExaminationsPage() {
  const [exams, setExams] = useState<Exam[]>(INITIAL_EXAMS);
  const [activeTab, setActiveTab] = useState<"upcoming" | "active" | "needs evaluation" | "completed">("upcoming");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Modal states
  const [selectedExamDetails, setSelectedExamDetails] = useState<Exam | null>(null);
  const [selectedQuestionPaper, setSelectedQuestionPaper] = useState<Exam | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAiGenModal, setShowAiGenModal] = useState(false);
  
  // AI Generator state
  const [aiTopic, setAiTopic] = useState("Machine Learning Gradient Descent & Decision Trees");
  const [generatingAi, setGeneratingAi] = useState(false);

  // Filter exams strictly by activeTab & searchQuery
  const filteredExams = exams.filter((ex) => {
    const matchesTab = ex.tabStatus.toLowerCase() === activeTab.toLowerCase();
    const matchesSearch = searchQuery === "" || 
      ex.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      ex.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const handlePublishExam = (id: string) => {
    setExams((prev) =>
      prev.map((e) => (e.id === id ? { ...e, isPublished: true } : e))
    );
  };

  const handleDuplicateExam = (exam: Exam) => {
    const duplicated: Exam = {
      ...exam,
      id: `ex-dup-${Date.now()}`,
      title: `${exam.title} (Copy)`,
      tabStatus: "upcoming",
      attemptsCount: 0,
      avgScorePct: 0,
    };
    setExams((prev) => [duplicated, ...prev]);
  };

  const handleDeleteExam = (id: string) => {
    setExams((prev) => prev.filter((e) => e.id !== id));
  };

  const handleGenerateAiQuestions = () => {
    setGeneratingAi(true);
    setTimeout(() => {
      const generatedQuestions: Question[] = [
        {
          id: `ai-q-${Date.now()}-1`,
          section: "Section A: AI & ML Concepts",
          questionText: "What is the primary cause of vanishing gradients in deep artificial neural networks?",
          options: ["Saturated activation functions like Sigmoid", "High learning rate", "Overfitting on small training set", "L2 Regularization"],
          correctAnswer: "Saturated activation functions like Sigmoid",
          marks: 10,
          difficulty: "Hard"
        },
        {
          id: `ai-q-${Date.now()}-2`,
          section: "Section A: AI & ML Concepts",
          questionText: "Which heuristic measure is used by Decision Tree algorithms to select optimum feature splits?",
          options: ["Gini Impurity / Information Gain", "Euclidean Distance", "Cosine Similarity", "Pearson Correlation"],
          correctAnswer: "Gini Impurity / Information Gain",
          marks: 10,
          difficulty: "Medium"
        }
      ];

      const newAiExam: Exam = {
        id: `ex-ai-${Date.now()}`,
        title: `AI Generated Exam: ${aiTopic.substring(0, 30)}...`,
        category: "Weekly Exam",
        tabStatus: "upcoming",
        schedule: "Scheduled for Next Week",
        duration: "60 min",
        durationMinutes: 60,
        totalMarks: 50,
        passingMarks: 20,
        instructions: "Auto-generated assessment created by AI Question Engine.",
        enrolledStudents: 120,
        attemptsCount: 0,
        avgScorePct: 0,
        highestScore: 0,
        integrityLevel: "High",
        isPublished: true,
        description: `AI-generated exam testing ${aiTopic}.`,
        questions: generatedQuestions
      };

      setExams((prev) => [newAiExam, ...prev]);
      setGeneratingAi(false);
      setShowAiGenModal(false);
    }, 1200);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16 font-sans">
      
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
            onClick={() => setShowAiGenModal(true)}
            className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs rounded-2xl shadow-lg transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Sparkles size={16} /> Generate AI Questions
          </button>

          <button
            onClick={() => setShowCreateModal(true)}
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
            {filteredExams.length === 0 ? (
              <div className="p-12 bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 text-center space-y-3 shadow-xl">
                <FileText size={40} className="mx-auto text-gray-400" />
                <h3 className="font-extrabold text-sm text-gray-900 dark:text-white">No exams in "{activeTab}" tab</h3>
                <p className="text-xs text-gray-500">Switch tabs or create a new assessment using the controls above.</p>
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

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDuplicateExam(ex)}
                        title="Duplicate Exam"
                        className="p-2 rounded-xl bg-gray-100 dark:bg-gray-900 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 cursor-pointer"
                      >
                        <Copy size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteExam(ex.id)}
                        title="Delete Exam"
                        className="p-2 rounded-xl bg-red-50 dark:bg-red-950/40 hover:bg-red-100 text-red-600 cursor-pointer"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                    <div>
                      <span className="font-bold text-gray-400 uppercase tracking-wider block text-[10px]">Schedule</span>
                      <span className="font-bold text-gray-900 dark:text-white">{ex.schedule}</span>
                    </div>
                    <div>
                      <span className="font-bold text-gray-400 uppercase tracking-wider block text-[10px]">Total Marks</span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">{ex.totalMarks} Marks</span>
                    </div>
                    <div>
                      <span className="font-bold text-gray-400 uppercase tracking-wider block text-[10px]">Enrolled</span>
                      <span className="font-bold text-gray-900 dark:text-white">{ex.enrolledStudents} Students</span>
                    </div>
                    <div>
                      <span className="font-bold text-gray-400 uppercase tracking-wider block text-[10px]">Attempts</span>
                      <span className="font-bold text-emerald-600">{ex.attemptsCount} Submitted</span>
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
                      <FileText size={16} /> Question Paper ({ex.questions.length})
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
                {exams.filter((e) => e.tabStatus === "active").length} Active Sessions
              </h4>
              <p className="text-[10px] text-gray-300">Tracking tab-switch violations, face presence, and audio integrity.</p>
            </div>

            <button className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-black text-xs rounded-xl transition-colors cursor-pointer shadow-lg">
              Launch Live Proctoring Console
            </button>
          </div>

          {/* AI Generator Info */}
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-xl space-y-3">
            <h3 className="font-extrabold text-sm text-gray-900 dark:text-white flex items-center gap-2">
              <BrainCircuit size={18} className="text-purple-500" /> AI Question Engine
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed">
              Automatically generate balanced MCQs, coding prompts, and numerical questions tailored to CS curricula.
            </p>
            <button
              onClick={() => setShowAiGenModal(true)}
              className="w-full py-2.5 bg-purple-50 dark:bg-purple-950 text-purple-700 dark:text-purple-300 font-bold text-xs rounded-xl hover:bg-purple-100 transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles size={16} /> Open AI Generator
            </button>
          </div>
        </div>
      </div>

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
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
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
                <p className="text-xs text-gray-500">{selectedExamDetails.description}</p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-800 text-xs">
                <div>
                  <span className="text-gray-400 font-bold block text-[10px]">SCHEDULE</span>
                  <span className="font-extrabold text-gray-900 dark:text-white">{selectedExamDetails.schedule}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-bold block text-[10px]">DURATION</span>
                  <span className="font-extrabold text-indigo-600 dark:text-indigo-400">{selectedExamDetails.duration}</span>
                </div>
                <div>
                  <span className="text-gray-400 font-bold block text-[10px]">TOTAL MARKS</span>
                  <span className="font-extrabold text-gray-900 dark:text-white">{selectedExamDetails.totalMarks} Marks</span>
                </div>
                <div>
                  <span className="text-gray-400 font-bold block text-[10px]">PASSING MARKS</span>
                  <span className="font-extrabold text-emerald-600">{selectedExamDetails.passingMarks} Marks</span>
                </div>
              </div>

              {/* Instructions */}
              <div className="space-y-2">
                <h4 className="font-extrabold text-xs text-gray-900 dark:text-white uppercase tracking-wider">Instructions</h4>
                <p className="text-xs text-gray-600 dark:text-gray-300 whitespace-pre-line leading-relaxed p-4 bg-gray-50 dark:bg-gray-800/40 rounded-2xl border border-gray-100 dark:border-gray-800">
                  {selectedExamDetails.instructions}
                </p>
              </div>

              {/* Attempt Statistics */}
              <div className="space-y-2">
                <h4 className="font-extrabold text-xs text-gray-900 dark:text-white uppercase tracking-wider">Attempt Statistics</h4>
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900 rounded-2xl">
                    <p className="text-[10px] text-indigo-600 font-bold">Enrolled</p>
                    <p className="text-lg font-black text-indigo-900 dark:text-indigo-200">{selectedExamDetails.enrolledStudents}</p>
                  </div>
                  <div className="p-3 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900 rounded-2xl">
                    <p className="text-[10px] text-emerald-600 font-bold">Avg Pass Rate</p>
                    <p className="text-lg font-black text-emerald-900 dark:text-emerald-200">{selectedExamDetails.avgScorePct}%</p>
                  </div>
                  <div className="p-3 bg-purple-50/50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900 rounded-2xl">
                    <p className="text-[10px] text-purple-600 font-bold">Highest Score</p>
                    <p className="text-lg font-black text-purple-900 dark:text-purple-200">{selectedExamDetails.highestScore}/{selectedExamDetails.totalMarks}</p>
                  </div>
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
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X size={20} />
              </button>

              <div>
                <h2 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                  <FileText className="text-indigo-600" /> Question Paper: {selectedQuestionPaper.title}
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Total Questions: {selectedQuestionPaper.questions.length} • Marks: {selectedQuestionPaper.totalMarks}
                </p>
              </div>

              {/* Question List */}
              <div className="space-y-4">
                {selectedQuestionPaper.questions.map((q, idx) => (
                  <div key={q.id} className="p-5 bg-gray-50 dark:bg-gray-800/60 rounded-2xl border border-gray-100 dark:border-gray-800 space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 rounded-md">
                        {q.section}
                      </span>
                      <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                        {q.marks} Marks • {q.difficulty}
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
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AI Question Generator Modal */}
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
                {generatingAi ? "Generating MCQs & Coding Tasks..." : "Generate Exam Paper"} <Sparkles size={16} />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
