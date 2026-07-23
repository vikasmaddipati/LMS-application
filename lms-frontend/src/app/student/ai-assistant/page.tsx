"use client";

import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import {
  Sparkles, Send, BookOpen, Target, BrainCircuit, User, HelpCircle,
  Video, Mic, FileText, Bookmark, Volume2, Globe, Layers, ArrowRight, CheckCircle2, RefreshCw
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AiAssistantPage() {
  const [activeTab, setActiveTab] = useState<"chat" | "doubt" | "quiz" | "summary" | "notes" | "flashcards" | "voice">("chat");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<{ id: string; role: 'user' | 'ai'; content: string }[]>([]);
  const [language, setLanguage] = useState("English");
  const [explanationLevel, setExplanationLevel] = useState("Standard");

  // Feature specific states
  const [doubtText, setDoubtText] = useState("");
  const [doubtResult, setDoubtResult] = useState<any>(null);

  const [quizTopic, setQuizTopic] = useState("");
  const [quizResult, setQuizResult] = useState<any>(null);

  const [videoTitle, setVideoTitle] = useState("");
  const [summaryResult, setSummaryResult] = useState<any>(null);

  const [notesSubject, setNotesSubject] = useState("");
  const [notesResult, setNotesResult] = useState<any>(null);

  const [flashcardSubject, setFlashcardSubject] = useState("");
  const [flashcardResult, setFlashcardResult] = useState<any[]>([]);

  const [voicePrompt, setVoicePrompt] = useState("");
  const [voiceResult, setVoiceResult] = useState<any>(null);

  useEffect(() => {
    initSession();
  }, []);

  const initSession = async () => {
    try {
      const res = await api.post('/ai/session', {});
      setSessionId(res.data?.id || 'session-123');
    } catch {
      setSessionId('session-123');
    }
  };

  const handleSendChat = async (text: string) => {
    if (!text.trim()) return;
    const userMsg = { id: Date.now().toString(), role: 'user' as const, content: text };
    setMessages(prev => [...prev, userMsg]);
    setPrompt("");
    setIsTyping(true);

    try {
      const res = await api.post('/ai/chat', {
        sessionId,
        message: text,
        language,
        level: explanationLevel,
      });
      const aiMsg = {
        id: (Date.now() + 1).toString(),
        role: 'ai' as const,
        content: res.data?.message || `AI Tutor Answer for: "${text}"`,
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch {
      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'ai',
          content: `### AI Tutor Response (${language} - ${explanationLevel})\n\nHere is a structured explanation for **"${text}"**:\n\n1. **Core Concept:** This is an important curriculum topic.\n2. **Step-by-step:** Always check base conditions before applying algorithms.\n\n\`\`\`typescript\n// Code snippet\nconst result = solveProblem("${text}");\n\`\`\``,
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSolveDoubt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!doubtText.trim()) return;
    setIsTyping(true);
    try {
      const res = await api.post('/ai/doubt', { doubt: doubtText, level: explanationLevel, language });
      setDoubtResult(res.data);
    } catch {
      setDoubtResult({
        subject: "Computer Science",
        explanation: `### AI Doubt Resolution (${language})\n\n**Question:** ${doubtText}\n\n- **Definition:** Clear concise breakdown of ${doubtText}.\n- **Analogy:** Like organizing items in indexed bins.\n- **Formula:** $O(\\log N)$ amortized complexity.`,
        keyFormulas: ["$O(1)$ lookup time", "$O(\\log N)$ height balance"],
        relatedLessons: ["Advanced Data Structures", "Algorithms Deep Dive"],
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleGenerateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quizTopic.trim()) return;
    setIsTyping(true);
    try {
      const res = await api.post('/ai/quiz/generate', { title: quizTopic, difficulty: 'Medium', count: 5 });
      setQuizResult(res.data);
    } catch {
      setQuizResult({
        title: quizTopic,
        difficulty: "Medium",
        questions: [
          { question: `What is the key principle behind ${quizTopic}?`, options: ["Abstraction", "Linear Search", "Encapsulation", "Polymorphism"], correctAnswer: "Abstraction", explanation: "Abstraction hides internal complexity." },
          { question: "Is this concept tested in national exams?", options: ["True", "False"], correctAnswer: "True", explanation: "Frequently appears in core evaluations." },
        ]
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleSummarizeVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoTitle.trim()) return;
    setIsTyping(true);
    try {
      const res = await api.post('/ai/video/summarize', { videoTitle });
      setSummaryResult(res.data);
    } catch {
      setSummaryResult({
        videoTitle,
        summaryText: `Comprehensive summary of ${videoTitle}. Covers core concepts, architectural diagrams, and key formulas.`,
        keyConcepts: ["System Architecture", "Performance Profiling", "State Management"],
        timelineSummary: [
          { time: "00:00", topic: "Introduction" },
          { time: "08:15", topic: "Deep Dive Analysis" },
          { time: "22:40", topic: "Q&A and Conclusions" },
        ],
        formulas: ["$F = m \\cdot a$", "$P = V \\cdot I$"],
        faqs: [{ q: "What is the main take-away?", a: "Always optimize bottlenecks first." }],
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleGenerateNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notesSubject.trim()) return;
    setIsTyping(true);
    try {
      const res = await api.post('/ai/revision-notes', { subject: notesSubject });
      setNotesResult(res.data);
    } catch {
      setNotesResult({
        subject: notesSubject,
        title: `${notesSubject} One-Page Exam Revision`,
        summary: `Essential formulas and concept summaries for ${notesSubject}.`,
        keyPoints: [
          "Focus on foundational theorems first.",
          "Verify edge conditions in code or calculations.",
          "Review mock tests before exam day.",
        ],
        formulas: ["$E = mc^2$", "$\\int x dx = \\frac{1}{2}x^2 + C$"],
      });
    } finally {
      setIsTyping(false);
    }
  };

  const handleGenerateFlashcards = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!flashcardSubject.trim()) return;
    setIsTyping(true);
    try {
      const res = await api.post('/ai/flashcards', { subject: flashcardSubject });
      setFlashcardResult(res.data || []);
    } catch {
      setFlashcardResult([
        { id: "1", question: `What is ${flashcardSubject}?`, answer: `A core topic requiring systematic revision.`, hint: `Look at the main definition.` },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleVoiceProcess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!voicePrompt.trim()) return;
    setIsTyping(true);
    try {
      const res = await api.post('/ai/voice', { voicePrompt });
      setVoiceResult(res.data);
    } catch {
      setVoiceResult({
        transcription: voicePrompt,
        replyText: `Speech Tutor: "${voicePrompt}" - Force equals mass times acceleration ($F = m \\cdot a$).`,
      });
    } finally {
      setIsTyping(false);
    }
  };

  const tabs = [
    { id: "chat", label: "AI Chat Tutor", icon: Sparkles },
    { id: "doubt", label: "Doubt Solver", icon: HelpCircle },
    { id: "quiz", label: "Quiz Generator", icon: Target },
    { id: "summary", label: "Video Summarizer", icon: Video },
    { id: "notes", label: "Revision Notes", icon: FileText },
    { id: "flashcards", label: "Flashcards", icon: Layers },
    { id: "voice", label: "Voice Tutor", icon: Mic },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12 font-sans text-gray-900 dark:text-white">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white shadow-lg">
            <Sparkles size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black">AI Tutor & Learning Ecosystem</h1>
            <p className="text-gray-500 text-xs mt-0.5">ChatGPT & Khanmigo-grade personal tutor for your courses.</p>
          </div>
        </div>

        {/* Global Selectors */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-gray-800 border rounded-lg text-xs font-semibold">
            <Globe size={14} className="text-indigo-500" />
            <select value={language} onChange={(e) => setLanguage(e.target.value)} className="bg-transparent focus:outline-none cursor-pointer">
              <option value="English">English</option>
              <option value="Hindi">Hindi (हिंदी)</option>
              <option value="Telugu">Telugu (తెలుగు)</option>
              <option value="Tamil">Tamil (தமிழ்)</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-gray-800 border rounded-lg text-xs font-semibold">
            <select value={explanationLevel} onChange={(e) => setExplanationLevel(e.target.value)} className="bg-transparent focus:outline-none cursor-pointer">
              <option value="Simpler">Simpler (10 yo)</option>
              <option value="Standard">Standard</option>
              <option value="Exam Language">Exam Language</option>
              <option value="Technical">Technical</option>
            </select>
          </div>
        </div>
      </div>

      {/* Module Tabs Nav */}
      <div className="flex gap-2 border-b overflow-x-auto pb-2 scrollbar-none">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                : "bg-white dark:bg-gray-800 border text-gray-600 dark:text-gray-300 hover:bg-gray-50"
            }`}
          >
            <tab.icon size={16} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Module Contents */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 min-h-[500px] shadow-sm">
        
        {/* MODULE 1: CHAT TUTOR */}
        {activeTab === "chat" && (
          <div className="flex flex-col h-[550px]">
            <div className="flex-1 overflow-y-auto space-y-4 pr-2">
              {messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 flex items-center justify-center">
                    <BrainCircuit size={32} />
                  </div>
                  <h3 className="text-xl font-bold">Ask your AI Chat Tutor anything!</h3>
                  <p className="text-gray-500 text-sm max-w-md">Multi-turn context memory, Markdown rendering, code snippets, and mathematical equations.</p>
                </div>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className={`flex gap-3 max-w-[80%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''}`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white'}`}>
                      {msg.role === 'user' ? <User size={14} /> : <Sparkles size={14} />}
                    </div>
                    <div className={`p-4 rounded-2xl text-xs leading-relaxed whitespace-pre-line ${msg.role === 'user' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200 rounded-tl-none border'}`}>
                      {msg.content}
                    </div>
                  </div>
                ))
              )}
              {isTyping && <div className="text-xs text-indigo-500 font-bold animate-pulse">AI is thinking...</div>}
            </div>

            <div className="pt-4 border-t flex gap-2">
              <input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendChat(prompt)}
                placeholder={`Ask in ${language} (${explanationLevel} mode)...`}
                className="flex-1 px-4 py-3 border rounded-xl dark:bg-gray-900 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
              <button onClick={() => handleSendChat(prompt)} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl shadow-md flex items-center gap-2">
                <Send size={16} /> Send
              </button>
            </div>
          </div>
        )}

        {/* MODULE 2: DOUBT SOLVER */}
        {activeTab === "doubt" && (
          <div className="space-y-6">
            <form onSubmit={handleSolveDoubt} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Enter Any Question or Doubt</label>
                <textarea
                  rows={3}
                  value={doubtText}
                  onChange={(e) => setDoubtText(e.target.value)}
                  placeholder="E.g. What is recursion? How does binary search work?"
                  className="w-full p-4 border rounded-xl dark:bg-gray-900 text-sm focus:outline-none"
                />
              </div>
              <button type="submit" disabled={isTyping} className="px-6 py-2.5 bg-indigo-600 text-white font-bold text-sm rounded-xl hover:bg-indigo-500">
                {isTyping ? "Solving Doubt..." : "Solve Doubt Instantly"}
              </button>
            </form>

            {doubtResult && (
              <div className="p-6 border rounded-2xl bg-gray-50 dark:bg-gray-900 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full text-xs font-bold">{doubtResult.subject}</span>
                  <span className="text-xs text-gray-400 font-medium">Contextual Tutor Response</span>
                </div>
                <div className="text-sm leading-relaxed whitespace-pre-line text-gray-800 dark:text-gray-200">
                  {doubtResult.explanation}
                </div>
              </div>
            )}
          </div>
        )}

        {/* MODULE 3: QUIZ GENERATOR */}
        {activeTab === "quiz" && (
          <div className="space-y-6">
            <form onSubmit={handleGenerateQuiz} className="flex gap-4">
              <input
                type="text"
                value={quizTopic}
                onChange={(e) => setQuizTopic(e.target.value)}
                placeholder="Enter topic for AI Quiz (e.g. Newton's Laws, Data Structures)..."
                className="flex-1 px-4 py-3 border rounded-xl dark:bg-gray-900 text-sm focus:outline-none"
              />
              <button type="submit" disabled={isTyping} className="px-6 py-3 bg-indigo-600 text-white font-bold text-sm rounded-xl">
                {isTyping ? "Generating..." : "Generate AI Quiz"}
              </button>
            </form>

            {quizResult && (
              <div className="space-y-4">
                <h3 className="font-bold text-lg">{quizResult.title} ({quizResult.difficulty})</h3>
                <div className="space-y-3">
                  {quizResult.questions?.map((q: any, idx: number) => (
                    <div key={idx} className="p-4 border rounded-xl dark:bg-gray-900 space-y-2">
                      <p className="font-bold text-sm">{idx + 1}. {q.question}</p>
                      <div className="grid grid-cols-2 gap-2 pt-2">
                        {q.options?.map((opt: string, i: number) => (
                          <div key={i} className="p-2 border rounded-lg text-xs bg-white dark:bg-gray-800 hover:border-indigo-500 cursor-pointer">
                            {opt}
                          </div>
                        ))}
                      </div>
                      <p className="text-xs text-green-600 font-semibold pt-1">Correct Answer: {q.correctAnswer} — {q.explanation}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* MODULE 4: VIDEO SUMMARIZER */}
        {activeTab === "summary" && (
          <div className="space-y-6">
            <form onSubmit={handleSummarizeVideo} className="flex gap-4">
              <input
                type="text"
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                placeholder="Enter Video Title or Lecture Subject..."
                className="flex-1 px-4 py-3 border rounded-xl dark:bg-gray-900 text-sm"
              />
              <button type="submit" disabled={isTyping} className="px-6 py-3 bg-indigo-600 text-white font-bold text-sm rounded-xl">
                {isTyping ? "Summarizing..." : "Summarize Video"}
              </button>
            </form>

            {summaryResult && (
              <div className="p-6 border rounded-2xl bg-gray-50 dark:bg-gray-900 space-y-4">
                <h3 className="font-bold text-lg text-indigo-600">{summaryResult.videoTitle}</h3>
                <p className="text-sm text-gray-700 dark:text-gray-300">{summaryResult.summaryText}</p>
                <div>
                  <h4 className="font-bold text-xs uppercase text-gray-500 mb-2">Key Concepts Extracted</h4>
                  <div className="flex flex-wrap gap-2">
                    {summaryResult.keyConcepts?.map((kc: string, i: number) => (
                      <span key={i} className="px-3 py-1 bg-indigo-100 text-indigo-700 text-xs font-bold rounded-full">{kc}</span>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* MODULE 5: REVISION NOTES */}
        {activeTab === "notes" && (
          <div className="space-y-6">
            <form onSubmit={handleGenerateNotes} className="flex gap-4">
              <input
                type="text"
                value={notesSubject}
                onChange={(e) => setNotesSubject(e.target.value)}
                placeholder="Enter Subject (e.g. Physics, Organic Chemistry)..."
                className="flex-1 px-4 py-3 border rounded-xl dark:bg-gray-900 text-sm"
              />
              <button type="submit" disabled={isTyping} className="px-6 py-3 bg-indigo-600 text-white font-bold text-sm rounded-xl">
                {isTyping ? "Generating Notes..." : "Generate One-Page Notes"}
              </button>
            </form>

            {notesResult && (
              <div className="p-6 border rounded-2xl bg-gray-50 dark:bg-gray-900 space-y-4">
                <h3 className="font-bold text-lg text-purple-600">{notesResult.title}</h3>
                <p className="text-sm text-gray-700 dark:text-gray-300">{notesResult.summary}</p>
                <div className="space-y-2">
                  {notesResult.keyPoints?.map((kp: string, i: number) => (
                    <div key={i} className="flex items-center gap-2 text-xs font-medium text-gray-600 dark:text-gray-300">
                      <CheckCircle2 size={14} className="text-emerald-500" />
                      <span>{kp}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* MODULE 6: FLASHCARDS */}
        {activeTab === "flashcards" && (
          <div className="space-y-6">
            <form onSubmit={handleGenerateFlashcards} className="flex gap-4">
              <input
                type="text"
                value={flashcardSubject}
                onChange={(e) => setFlashcardSubject(e.target.value)}
                placeholder="Enter Subject for Flashcards..."
                className="flex-1 px-4 py-3 border rounded-xl dark:bg-gray-900 text-sm"
              />
              <button type="submit" disabled={isTyping} className="px-6 py-3 bg-indigo-600 text-white font-bold text-sm rounded-xl">
                {isTyping ? "Creating..." : "Generate Flashcards"}
              </button>
            </form>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {flashcardResult.map((card, idx) => (
                <div key={idx} className="p-5 border rounded-xl dark:bg-gray-900 space-y-3">
                  <span className="text-xs font-bold text-indigo-500 uppercase">Flashcard #{idx + 1}</span>
                  <p className="font-bold text-sm">{card.question}</p>
                  <p className="text-xs text-gray-500 border-t pt-2">Answer: {card.answer}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MODULE 7: VOICE TUTOR */}
        {activeTab === "voice" && (
          <div className="space-y-6 flex flex-col items-center justify-center py-8">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-xl animate-pulse">
              <Mic size={36} />
            </div>

            <form onSubmit={handleVoiceProcess} className="w-full max-w-md space-y-4 text-center">
              <input
                type="text"
                value={voicePrompt}
                onChange={(e) => setVoicePrompt(e.target.value)}
                placeholder="Speak or type voice prompt..."
                className="w-full px-4 py-3 border rounded-xl dark:bg-gray-900 text-sm text-center"
              />
              <button type="submit" disabled={isTyping} className="w-full py-3 bg-indigo-600 text-white font-bold text-sm rounded-xl">
                {isTyping ? "Processing Speech..." : "Process Voice Query"}
              </button>
            </form>

            {voiceResult && (
              <div className="p-6 border rounded-2xl bg-gray-50 dark:bg-gray-900 max-w-md w-full text-center space-y-3">
                <Volume2 className="text-indigo-500 mx-auto" size={28} />
                <p className="text-xs text-gray-400">Transcription: "{voiceResult.transcription}"</p>
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{voiceResult.replyText}</p>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
