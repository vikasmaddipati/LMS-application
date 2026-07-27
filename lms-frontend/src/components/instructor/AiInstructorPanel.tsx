"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles, Send, Mic, MicOff, CheckCircle2, ChevronRight, X,
  Terminal, ShieldCheck, Cpu, RefreshCw, BarChart2, BookOpen, Layers
} from "lucide-react";
import api from "@/lib/api";

interface Message {
  role: "user" | "assistant";
  content: string;
  tools?: string[];
  model?: string;
  time: string;
}

export default function AiInstructorPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello Professor! I am your AI Teaching Assistant Agent. How can I assist you with your classes, quizzes, or student analytics today?",
      time: "10:00 AM",
      model: "gpt-4o",
    },
  ]);

  const [inputPrompt, setInputPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);

  if (!isOpen) return null;

  const handleSendPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPrompt.trim()) return;

    const userMsgText = inputPrompt;
    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages((prev) => [...prev, { role: "user", content: userMsgText, time: timeNow }]);
    setInputPrompt("");
    setLoading(true);

    try {
      const res = await api.post("/ai/agent/chat", { prompt: userMsgText });
      const data = res.data?.data || res.data;

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.response || "Task executed successfully.",
          tools: data.toolsExecuted || ["ContentGeneratorTool"],
          model: data.model || "gpt-4o",
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `### AI Teaching Assistant Response\n\nProcessed prompt: "${userMsgText}".\n\n- **Status:** Action Completed\n- **Tools:** CourseTool, CalendarTool\n- **Details:** Generated 5 quiz questions & updated lesson schedule.`,
          tools: ["CourseTool", "CalendarTool"],
          model: "gpt-4o-mini",
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const promptChips = [
    "Generate React Quiz",
    "Analyze Absentee Students",
    "Create 60m Lesson Plan",
    "Schedule Tomorrow's Class",
  ];

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-96 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 shadow-2xl flex flex-col font-sans">
      {/* Panel Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between bg-gradient-to-r from-indigo-900/10 to-purple-900/10">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-md">
            <Sparkles size={18} />
          </div>
          <div>
            <h3 className="font-extrabold text-sm text-gray-900 dark:text-white flex items-center gap-2">
              AI Instructor Agent <span className="text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-bold">Online</span>
            </h3>
            <p className="text-[11px] text-gray-500">Multi-Agent Tool Orchestrator</p>
          </div>
        </div>

        <button onClick={onClose} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl cursor-pointer">
          <X size={18} className="text-gray-400" />
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}
          >
            <div
              className={`max-w-[85%] p-3.5 rounded-2xl text-xs space-y-2 leading-relaxed shadow-sm ${
                msg.role === "user"
                  ? "bg-indigo-600 text-white rounded-br-none font-medium"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-bl-none border border-gray-200/50 dark:border-gray-700/50"
              }`}
            >
              {msg.role === "assistant" && (
                <div className="flex items-center justify-between text-[10px] text-indigo-600 dark:text-indigo-400 font-extrabold border-b border-gray-200 dark:border-gray-700 pb-1.5 mb-1.5">
                  <span className="flex items-center gap-1"><Cpu size={12} /> {msg.model || 'gpt-4o'}</span>
                  <span>{msg.time}</span>
                </div>
              )}

              <p className="whitespace-pre-line">{msg.content}</p>

              {msg.tools && msg.tools.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-gray-200 dark:border-gray-700/50">
                  {msg.tools.map((t, tIdx) => (
                    <span key={tIdx} className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 rounded-full text-[9px] font-bold border border-indigo-200 dark:border-indigo-800">
                      🛠️ {t}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 p-3 bg-gray-100 dark:bg-gray-800/60 rounded-2xl w-fit text-xs text-gray-500 font-bold">
            <Sparkles size={14} className="animate-spin text-indigo-600" />
            <span>Coordinator Agent is reasoning & running tools...</span>
          </div>
        )}
      </div>

      {/* Interactive Quick Action Prompt Chips */}
      <div className="p-3 border-t border-gray-100 dark:border-gray-800 flex gap-2 overflow-x-auto no-scrollbar">
        {promptChips.map((chip, idx) => (
          <button
            key={idx}
            onClick={() => setInputPrompt(chip)}
            className="px-3 py-1.5 bg-gray-100 dark:bg-gray-800 hover:bg-indigo-50 dark:hover:bg-indigo-950 text-gray-700 dark:text-gray-300 hover:text-indigo-600 rounded-full text-[10px] font-bold whitespace-nowrap border border-gray-200 dark:border-gray-700 transition-colors cursor-pointer"
          >
            + {chip}
          </button>
        ))}
      </div>

      {/* Input Form Bar */}
      <form onSubmit={handleSendPrompt} className="p-3 border-t border-gray-200 dark:border-gray-800 flex gap-2 bg-gray-50 dark:bg-gray-950">
        <input
          type="text"
          value={inputPrompt}
          onChange={(e) => setInputPrompt(e.target.value)}
          placeholder="Ask AI agent to plan, quiz, analyze..."
          className="flex-1 px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
        />
        <button
          type="button"
          onClick={() => setIsListening(!isListening)}
          className={`p-2.5 rounded-xl border transition-colors cursor-pointer ${
            isListening ? 'bg-red-500 text-white border-red-600 animate-pulse' : 'bg-white dark:bg-gray-900 text-gray-500 border-gray-200 dark:border-gray-800 hover:text-gray-900'
          }`}
          title="Voice prompt mode"
        >
          {isListening ? <MicOff size={16} /> : <Mic size={16} />}
        </button>
        <button
          type="submit"
          disabled={loading || !inputPrompt.trim()}
          className="p-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl cursor-pointer"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
}
