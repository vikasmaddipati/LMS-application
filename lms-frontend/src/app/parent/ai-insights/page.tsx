"use client";
import React, { useState, useRef, useEffect } from "react";
import { BrainCircuit, Sparkles, Send, Mic, TrendingUp, AlertTriangle, Lightbulb, BookOpen, Clock, Calendar, Loader2 } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

import BackButton from "@/components/ui/BackButton";
import api from "@/lib/api";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  content: string;
  isError?: boolean;
  time?: string;
  suggestions?: string[];
}

export default function AiInsightsPage() {
  const [chatInput, setChatInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-welcome",
      role: "assistant",
      content: "Good morning! I've analyzed your student's recent progress. How can I help you today? Here are some suggestions:",
      time: "09:00 AM",
      suggestions: [
        "Generate a weekend study plan for Physics",
        "Summarize teacher feedback from this week",
        "Explain her latest Math test results",
      ],
    },
    {
      id: "msg-sample-user",
      role: "user",
      content: "Can you explain her latest Math test results in simple terms?",
      time: "09:02 AM",
    },
    {
      id: "msg-sample-ai",
      role: "assistant",
      content: "Certainly. Your student scored **92/100 (A-)** on the recent Calculus evaluation.\n\n• **Strengths:** She perfectly answered all questions on Integrals and Limits.\n• **Weakness:** She lost 8 points primarily on Differential Equations word problems.\n\n**Recommendation:** She understands the core concepts well but struggles slightly with applying them to real-world scenarios. I recommend she reviews Chapter 4, specifically the application exercises.",
      time: "09:02 AM",
    },
  ]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking]);

  const handleSendMessage = async (textOverride?: string) => {
    const textToSend = (typeof textOverride === "string" ? textOverride : chatInput).trim();
    if (!textToSend || isThinking) return;

    const timeNow = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: textToSend,
      time: timeNow,
    };

    setMessages((prev) => [...prev, userMsg]);
    setChatInput("");
    setIsThinking(true);

    try {
      const res = await api.post("/users/parent/ai-chat", {
        message: textToSend,
      });
      const data = res.data?.data || res.data;
      const replyText = data.reply || data.message || "I've reviewed your request with the student's records.";

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          role: "assistant",
          content: replyText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err: any) {
      const status = err.response?.status;
      const backendMsg = err.response?.data?.message || err.response?.data?.error;
      const isUnconfigured =
        status === 503 ||
        err.response?.data?.code === "AI_PROVIDER_NOT_CONFIGURED" ||
        (typeof backendMsg === "string" && backendMsg.toLowerCase().includes("not configured"));

      const noticeText = isUnconfigured
        ? (backendMsg || "AI Copilot is currently offline: External AI provider (OpenAI / Gemini) credentials are not configured on this server. Please contact your system administrator to configure the external AI provider.")
        : (backendMsg || "AI Copilot is currently offline: Service is temporarily unavailable. Please try again shortly.");

      setMessages((prev) => [
        ...prev,
        {
          id: `ai-err-${Date.now()}`,
          role: "assistant",
          isError: true,
          content: noticeText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsThinking(false);
    }
  };

  const performanceData = [
    { week: 'W1', predicted: 85, actual: 85 },
    { week: 'W2', predicted: 86, actual: 88 },
    { week: 'W3', predicted: 87, actual: 87 },
    { week: 'W4', predicted: 89, actual: 91 },
    { week: 'W5', predicted: 91, actual: null },
    { week: 'W6', predicted: 92, actual: null },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <BackButton fallbackUrl="/parent" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1 flex items-center gap-3">
              <BrainCircuit className="text-blue-600" size={32} /> AI Parent Assistant
            </h1>
            <p className="text-gray-500">Your proactive enterprise intelligence platform for academic monitoring and predictions.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Sidebar - Insights & Predictions */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 shadow-sm text-white">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Sparkles size={20} /> Daily Briefing
              </h2>
            </div>
            <p className="text-blue-100 text-sm leading-relaxed mb-4">
              Your student is performing in the top bracket in STEM subjects. Machine learning models predict high confidence for upcoming evaluations based on study patterns and quiz completions.
            </p>
            <div className="flex gap-2">
              <span className="bg-white/20 px-2 py-1 rounded text-xs font-bold">Math Strong</span>
              <span className="bg-white/20 px-2 py-1 rounded text-xs font-bold">1 Homework Due</span>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <h2 className="text-sm font-bold text-gray-900 dark:text-white mb-4 uppercase tracking-wider flex items-center gap-2">
              <TrendingUp size={16} className="text-green-500" /> Trajectory Forecast
            </h2>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={performanceData}>
                  <defs>
                    <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="week" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                  <YAxis hide domain={[60, 100]} />
                  <Tooltip />
                  <Area type="monotone" dataKey="actual" stroke="#3b82f6" fillOpacity={1} fill="url(#colorActual)" strokeWidth={3} />
                  <Area type="monotone" dataKey="predicted" stroke="#8b5cf6" strokeDasharray="5 5" fillOpacity={1} fill="url(#colorPredicted)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex gap-4 mt-2 justify-center text-xs font-bold text-gray-500">
              <span className="flex items-center gap-1"><div className="w-2 h-2 bg-blue-500 rounded-full"></div> Actual</span>
              <span className="flex items-center gap-1"><div className="w-2 h-2 bg-purple-500 rounded-full"></div> Predicted</span>
            </div>
          </div>
          
          <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-100 dark:border-orange-900/30 rounded-2xl p-5 shadow-sm">
             <h2 className="text-sm font-bold text-orange-800 dark:text-orange-400 mb-2 flex items-center gap-2">
              <AlertTriangle size={16} /> Early Intervention Alert
            </h2>
            <p className="text-xs text-orange-700 dark:text-orange-300 leading-relaxed">
              Physics lab participation has decreased by 15% over the last two weeks. Recommending a check-in with Mr. Davis to ensure she isn't falling behind on practicals.
            </p>
          </div>
        </div>

        {/* Main Area - Chat Workspace */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm flex flex-col h-[600px] overflow-hidden">
          
          {/* Chat Header */}
          <div className="p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30 flex justify-between items-center">
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <BrainCircuit size={20} className="text-blue-600" /> Copilot for Parents
              </h2>
              <p className="text-xs text-gray-500">Powered by Enterprise LMS AI</p>
            </div>
          </div>

          {/* Chat History */}
          <div className="flex-1 p-6 overflow-y-auto space-y-6">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              return (
                <div
                  key={msg.id}
                  className={`flex gap-4 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse" : ""}`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      isUser
                        ? "bg-blue-600 text-white font-bold text-xs"
                        : msg.isError
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                        : "bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-300"
                    }`}
                  >
                    {isUser ? "JD" : <BrainCircuit size={16} />}
                  </div>

                  <div
                    className={`p-4 text-sm shadow-sm leading-relaxed ${
                      isUser
                        ? "bg-blue-600 text-white rounded-2xl rounded-tr-sm"
                        : msg.isError
                        ? "bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-2xl rounded-tl-sm text-gray-800 dark:text-gray-200"
                        : "bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl rounded-tl-sm text-gray-800 dark:text-gray-200"
                    }`}
                  >
                    {msg.isError && (
                      <div className="flex items-center gap-2 mb-2 pb-2 border-b border-amber-200/60 dark:border-amber-800/40">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-200 text-amber-900 dark:bg-amber-900/60 dark:text-amber-200 flex items-center gap-1">
                          <AlertTriangle size={12} /> Service Unavailable
                        </span>
                        <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                          External Provider Offline
                        </span>
                      </div>
                    )}

                    <div className="whitespace-pre-line">{msg.content}</div>

                    {msg.suggestions && msg.suggestions.length > 0 && (
                      <div className="flex flex-col gap-2 mt-3">
                        {msg.suggestions.map((suggestion, sIdx) => (
                          <button
                            key={sIdx}
                            onClick={() => handleSendMessage(suggestion)}
                            className="text-left px-3 py-2 bg-white dark:bg-gray-900 border border-blue-100 dark:border-blue-900/50 rounded-lg text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-gray-800 transition-colors font-medium text-xs flex items-center gap-2"
                          >
                            {sIdx === 0 && <BookOpen size={14} />}
                            {sIdx === 1 && <AlertTriangle size={14} />}
                            {sIdx === 2 && <Lightbulb size={14} />}
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    )}

                    {msg.time && (
                      <p
                        className={`text-[10px] mt-2 text-right ${
                          isUser ? "text-blue-200" : "text-gray-400"
                        }`}
                      >
                        {msg.time}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}

            {isThinking && (
              <div className="flex gap-4 max-w-[85%]">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <BrainCircuit size={16} />
                </div>
                <div className="bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl rounded-tl-sm p-4 text-xs text-gray-500 flex items-center gap-2">
                  <Loader2 size={16} className="animate-spin text-blue-600" />
                  <span>AI Copilot is analyzing student metrics...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input */}
          <div className="p-4 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 shrink-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-end gap-3"
            >
              <div className="flex-1 relative">
                <textarea 
                  rows={1}
                  placeholder="Ask about grades, attendance, fees..."
                  className="w-full pl-4 pr-12 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none max-h-32 min-h-[48px]"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  disabled={isThinking}
                />
                <button 
                  type="button" 
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-blue-600 transition-colors"
                  title="Voice prompt"
                >
                  <Mic size={18} />
                </button>
              </div>
              <button 
                type="submit"
                disabled={isThinking || !chatInput.trim()}
                className="p-3.5 bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-2xl transition-colors shadow-sm shrink-0 flex items-center justify-center"
                title="Send Message"
              >
                {isThinking ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
              </button>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
}
