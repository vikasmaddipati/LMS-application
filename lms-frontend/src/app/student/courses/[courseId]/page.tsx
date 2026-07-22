"use client";
import React, { useState } from "react";
import Link from "next/link";
import { 
  ArrowLeft, PlayCircle, CheckCircle, MessageSquare, Download, FileText, 
  Share2, BrainCircuit, Bookmark, Settings, Maximize, X 
} from "lucide-react";

export default function CoursePlayer({ params }: { params: { courseId: string } }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [showAiTutor, setShowAiTutor] = useState(false);

  const modules = [
    { title: "1. Introduction to the Course", duration: "5:20", completed: true, active: false, type: 'video' },
    { title: "2. Setting up your environment", duration: "12:45", completed: true, active: false, type: 'video' },
    { title: "3. Architecture Patterns Overview", duration: "15 min read", completed: false, active: true, type: 'reading' },
    { title: "4. Building your first component", duration: "25:15", completed: false, active: false, type: 'video' },
    { title: "5. State management deep dive", duration: "32:00", completed: false, active: false, type: 'video' },
    { title: "6. Project: Dashboard UI", duration: "45:00", completed: false, active: false, type: 'video' },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] -m-4 md:-m-8 bg-black">
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between p-4 bg-gray-900 text-white border-b border-gray-800 shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/student" className="text-gray-400 hover:text-white transition-colors flex items-center gap-2">
            <ArrowLeft size={18} /> Back to Dashboard
          </Link>
          <div className="h-6 w-px bg-gray-700 hidden sm:block"></div>
          <h1 className="text-sm font-semibold truncate max-w-sm hidden sm:block">Advanced React & Next.js Patterns</h1>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="hidden lg:flex items-center gap-4 text-xs">
            <span className="text-gray-400">Course Progress</span>
            <div className="w-32 bg-gray-800 rounded-full h-1.5 overflow-hidden border border-gray-700">
              <div className="bg-green-500 h-full" style={{ width: '33%' }}></div>
            </div>
            <span className="font-bold">33%</span>
          </div>
          <button 
            onClick={() => setShowAiTutor(!showAiTutor)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm font-bold transition-colors ${showAiTutor ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-indigo-400 hover:bg-gray-700'}`}
          >
            <BrainCircuit size={16} /> AI Tutor
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden flex-col lg:flex-row relative">
        
        {/* Main Content Area (Video / Reading) */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#0f1115]">
          
          {/* Simulated Video Player */}
          <div className="w-full aspect-video bg-black relative flex flex-col group">
            <div className="absolute inset-0">
              <img 
                src="https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=1600&auto=format&fit=crop" 
                alt="Video Background" 
                className="w-full h-full object-cover opacity-30"
              />
            </div>
            
            <div className="absolute inset-0 flex items-center justify-center">
              <button className="w-16 h-16 bg-primary-600 hover:bg-primary-500 text-white rounded-full flex items-center justify-center shadow-2xl transition-transform hover:scale-110">
                <PlayCircle size={32} className="ml-1" />
              </button>
            </div>

            {/* Video Controls (Hover) */}
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
              <div className="w-full h-1 bg-gray-600/50 cursor-pointer rounded-full mb-4 overflow-hidden">
                <div className="h-full bg-primary-500 w-1/3 relative">
                  <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full"></div>
                </div>
              </div>
              <div className="flex justify-between items-center text-white">
                <div className="flex items-center gap-4">
                  <PlayCircle size={24} className="cursor-pointer hover:text-primary-400" />
                  <span className="text-sm font-medium">03:45 / 18:30</span>
                </div>
                <div className="flex items-center gap-4">
                  <button className="text-sm font-bold hover:text-primary-400">1.0x</button>
                  <Settings size={20} className="cursor-pointer hover:text-primary-400" />
                  <Maximize size={20} className="cursor-pointer hover:text-primary-400" />
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Tabs */}
          <div className="flex-1 bg-white dark:bg-gray-900 overflow-y-auto">
            <div className="px-6 md:px-10 py-6 max-w-4xl mx-auto">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">3. Architecture Patterns Overview</h2>
              
              <div className="flex space-x-6 border-b border-gray-200 dark:border-gray-800 mb-6">
                {['Overview', 'Notes', 'Discussions', 'Resources'].map((tab) => (
                  <button 
                    key={tab}
                    onClick={() => setActiveTab(tab.toLowerCase())}
                    className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
                      activeTab === tab.toLowerCase() ? 'border-primary-600 text-primary-600 dark:text-primary-400' : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-gray-300'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {activeTab === 'overview' && (
                <div className="prose dark:prose-invert max-w-none text-gray-600 dark:text-gray-300 text-sm md:text-base leading-relaxed">
                  <p>In this lesson, we will dive deep into the core concepts of React architecture. We'll cover reconciliation, the virtual DOM, and how Next.js handles server-side rendering compared to traditional SPAs.</p>
                  <p>By the end of this module, you should be able to clearly articulate why and when components re-render, and how to optimize them using <code>useMemo</code> and <code>useCallback</code>.</p>
                  
                  <div className="bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500 p-4 my-6">
                    <p className="font-bold text-blue-900 dark:text-blue-100 m-0">Learning Objective:</p>
                    <p className="text-blue-800 dark:text-blue-200 m-0 mt-1">Understand the difference between Client Components and Server Components in the App Router.</p>
                  </div>
                </div>
              )}

              {activeTab === 'notes' && (
                <div className="space-y-4">
                  <textarea 
                    className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 focus:outline-none focus:ring-2 focus:ring-primary-500 min-h-[150px] text-sm"
                    placeholder="Type your notes here. They will be saved and synced automatically..."
                  ></textarea>
                  <button className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-6 py-2 rounded-lg font-bold text-sm hover:opacity-90">
                    Save Note @ 03:45
                  </button>
                </div>
              )}

              {activeTab === 'discussions' && (
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <img src="https://i.pravatar.cc/150?img=12" className="w-10 h-10 rounded-full" alt="User" />
                    <div className="flex-1">
                      <textarea 
                        className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                        placeholder="Ask a question or start a discussion..."
                        rows={2}
                      ></textarea>
                      <button className="mt-2 bg-primary-600 text-white px-4 py-1.5 rounded-lg text-sm font-bold hover:bg-primary-700">Post</button>
                    </div>
                  </div>
                  
                  <div className="border-t border-gray-100 dark:border-gray-800 pt-6 space-y-6">
                    <div className="flex gap-4">
                      <img src="https://i.pravatar.cc/150?img=33" className="w-10 h-10 rounded-full" alt="User" />
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-gray-900 dark:text-white text-sm">Mike Johnson</span>
                          <span className="text-xs text-gray-500">2 days ago</span>
                        </div>
                        <p className="text-sm text-gray-700 dark:text-gray-300">I'm still a bit confused about when exactly to use Server Actions versus a traditional API route. Can anyone clarify?</p>
                        <div className="mt-2 flex gap-4 text-xs font-bold text-gray-500">
                          <button className="hover:text-primary-600">Reply</button>
                          <button className="hover:text-primary-600">Upvote (12)</button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* AI Tutor Panel (Slide-in) */}
        {showAiTutor && (
          <div className="w-full md:w-80 bg-gray-50 dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 flex flex-col absolute inset-y-0 right-0 z-20 shadow-2xl lg:relative lg:shadow-none">
            <div className="p-4 bg-indigo-600 text-white flex justify-between items-center shrink-0">
              <div className="flex items-center gap-2 font-bold">
                <BrainCircuit size={18} /> Learning Assistant
              </div>
              <button onClick={() => setShowAiTutor(false)} className="hover:bg-indigo-700 p-1 rounded"><X size={18} /></button>
            </div>
            <div className="flex-1 p-4 overflow-y-auto space-y-4 text-sm">
              <div className="bg-gray-200 dark:bg-gray-800 text-gray-900 dark:text-white p-3 rounded-xl rounded-tl-none max-w-[90%]">
                Hi! I noticed you paused at 03:45. The instructor is discussing Server Components. Would you like me to generate a quick summary or quiz you on this concept?
              </div>
            </div>
            <div className="p-4 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 shrink-0">
              <input 
                type="text" 
                className="w-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full px-4 py-2 text-sm focus:outline-none focus:border-indigo-500"
                placeholder="Ask me anything..."
              />
            </div>
          </div>
        )}

        {/* Curriculum Sidebar */}
        {!showAiTutor && (
          <div className="w-full lg:w-80 shrink-0 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 flex flex-col z-10 hidden md:flex">
            <div className="p-4 border-b border-gray-200 dark:border-gray-800 font-bold text-gray-900 dark:text-white flex justify-between items-center bg-gray-50 dark:bg-gray-900">
              Course Content
              <span className="text-xs font-bold text-gray-500 bg-gray-200 dark:bg-gray-800 px-2 py-0.5 rounded">2/6</span>
            </div>
            <div className="flex-1 overflow-y-auto">
              <div className="p-4">
                <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-3">Module 1: Fundamentals</h4>
                <ul className="space-y-1">
                  {modules.map((mod, idx) => (
                    <li key={idx}>
                      <button className={`w-full text-left flex items-start gap-3 p-3 rounded-lg transition-colors ${mod.active ? 'bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-900/50' : 'hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
                        {mod.completed ? (
                          <CheckCircle size={16} className="text-green-500 shrink-0 mt-0.5" />
                        ) : mod.type === 'reading' ? (
                          <FileText size={16} className={`${mod.active ? 'text-primary-600' : 'text-gray-400'} shrink-0 mt-0.5`} />
                        ) : (
                          <PlayCircle size={16} className={`${mod.active ? 'text-primary-600' : 'text-gray-400'} shrink-0 mt-0.5`} />
                        )}
                        <div>
                          <p className={`text-sm ${mod.active ? 'font-bold text-primary-700 dark:text-primary-400' : 'font-medium text-gray-700 dark:text-gray-300'}`}>{mod.title}</p>
                          <p className="text-xs text-gray-500 mt-1">{mod.duration}</p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
