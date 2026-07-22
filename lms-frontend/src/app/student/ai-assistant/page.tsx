"use client";
import React, { useState } from "react";
import { Sparkles, Send, BookOpen, Clock, Target, ArrowRight, BrainCircuit } from "lucide-react";

export default function AiAssistantPage() {
  const [prompt, setPrompt] = useState("");

  const suggestions = [
    { icon: <BookOpen size={18} />, text: "Summarize the key points of 'System Design: Scaling'" },
    { icon: <Target size={18} />, text: "Create a 3-day study plan for my React Exam" },
    { icon: <BrainCircuit size={18} />, text: "Test my knowledge on TypeScript Generics" },
    { icon: <Clock size={18} />, text: "What did I miss while I was away last week?" }
  ];

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-8rem)] min-h-[600px] flex flex-col pb-12">
      <div className="flex items-center gap-3 mb-6 shrink-0">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white shadow-lg">
          <Sparkles size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">AI Learning Assistant</h1>
          <p className="text-gray-500 text-sm">Your personal tutor, powered by your curriculum.</p>
        </div>
      </div>

      <div className="flex-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm flex flex-col overflow-hidden relative">
        
        {/* Welcome / Empty State */}
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center overflow-y-auto">
          <div className="w-20 h-20 rounded-2xl bg-primary-100 dark:bg-primary-900/30 text-primary-600 flex items-center justify-center mb-6 animate-bounce-slow">
            <Sparkles size={40} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">How can I help you learn today, John?</h2>
          <p className="text-gray-500 max-w-md mb-12">I can answer questions based on your course materials, generate practice quizzes, or help you plan your study schedule.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl">
            {suggestions.map((s, i) => (
              <button key={i} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 hover:bg-gray-100 dark:hover:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl transition-all group text-left">
                <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                  <div className="text-primary-500">{s.icon}</div>
                  <span className="text-sm font-medium">{s.text}</span>
                </div>
                <ArrowRight size={16} className="text-gray-400 group-hover:text-primary-500 transition-colors opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0" />
              </button>
            ))}
          </div>
        </div>

        {/* Input Area */}
        <div className="p-6 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700/50 shrink-0">
          <div className="max-w-3xl mx-auto relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-500"></div>
            <div className="relative flex items-end gap-3 bg-white dark:bg-gray-900 rounded-xl p-3 border border-gray-200 dark:border-gray-700 shadow-sm">
              <textarea 
                rows={1}
                placeholder="Ask your AI Tutor anything..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="flex-1 bg-transparent resize-none py-2 px-2 focus:outline-none text-gray-900 dark:text-white max-h-32 min-h-[44px]"
              ></textarea>
              <button 
                className={`p-3 rounded-lg flex items-center justify-center transition-all ${prompt.length > 0 ? 'bg-primary-600 text-white shadow-md hover:bg-primary-700' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}
              >
                <Send size={20} />
              </button>
            </div>
            <p className="text-center text-xs text-gray-400 mt-3 font-medium">AI can make mistakes. Always verify information with your course materials.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
