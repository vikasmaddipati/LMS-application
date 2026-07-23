'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Clock, ChevronRight, ChevronLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { useParams, useRouter } from 'next/navigation';
import { examApi } from '@/lib/exam-api';

export default function HighStakesExamPlayer() {
  const params = useParams();
  const router = useRouter();
  const attemptId = params.id as string;

  const [activeQuestionIdx, setActiveQuestionIdx] = useState(0);
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [timeRemaining, setTimeRemaining] = useState(3600);
  const [warnings, setWarnings] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<any[]>([]);

  // Fetch attempt state & questions on load
  useEffect(() => {
    async function init() {
      try {
        const stateRes = await examApi.getState(attemptId);
        const state = stateRes.data?.data || stateRes.data;
        if (state?.selections) {
          setSelections(state.selections);
        }
      } catch (err) {
        console.error("Failed to restore exam state", err);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [attemptId]);

  // Tab-switching detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setWarnings((prev) => {
          const newWarnings = prev + 1;
          if (newWarnings >= 3) {
            alert('Exam Terminated due to multiple tab-switching violations.');
            handleForceSubmit();
          } else {
            alert(`Warning ${newWarnings}/3: Tab switching is strictly prohibited!`);
          }
          return newWarnings;
        });
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  // Timer countdown
  useEffect(() => {
    if (timeRemaining <= 0) {
      handleForceSubmit();
      return;
    }
    const timer = setInterval(() => setTimeRemaining((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeRemaining]);

  const syncState = useCallback(async (currentSelections: Record<string, string>) => {
    try {
      await examApi.syncState(attemptId, {
        selections: currentSelections,
        timeRemainingSeconds: timeRemaining,
      });
    } catch (error) {
      console.error('Failed to sync state to MySQL', error);
    }
  }, [attemptId, timeRemaining]);

  const handleSelectOption = (questionId: string, option: string) => {
    const newSelections = { ...selections, [questionId]: option };
    setSelections(newSelections);
    syncState(newSelections);
  };

  const handleForceSubmit = async () => {
    setIsSubmitting(true);
    try {
      await examApi.submit(attemptId, selections);
    } catch (err) {
      console.error("Failed to submit exam", err);
    } finally {
      router.push(`/student/quizzes`);
    }
  };

  // Fallback demo questions if dynamic array is empty
  const activeQuestions = questions.length > 0 ? questions : [
    { id: 'q1', questionText: 'Which architecture is used for this LMS system?', options: ['Microservices', 'Modular Monolith', 'Serverless', 'SOA'] },
    { id: 'q2', questionText: 'Which database provider is used in this environment?', options: ['MongoDB', 'Cassandra', 'MySQL', 'PostgreSQL'] },
    { id: 'q3', questionText: 'Which state management library handles API queries on the frontend?', options: ['Redux', 'TanStack Query', 'Zustand', 'Context API'] },
  ];

  const currentQ = activeQuestions[activeQuestionIdx] || activeQuestions[0];
  const qOptions = Array.isArray(currentQ.options) ? currentQ.options : ['Option A', 'Option B', 'Option C', 'Option D'];

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading || isSubmitting) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent" />
          <h2 className="text-xl font-bold">{isSubmitting ? "Submitting Exam..." : "Initializing Secure Exam Environment..."}</h2>
          <p className="text-slate-400">Please do not close or refresh this tab.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-indigo-500/30">
      
      {/* Header Panel */}
      <header className="sticky top-0 z-50 bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/20">
            EX
          </div>
          <div>
            <h1 className="font-bold text-white tracking-tight">Active Assessment Attempt</h1>
            <p className="text-xs text-slate-400">Proctoring Active • Auto-Syncing State to MySQL</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {warnings > 0 && (
            <div className="flex items-center gap-2 text-red-400 bg-red-400/10 px-3 py-1.5 rounded-full text-sm font-medium border border-red-400/20">
              <AlertTriangle className="w-4 h-4" />
              Warnings: {warnings}/3
            </div>
          )}
          <div className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-lg font-bold ${timeRemaining < 300 ? 'text-red-400 bg-red-400/10' : 'text-slate-200 bg-slate-800'}`}>
            <Clock className="w-5 h-5" />
            {formatTime(timeRemaining)}
          </div>
          <button 
            onClick={handleForceSubmit}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg transition-colors shadow-lg shadow-indigo-500/20"
          >
            Submit Exam
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Column: Question Area */}
        <div className="lg:col-span-3 space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeQuestionIdx}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-xl"
            >
              <div className="flex items-center justify-between mb-6">
                <span className="text-sm font-semibold text-indigo-400 uppercase tracking-wider">
                  Question {activeQuestionIdx + 1} of {activeQuestions.length}
                </span>
                <span className="text-xs font-medium bg-slate-800 text-slate-400 px-2 py-1 rounded">
                  ID: {currentQ.id}
                </span>
              </div>
              
              <h2 className="text-2xl font-medium text-white mb-8 leading-relaxed">
                {currentQ.questionText || currentQ.text}
              </h2>

              <div className="space-y-3">
                {qOptions.map((option: string, idx: number) => {
                  const isSelected = selections[currentQ.id] === option;
                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelectOption(currentQ.id, option)}
                      className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between ${
                        isSelected 
                          ? 'bg-indigo-600/10 border-indigo-500 text-indigo-300 shadow-[inset_0_0_20px_rgba(99,102,241,0.1)]' 
                          : 'bg-slate-950/50 border-slate-800 hover:border-slate-700 text-slate-300 hover:bg-slate-800/50'
                      }`}
                    >
                      <span className="flex items-center gap-4">
                        <span className={`flex items-center justify-center w-8 h-8 rounded-lg text-sm font-bold ${
                          isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {String.fromCharCode(65 + idx)}
                        </span>
                        {option}
                      </span>
                      {isSelected && <CheckCircle2 className="w-5 h-5 text-indigo-500" />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-between bg-slate-900 p-4 rounded-xl border border-slate-800">
            <button
              onClick={() => {
                setActiveQuestionIdx(prev => Math.max(0, prev - 1));
              }}
              disabled={activeQuestionIdx === 0}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-300 hover:text-white disabled:opacity-50 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> Previous
            </button>
            <button
              onClick={() => {
                setActiveQuestionIdx(prev => Math.min(activeQuestions.length - 1, prev + 1));
              }}
              disabled={activeQuestionIdx === activeQuestions.length - 1}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-300 hover:text-white disabled:opacity-50 transition-colors"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Column: Question Palette Matrix */}
        <div className="space-y-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl sticky top-24">
            <h3 className="font-semibold text-white mb-4">Question Matrix</h3>
            <div className="grid grid-cols-4 gap-2">
              {activeQuestions.map((q, idx) => {
                const isAttempted = !!selections[q.id];
                const isActive = idx === activeQuestionIdx;
                
                return (
                  <button
                    key={q.id}
                    onClick={() => {
                      setActiveQuestionIdx(idx);
                    }}
                    className={`h-10 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                        : isAttempted
                        ? 'bg-slate-800 border border-indigo-500/50 text-indigo-300'
                        : 'bg-slate-950 border border-slate-800 text-slate-500 hover:border-slate-700 hover:text-slate-300'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="mt-8 space-y-3 pt-6 border-t border-slate-800">
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <div className="w-3 h-3 rounded-sm bg-indigo-600" /> Current
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <div className="w-3 h-3 rounded-sm bg-slate-800 border border-indigo-500/50" /> Attempted
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-400">
                <div className="w-3 h-3 rounded-sm bg-slate-950 border border-slate-800" /> Unattempted
              </div>
            </div>
            
            <div className="mt-6 p-4 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs flex items-start gap-2 leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              State is actively synced to MySQL Backend. You can safely reload the page.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
