"use client";
import React, { useState } from "react";
import { Sparkles, Send, BookOpen, Clock, Target, ArrowRight, BrainCircuit, User } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AiAssistantPage() {
  const [prompt, setPrompt] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<{ id: string; role: 'user' | 'ai'; content: string }[]>([]);

  const suggestions = [
    { icon: <BookOpen size={18} />, text: "Summarize the key points of 'System Design: Scaling'" },
    { icon: <Target size={18} />, text: "Create a 3-day study plan for my React Exam" },
    { icon: <BrainCircuit size={18} />, text: "Test my knowledge on TypeScript Generics" },
    { icon: <Clock size={18} />, text: "What did I miss while I was away last week?" }
  ];

  const handleSend = async (text: string) => {
    if (!text.trim()) return;
    const userMsg = { id: Date.now().toString(), role: 'user' as const, content: text };
    setMessages(prev => [...prev, userMsg]);
    setPrompt("");
    setIsTyping(true);

    // Simulate API Call to our new MySQL RAG Backend
    setTimeout(() => {
      const aiMsg = { 
        id: (Date.now() + 1).toString(), 
        role: 'ai' as const, 
        content: `Based on your course materials, the architecture avoids Redis and relies exclusively on MySQL for state persistence to adhere to constraints. You asked: "${text}". Let me know if you need deeper clarification!`
      };
      setMessages(prev => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1200);
  };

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
        
        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-20 h-20 rounded-2xl bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 flex items-center justify-center mb-6 animate-bounce-slow">
                <Sparkles size={40} />
              </div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">How can I help you learn today?</h2>
              <p className="text-gray-500 max-w-md mb-12">I can answer questions based on your course materials, generate practice quizzes, or help you plan your study schedule.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl">
                {suggestions.map((s, i) => (
                  <button 
                    key={i} 
                    onClick={() => handleSend(s.text)}
                    className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 hover:bg-gray-100 dark:hover:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl transition-all group text-left"
                  >
                    <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                      <div className="text-indigo-500">{s.icon}</div>
                      <span className="text-sm font-medium">{s.text}</span>
                    </div>
                    <ArrowRight size={16} className="text-gray-400 group-hover:text-indigo-500 transition-colors opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <AnimatePresence>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex gap-4 max-w-[80%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-indigo-100 text-indigo-600' : 'bg-gradient-to-br from-indigo-500 to-purple-500 text-white'}`}>
                    {msg.role === 'user' ? <User size={16} /> : <Sparkles size={16} />}
                  </div>
                  <div className={`p-4 rounded-2xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-tl-none'}`}>
                    {msg.content}
                  </div>
                </motion.div>
              ))}
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-4 max-w-[80%]"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white">
                    <Sparkles size={16} />
                  </div>
                  <div className="p-4 rounded-2xl bg-gray-100 dark:bg-gray-700 rounded-tl-none flex gap-1 items-center">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          )}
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
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend(prompt);
                  }
                }}
                className="flex-1 bg-transparent resize-none py-2 px-2 focus:outline-none text-gray-900 dark:text-white max-h-32 min-h-[44px]"
              ></textarea>
              <button 
                onClick={() => handleSend(prompt)}
                disabled={isTyping || prompt.length === 0}
                className={`p-3 rounded-lg flex items-center justify-center transition-all ${prompt.length > 0 && !isTyping ? 'bg-indigo-600 text-white shadow-md hover:bg-indigo-700' : 'bg-gray-100 dark:bg-gray-800 text-gray-400'}`}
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
