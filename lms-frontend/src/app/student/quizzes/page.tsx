"use client";
import React, { useState, useEffect } from "react";
import { CheckCircle2, Clock, AlertTriangle, Search, Filter, PlayCircle, Lock } from "lucide-react";
import { examApi } from "@/lib/exam-api";
import { useRouter } from "next/navigation";
import BackButton from "@/components/ui/BackButton";

export default function QuizzesPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("active");
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchExams();
  }, []);

  const fetchExams = async () => {
    setLoading(true);
    try {
      const res = await examApi.list();
      setExams(res.data?.data || res.data || []);
    } catch (err) {
      console.error("Failed to load exams", err);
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
      }
    } catch (err) {
      console.error("Failed to start attempt", err);
      alert("Could not start exam attempt.");
    }
  };

  const filteredExams = exams.filter((e) => {
    if (search && !e.title?.toLowerCase().includes(search.toLowerCase())) return false;
    if (activeTab === "active") return e.status === "PUBLISHED" || e.status === "DRAFT";
    if (activeTab === "upcoming") return e.status === "SCHEDULED";
    if (activeTab === "graded") return e.status === "COMPLETED" || e.status === "GRADED";
    return true;
  });

  const [showFilter, setShowFilter] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("ALL");

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <BackButton label="Back to Dashboard" fallbackUrl="/student" />

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Quizzes & Exams</h1>
          <p className="text-gray-500">Assess your knowledge and track your performance.</p>
        </div>
        
        <div className="flex gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search assessments..." 
              className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div className="relative">
            <button 
              type="button"
              onClick={() => setShowFilter(!showFilter)}
              className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <Filter size={18} /> Filter
            </button>
            {showFilter && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 py-2 z-20 text-xs">
                {["ALL", "Mock Test", "Coding Test", "Practice Test"].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat);
                      setShowFilter(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 ${
                      selectedCategory === cat ? "font-bold text-primary-600" : ""
                    }`}
                  >
                    {cat === "ALL" ? "All Categories" : cat}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center">
            <AlertTriangle size={24} />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase">Available</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{exams.length} Total</p>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
            <Clock size={24} />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase">Average Duration</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">60 Mins</p>
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
          <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
            <CheckCircle2 size={24} />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase">Passing Score</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">40%</p>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm overflow-hidden">
        <div className="flex space-x-8 px-6 border-b border-gray-200 dark:border-gray-700">
          {['Active', 'Upcoming', 'Graded'].map((tab) => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab.toLowerCase())}
              className={`py-4 text-sm font-bold border-b-2 transition-colors ${
                activeTab === tab.toLowerCase() ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        
        <div className="p-6">
          {loading ? (
            <div className="py-12 text-center text-gray-500">Loading assessments...</div>
          ) : (
            <div className="space-y-4">
              {filteredExams.map((quiz) => (
                <div key={quiz.id} className="flex flex-col lg:flex-row items-start lg:items-center justify-between p-5 border border-gray-200 dark:border-gray-700 rounded-xl hover:border-primary-300 transition-colors">
                  <div className="mb-4 lg:mb-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-bold text-lg text-gray-900 dark:text-white">{quiz.title}</h3>
                      {quiz.isProctored && <span className="bg-purple-100 text-purple-700 text-xs font-bold px-2 py-0.5 rounded">Proctored</span>}
                    </div>
                    <p className="text-sm text-gray-500 font-medium mb-3">Total Marks: {quiz.totalMarks}</p>
                    
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                      <div className="flex items-center gap-1.5"><Clock size={16} /> {quiz.durationMinutes} mins</div>
                      <div className="flex items-center gap-1.5 text-green-600 font-medium">Pass: {quiz.passingMarks} marks</div>
                    </div>
                  </div>

                  <div className="w-full lg:w-auto flex justify-end">
                    <button 
                      onClick={() => handleStartExam(quiz.id)}
                      className="flex items-center gap-2 px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg transition-colors w-full lg:w-auto justify-center shadow-sm"
                    >
                      <PlayCircle size={18} /> Start Exam
                    </button>
                  </div>
                </div>
              ))}

              {filteredExams.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                  No {activeTab} assessments available right now.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
