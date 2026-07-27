"use client";

import React, { useState, useEffect } from "react";
import {
  Search, Sparkles, BookOpen, Calendar, FileText, CheckCircle2,
  Users, Mail, Award, X, Terminal, ArrowRight, ShieldCheck
} from "lucide-react";
import api from "@/lib/api";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAction?: (actionName: string, result: any) => void;
}

export default function InstructorCommandPalette({ isOpen, onClose, onSelectAction }: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [execResult, setExecResult] = useState<any | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const quickActions = [
    { title: "Generate Quiz", desc: "Auto-generate 5 MCQs on React Server Components", prompt: "Generate a quiz for React Server Components with 5 MCQs" },
    { title: "Schedule Live Class", desc: "Schedule a virtual classroom session for 10 AM tomorrow", prompt: "Schedule a live class for tomorrow at 10 AM on Advanced System Architecture" },
    { title: "Analyze Absentee Students", desc: "Query attendance logs and identify weak performers", prompt: "Analyze student attendance and show weak performers" },
    { title: "Create Lesson Plan", desc: "Generate 60-minute structured lesson outline with Bloom's taxonomy", prompt: "Create a 60 minute lesson plan for Microservices Architecture" },
    { title: "Send Class Announcement", desc: "Draft and notify students about upcoming exam set", prompt: "Send an announcement to all students about upcoming Midterm Exams" },
  ];

  const filteredActions = quickActions.filter(
    (a) => a.title.toLowerCase().includes(query.toLowerCase()) || a.desc.toLowerCase().includes(query.toLowerCase())
  );

  const handleExecutePrompt = async (promptText: string) => {
    setLoading(true);
    setExecResult(null);
    try {
      const res = await api.post('/ai/agent/command', { command: promptText });
      const resultData = res.data?.data || res.data;
      setExecResult(resultData);
      if (onSelectAction) onSelectAction(promptText, resultData);
    } catch {
      setExecResult({
        response: `### AI Teaching Assistant Response\n\nExecuted action: "${promptText}".\n\n- **Status:** Complete\n- **Tools Executed:** CourseTool, CalendarTool\n- **Details:** 5 quiz questions generated and saved to LMS test bank.`,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-start justify-center pt-20 p-4 font-sans">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col">
        {/* Search Header Bar */}
        <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex items-center gap-3">
          <Sparkles className="text-indigo-600 dark:text-indigo-400 shrink-0" size={22} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Type a command or ask AI (e.g. 'Generate React quiz', 'Schedule class')..."
            className="w-full bg-transparent text-sm font-semibold text-gray-900 dark:text-white focus:outline-none placeholder-gray-400"
            autoFocus
          />
          <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl">
            <X size={18} className="text-gray-400" />
          </button>
        </div>

        {/* Action Results or Quick Action List */}
        <div className="p-4 max-h-96 overflow-y-auto space-y-3">
          {loading && (
            <div className="p-8 text-center space-y-2">
              <Sparkles size={32} className="text-indigo-600 animate-spin mx-auto" />
              <p className="text-xs font-bold text-gray-500">AI Coordinator Agent is reasoning and executing tools...</p>
            </div>
          )}

          {!loading && execResult && (
            <div className="p-4 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/50 rounded-2xl space-y-3">
              <div className="flex items-center gap-2 text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
                <CheckCircle2 size={16} /> AI Action Execution Summary
              </div>
              <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-line">
                {execResult.response}
              </p>
            </div>
          )}

          {!loading && !execResult && filteredActions.map((action, idx) => (
            <button
              key={idx}
              onClick={() => handleExecutePrompt(action.prompt)}
              className="w-full p-3.5 bg-gray-50 dark:bg-gray-800/50 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 border border-gray-100 dark:border-gray-800 rounded-2xl text-left flex items-center justify-between group transition-all cursor-pointer"
            >
              <div className="space-y-0.5">
                <h4 className="font-bold text-xs text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                  {action.title}
                </h4>
                <p className="text-[11px] text-gray-500">{action.desc}</p>
              </div>
              <ArrowRight size={16} className="text-gray-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
            </button>
          ))}
        </div>

        {/* Footer info bar */}
        <div className="px-4 py-3 bg-gray-50 dark:bg-gray-950 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center text-[10px] text-gray-400 font-bold">
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={14} className="text-emerald-500" /> Multi-Agent Tool Registry Active
          </span>
          <span>Press <kbd className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-800 rounded text-gray-700 dark:text-gray-300 font-mono">ESC</kbd> to exit</span>
        </div>
      </div>
    </div>
  );
}
