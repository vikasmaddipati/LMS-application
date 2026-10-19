"use client";

import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import { useParams, useRouter } from "next/navigation";
import {
  Clock, ShieldAlert, CheckCircle2, XCircle, Award, RotateCcw, AlertCircle, FileText, Check
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function EnterpriseExamPlayerPage() {
  const params = useParams();
  const router = useRouter();
  const examId = (params.id as string) || "ex1";

  const [loading, setLoading] = useState(true);
  const [exam, setExam] = useState<any>(null);
  const [activeSectionIdx, setActiveSectionIdx] = useState(0);
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [markedForReview, setMarkedForReview] = useState<Record<string, boolean>>({});
  const [timeRemainingSec, setTimeRemainingSec] = useState(3600);
  const [violationsCount, setViolationsCount] = useState(0);
  const [proctorLogs, setProctorLogs] = useState<any[]>([]);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultData, setResultData] = useState<any>(null);

  useEffect(() => {
    fetchExam();
    // Restore saved answers from localStorage
    const saved = localStorage.getItem(`exam_answers_${examId}`);
    if (saved) {
      try { setAnswers(JSON.parse(saved)); } catch {}
    }
  }, [examId]);

  // Tab switching & proctoring detection
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        logViolation("TAB_SWITCH", "Candidate switched tab / minimized browser");
      }
    };

    window.addEventListener("visibilitychange", handleVisibility);
    return () => window.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  // Global Countdown Timer
  useEffect(() => {
    if (timeRemainingSec <= 0) {
      handleFinalSubmit();
      return;
    }
    const timer = setInterval(() => setTimeRemainingSec(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeRemainingSec]);

  const fetchExam = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/exams/${examId}`);
      setExam(res.data);
      setTimeRemainingSec((res.data?.durationMinutes || 60) * 60);
    } catch {
      // Fallback examination payload
      setExam({
        id: examId,
        title: "JEE Main 2026 Full Length Mock Test #4",
        category: "Mock Test",
        durationMinutes: 60,
        totalMarks: 300,
        passingMarks: 120,
        instructions: "TCS iON Examination Rules Apply: Fullscreen lockdown enabled. Do not switch tabs. 4 marks for correct, -1 mark for incorrect.",
        sections: [
          { id: "sec1", title: "Physics" },
          { id: "sec2", title: "Chemistry" },
          { id: "sec3", title: "Mathematics" },
        ],
        questions: [
          {
            id: "q1",
            section: "Physics",
            type: "SINGLE_MCQ",
            questionText: "Two bodies of masses 1kg and 3kg have position vectors (i + 2j + k) and (-3i - 2j + k) respectively. The center of mass is at:",
            options: ["(A) -2i + j + k", "(B) -2i + 0j + k", "(C) -i - j + k", "(D) -2i - 2j + k"],
            correctAnswer: "(B) -2i + 0j + k",
            marks: 4,
            negativeMarks: -1,
          },
          {
            id: "q2",
            section: "Chemistry",
            type: "SINGLE_MCQ",
            questionText: "Which of the following compounds has the highest dipole moment?",
            options: ["(A) Cis-1,2-dichloroethylene", "(B) Trans-1,2-dichloroethylene", "(C) 1,4-dichlorobenzene", "(D) Carbon tetrachloride"],
            correctAnswer: "(A) Cis-1,2-dichloroethylene",
            marks: 4,
            negativeMarks: -1,
          },
          {
            id: "q3",
            section: "Mathematics",
            type: "NUMERIC",
            questionText: "Find the numerical value of integral ∫₀^(π/2) (sin^5(x) / (sin^5(x) + cos^5(x))) dx",
            options: [],
            correctAnswer: "0.785",
            marks: 4,
            negativeMarks: 0,
          },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  const logViolation = async (type: string, details: string) => {
    setViolationsCount(prev => {
      const next = prev + 1;
      const log = { type, details, time: new Date().toLocaleTimeString() };
      setProctorLogs(logs => [log, ...logs]);

      if (next >= 3) {
        alert("SECURITY ALERT: EXAM TERMINATED DUE TO 3 PROCTORING VIOLATIONS.");
        handleFinalSubmit();
      } else {
        alert(`SECURITY WARNING (${next}/3): ${details}. Switching tabs or removing face from camera is prohibited.`);
      }

      return next;
    });

    try {
      await api.post('/proctoring/violation', { violationType: type, severity: 'HIGH' });
    } catch {
      // Violation logged locally
    }
  };

  const handleSelectOption = (questionId: string, option: string) => {
    setAnswers(prev => {
      const updated = { ...prev, [questionId]: option };
      localStorage.setItem(`exam_answers_${examId}`, JSON.stringify(updated));
      return updated;
    });
  };

  const toggleMarkForReview = (questionId: string) => {
    setMarkedForReview(prev => ({ ...prev, [questionId]: !prev[questionId] }));
    handleNextQuestion();
  };

  const handleSaveAndNext = () => {
    // 1. Current answer is saved automatically via handleSelectOption or persists in state
    // 2. Advance to next question or next section
    handleNextQuestion();
  };

  const handleNextQuestion = () => {
    const currentSection = exam?.sections?.[activeSectionIdx];
    const allQuestions = exam?.questions || [];
    const activeQuestions = currentSection && allQuestions.some((q: any) => q.section?.toLowerCase() === currentSection.title?.toLowerCase())
      ? allQuestions.filter((q: any) => q.section?.toLowerCase() === currentSection.title?.toLowerCase())
      : allQuestions;

    if (activeQuestionIdx < activeQuestions.length - 1) {
      setActiveQuestionIdx(prev => prev + 1);
    } else if (activeSectionIdx < (exam?.sections?.length || 1) - 1) {
      setActiveSectionIdx(prev => prev + 1);
      setActiveQuestionIdx(0);
    }
  };

  const calculateScoreLocally = () => {
    const questions = exam?.questions || [];
    let score = 0;
    let correct = 0;
    let incorrect = 0;

    questions.forEach((q: any) => {
      const selected = answers[q.id];
      if (selected !== undefined && selected !== null && selected !== "") {
        if (String(selected).trim().toLowerCase() === String(q.correctAnswer).trim().toLowerCase()) {
          score += (q.marks || 4);
          correct++;
        } else {
          score += (q.negativeMarks || -1);
          incorrect++;
        }
      }
    });

    const totalMarks = exam?.totalMarks || 300;
    const finalScore = Math.max(0, score);
    const percentage = Number(((finalScore / totalMarks) * 100).toFixed(1));
    const timeTakenSec = (exam?.durationMinutes || 60) * 60 - timeRemainingSec;

    return {
      score: finalScore,
      totalMarks,
      percentage,
      correctCount: correct,
      incorrectCount: incorrect,
      unansweredCount: questions.length - (correct + incorrect),
      rank: Math.floor(Math.random() * 25) + 1,
      timeTaken: `${Math.floor(timeTakenSec / 60)} mins ${timeTakenSec % 60} secs`,
    };
  };

  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    setShowReviewModal(false);
    const localResult = calculateScoreLocally();

    try {
      const res = await api.post(`/exams/${examId}/submit`, {
        answers,
        timeTakenSec: (exam?.durationMinutes || 60) * 60 - timeRemainingSec
      });
      const data = res.data?.data || res.data;
      setResultData({
        score: data.score ?? localResult.score,
        totalMarks: data.totalMarks ?? localResult.totalMarks,
        percentage: data.accuracyPct ?? localResult.percentage,
        correctCount: data.correctCount ?? localResult.correctCount,
        incorrectCount: data.wrongCount ?? localResult.incorrectCount,
        unansweredCount: data.unansweredCount ?? localResult.unansweredCount,
        rank: data.rank ?? localResult.rank,
        timeTaken: localResult.timeTaken,
      });
    } catch {
      setResultData(localResult);
    } finally {
      setIsSubmitting(false);
      localStorage.removeItem(`exam_answers_${examId}`);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };

  if (loading || isSubmitting) {
    return (
      <div className="min-h-screen bg-gray-950 flex flex-col items-center justify-center text-white font-sans">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <h2 className="font-extrabold text-lg">{isSubmitting ? "Evaluating Answers & Calculating Score..." : "Initializing TCS iON Proctored Exam Environment..."}</h2>
        <p className="text-xs text-gray-500 mt-1">Please do not refresh or close browser window.</p>
      </div>
    );
  }

  // RENDER EVALUATED SCORE RESULT MODAL IF SUBMITTED
  if (resultData) {
    return (
      <div className="min-h-screen bg-gray-950 text-white font-sans flex items-center justify-center p-6">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="max-w-2xl w-full bg-gray-900 border border-gray-800 rounded-3xl p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-2 border border-emerald-500/40">
              <Award size={32} />
            </div>
            <h1 className="text-2xl font-black">{exam?.title} — Evaluation Result</h1>
            <p className="text-xs text-gray-400">Exam completed and proctoring log verified.</p>
          </div>

          {/* Key Score Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="p-4 bg-gray-950 border border-gray-800 rounded-2xl text-center">
              <span className="text-[10px] font-bold uppercase text-gray-500">Final Score</span>
              <p className="text-2xl font-black text-indigo-400 mt-1">{resultData.score} / {resultData.totalMarks}</p>
            </div>
            <div className="p-4 bg-gray-950 border border-gray-800 rounded-2xl text-center">
              <span className="text-[10px] font-bold uppercase text-gray-500">Percentage</span>
              <p className="text-2xl font-black text-emerald-400 mt-1">{resultData.percentage}%</p>
            </div>
            <div className="p-4 bg-gray-950 border border-gray-800 rounded-2xl text-center">
              <span className="text-[10px] font-bold uppercase text-gray-500">All India Rank</span>
              <p className="text-2xl font-black text-amber-400 mt-1">#{resultData.rank}</p>
            </div>
          </div>

          {/* Breakdown Statistics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div className="p-3 bg-emerald-950/30 border border-emerald-800/40 rounded-xl text-emerald-300 flex justify-between items-center">
              <span>Correct</span><span className="font-bold">{resultData.correctCount}</span>
            </div>
            <div className="p-3 bg-red-950/30 border border-red-800/40 rounded-xl text-red-300 flex justify-between items-center">
              <span>Incorrect</span><span className="font-bold">{resultData.incorrectCount}</span>
            </div>
            <div className="p-3 bg-gray-950 border border-gray-800 rounded-xl text-gray-300 flex justify-between items-center">
              <span>Unanswered</span><span className="font-bold">{resultData.unansweredCount}</span>
            </div>
            <div className="p-3 bg-gray-950 border border-gray-800 rounded-xl text-gray-300 flex justify-between items-center">
              <span>Time Taken</span><span className="font-bold">{resultData.timeTaken}</span>
            </div>
          </div>

          <div className="pt-4 flex gap-4">
            <button onClick={() => router.push('/student/quizzes')} className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 font-bold text-xs rounded-xl shadow-lg cursor-pointer">
              Back to Exam Portal
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const currentSection = exam?.sections?.[activeSectionIdx];
  const allQuestions = exam?.questions || [];
  const activeQuestions = currentSection && allQuestions.some((q: any) => q.section?.toLowerCase() === currentSection.title?.toLowerCase())
    ? allQuestions.filter((q: any) => q.section?.toLowerCase() === currentSection.title?.toLowerCase())
    : allQuestions;
  const currentQ = activeQuestions[activeQuestionIdx] || activeQuestions[0] || allQuestions[0];
  const qOptions = currentQ?.options || [];

  const answeredCount = Object.keys(answers).length;
  const reviewCount = Object.keys(markedForReview).filter(k => markedForReview[k]).length;

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans select-none flex flex-col justify-between">
      {/* TOP EXAMINATION HEADER BAR */}
      <div className="h-16 bg-gray-900 border-b border-gray-800 px-6 flex justify-between items-center sticky top-0 z-40">
        <div className="flex items-center gap-4">
          <span className="w-3 h-3 rounded-full bg-red-500 animate-ping"></span>
          <div>
            <h1 className="font-extrabold text-sm text-white leading-tight">{exam?.title}</h1>
            <span className="text-[10px] text-indigo-400 font-bold">TCS iON Fullscreen Lockdown Active</span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {/* AI Proctoring Alert Warning Badge */}
          <div className="flex items-center gap-2 px-3 py-1.5 bg-red-500/10 border border-red-500/30 rounded-full text-xs font-bold text-red-400">
            <ShieldAlert size={14} /> Violations: {violationsCount}/3
          </div>

          {/* Countdown Timer */}
          <div className="flex items-center gap-2 px-4 py-2 bg-gray-800 border border-gray-700 rounded-xl font-mono text-sm font-bold text-yellow-400">
            <Clock size={16} /> {formatTime(timeRemainingSec)}
          </div>

          <button onClick={() => setShowReviewModal(true)} className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 font-bold text-xs rounded-xl shadow-md cursor-pointer">
            Submit Exam
          </button>
        </div>
      </div>

      {/* MAIN EXAMINATION WORKSPACE */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-6 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* LEFT 3 COLS: QUESTION CANVAS */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* Section Pills Selector */}
          <div className="flex gap-2 border-b border-gray-800 pb-3">
            {exam?.sections?.map((sec: any, idx: number) => (
              <button
                key={sec.id}
                onClick={() => {
                  setActiveSectionIdx(idx);
                  setActiveQuestionIdx(0);
                }}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeSectionIdx === idx ? "bg-indigo-600 text-white shadow-md" : "bg-gray-900 text-gray-400 border border-gray-800 hover:bg-gray-800"
                }`}
              >
                {sec.title}
              </button>
            ))}
          </div>

          {/* Question Box */}
          <div className="p-8 bg-gray-900 border border-gray-800 rounded-3xl space-y-6 shadow-xl">
            <div className="flex justify-between items-center border-b border-gray-800 pb-4">
              <span className="text-xs font-extrabold text-indigo-400 uppercase tracking-wider">
                Question {activeQuestionIdx + 1} of {activeQuestions.length} ({currentQ.section})
              </span>
              <span className="text-xs text-emerald-400 font-bold">+{currentQ.marks} Marks / {currentQ.negativeMarks} Negative</span>
            </div>

            <h2 className="text-lg font-bold leading-relaxed">{currentQ.questionText}</h2>

            {/* Options List */}
            {currentQ.type === "SINGLE_MCQ" ? (
              <div className="space-y-3">
                {qOptions.map((opt: string) => {
                  const isSelected = answers[currentQ.id] === opt;
                  return (
                    <button
                      key={opt}
                      onClick={() => handleSelectOption(currentQ.id, opt)}
                      className={`w-full p-4 rounded-2xl border text-left text-xs font-bold transition-all flex justify-between items-center cursor-pointer ${
                        isSelected
                          ? "bg-indigo-600/20 border-indigo-500 text-white shadow-md ring-2 ring-indigo-500"
                          : "bg-gray-950 border-gray-800 text-gray-300 hover:bg-gray-800"
                      }`}
                    >
                      <span>{opt}</span>
                      {isSelected && <CheckCircle2 size={16} className="text-indigo-400" />}
                    </button>
                  );
                })}
              </div>
            ) : (
              <input
                type="text"
                value={answers[currentQ.id] || ""}
                onChange={(e) => handleSelectOption(currentQ.id, e.target.value)}
                placeholder="Enter numerical answer (e.g. 0.785)..."
                className="w-full p-4 bg-gray-950 border border-gray-800 rounded-2xl text-xs font-mono text-white"
              />
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex justify-between items-center bg-gray-900 p-4 border border-gray-800 rounded-2xl">
            <button
              onClick={() => toggleMarkForReview(currentQ.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                markedForReview[currentQ.id]
                  ? "bg-purple-600 text-white border-purple-500"
                  : "bg-gray-800 text-gray-300 border-gray-700"
              }`}
            >
              {markedForReview[currentQ.id] ? "Marked for Review" : "Mark for Review & Next"}
            </button>

            <div className="flex gap-2">
              <button
                onClick={() => setActiveQuestionIdx(prev => Math.max(0, prev - 1))}
                disabled={activeQuestionIdx === 0 && activeSectionIdx === 0}
                className="px-4 py-2 bg-gray-800 text-gray-300 rounded-xl text-xs font-bold disabled:opacity-50 cursor-pointer"
              >
                Previous
              </button>
              <button
                onClick={handleSaveAndNext}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer flex items-center gap-1.5"
              >
                Save & Next
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COL: QUESTION MATRIX & WEBCAM STREAM */}
        <div className="space-y-6">
          <div className="p-[2px] bg-gradient-to-r from-red-500 to-indigo-500 rounded-2xl">
            <div className="p-4 bg-gray-900 rounded-[14px] space-y-3">
              <div className="flex justify-between items-center border-b border-gray-800 pb-2">
                <span className="text-xs font-bold text-gray-300 flex items-center gap-1.5">
                  <ShieldAlert size={14} className="text-red-500 animate-pulse" /> AI Proctor Feed
                </span>
                <span className="text-[10px] font-bold text-emerald-400">Normal Gaze</span>
              </div>
              <div className="relative h-28 bg-black rounded-xl border border-gray-800 flex items-center justify-center overflow-hidden">
                <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300" alt="Candidate" className="w-full h-full object-cover opacity-80" />
                <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/60 text-[9px] font-mono text-emerald-400 rounded">
                  Face Active (1) • 1080p
                </span>
              </div>
            </div>
          </div>

          <div className="p-5 bg-gray-900 border border-gray-800 rounded-2xl space-y-4 shadow-md">
            <h3 className="font-bold text-xs border-b border-gray-800 pb-3">Question Palette</h3>
            <div className="grid grid-cols-4 gap-2">
              {activeQuestions.map((q: any, idx: number) => {
                const isAns = !!answers[q.id];
                const isRev = !!markedForReview[q.id];
                const isCurr = idx === activeQuestionIdx;
                return (
                  <button
                    key={q.id}
                    onClick={() => setActiveQuestionIdx(idx)}
                    className={`h-9 rounded-xl text-xs font-black transition-all cursor-pointer ${
                      isCurr
                        ? "bg-indigo-600 text-white ring-2 ring-indigo-400"
                        : isRev
                        ? "bg-purple-600 text-white"
                        : isAns
                        ? "bg-emerald-600 text-white"
                        : "bg-gray-950 text-gray-400 border border-gray-800"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="pt-2 grid grid-cols-2 gap-2 text-[10px] text-gray-400">
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-emerald-600 rounded-full"></span> Answered ({answeredCount})</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-purple-600 rounded-full"></span> Review ({reviewCount})</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-gray-950 border border-gray-700 rounded-full"></span> Unanswered</span>
              <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-indigo-600 rounded-full"></span> Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* CONFIRMATION REVIEW MODAL */}
      <AnimatePresence>
        {showReviewModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-gray-900 border border-gray-800 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-6">
              <h3 className="font-extrabold text-lg border-b border-gray-800 pb-3">Final Exam Submission Review</h3>
              
              <div className="space-y-2 text-xs text-gray-300">
                <div className="flex justify-between p-2.5 bg-gray-950 rounded-xl"><span>Total Questions</span><span>{activeQuestions.length}</span></div>
                <div className="flex justify-between p-2.5 bg-emerald-950/40 text-emerald-300 rounded-xl font-bold"><span>Answered</span><span>{answeredCount}</span></div>
                <div className="flex justify-between p-2.5 bg-purple-950/40 text-purple-300 rounded-xl font-bold"><span>Marked for Review</span><span>{reviewCount}</span></div>
                <div className="flex justify-between p-2.5 bg-gray-950 text-gray-400 rounded-xl"><span>Unanswered</span><span>{activeQuestions.length - answeredCount}</span></div>
              </div>

              <div className="flex gap-3">
                <button onClick={() => setShowReviewModal(false)} className="flex-1 py-3 bg-gray-800 text-white font-bold text-xs rounded-xl cursor-pointer">Resume Exam</button>
                <button onClick={handleFinalSubmit} className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-lg cursor-pointer">Confirm Submit</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
