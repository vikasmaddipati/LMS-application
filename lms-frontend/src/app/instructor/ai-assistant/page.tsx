"use client";
import React, { useState } from "react";
import { 
  BrainCircuit, 
  MessageSquare, 
  FileText, 
  Sparkles, 
  Send, 
  Paperclip, 
  Mic, 
  Settings, 
  GraduationCap,
  Calendar,
  BarChart,
  BookOpen,
  RefreshCw,
  Plus
} from "lucide-react";

export default function InstructorAIAssistantPage() {
  const [activeTab, setActiveTab] = useState("chat");

  const promptLibrary = [
    { title: "Generate Quiz", category: "Assessments", icon: FileText, desc: "Create a 10-question MCQ quiz based on recent lectures." },
    { title: "Draft Announcement", category: "Communication", icon: MessageSquare, desc: "Write a professional announcement for an upcoming deadline." },
    { title: "Identify At-Risk Students", category: "Analytics", icon: BarChart, desc: "Analyze gradebook and attendance to flag struggling students." },
    { title: "Lesson Plan", category: "Course Design", icon: BookOpen, desc: "Draft a 60-minute lesson plan on Advanced State Management." }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-4 pb-12 h-[calc(100vh-8rem)]">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <BrainCircuit className="text-purple-600" size={28} /> AI Teaching Assistant
          </h1>
        </div>
        <div className="flex gap-2 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
          {['Chat', 'Prompt Library', 'Knowledge Base'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab.toLowerCase().replace(' ', '-'))}
              className={`px-4 py-2 rounded-md text-sm font-bold transition-colors flex-1 text-center ${
                activeTab === tab.toLowerCase().replace(' ', '-') 
                  ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm" 
                  : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Main Interface */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden flex h-full">
        
        {/* Sidebar - History & Tools */}
        <div className="w-80 border-r border-gray-200 dark:border-gray-800 flex flex-col bg-gray-50/50 dark:bg-gray-800/30">
          <div className="p-4 border-b border-gray-200 dark:border-gray-800">
            <button className="w-full py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold text-sm rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2">
              <Plus size={16} /> New Conversation
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-6">
            <div>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Today</h3>
              <div className="space-y-1">
                <button className="w-full text-left px-3 py-2 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 rounded-lg text-sm font-medium truncate">
                  Draft Midterm Questions
                </button>
                <button className="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg text-sm transition-colors truncate">
                  Analyze CS401 Attendance
                </button>
              </div>
            </div>
            <div>
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Previous 7 Days</h3>
              <div className="space-y-1">
                <button className="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg text-sm transition-colors truncate">
                  Generate Grading Rubric
                </button>
                <button className="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg text-sm transition-colors truncate">
                  Email to Parents (Template)
                </button>
                <button className="w-full text-left px-3 py-2 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg text-sm transition-colors truncate">
                  Syllabus Updates for 2026
                </button>
              </div>
            </div>
          </div>
          
          <div className="p-4 border-t border-gray-200 dark:border-gray-800">
            <button className="w-full py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold text-sm rounded-lg transition-colors flex items-center justify-center gap-2">
              <Settings size={16} /> Model Settings
            </button>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col relative bg-gray-50/30 dark:bg-gray-900/50">
          
          {/* Header */}
          <div className="h-16 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-6 bg-white dark:bg-gray-900 shrink-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-900 dark:text-white">Draft Midterm Questions</span>
              <span className="text-xs bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 px-2 py-0.5 rounded font-bold">GPT-4o Enterprise</span>
            </div>
            <button className="text-gray-400 hover:text-purple-600 transition-colors">
              <RefreshCw size={16} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            
            {/* User Message */}
            <div className="flex gap-4 flex-row-reverse max-w-3xl ml-auto">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white text-xs shrink-0 mt-1">
                ME
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl rounded-tr-none border border-gray-100 dark:border-gray-700 shadow-sm">
                <p className="text-sm text-gray-800 dark:text-gray-200">
                  Can you generate 5 multiple-choice questions for my CS401 class based on last week's lecture about React Context and Redux? Make them challenging.
                </p>
              </div>
            </div>

            {/* AI Response */}
            <div className="flex gap-4 max-w-4xl">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-indigo-600 flex items-center justify-center text-white shrink-0 mt-1 shadow-sm">
                <Sparkles size={16} />
              </div>
              <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl rounded-tl-none border border-purple-100 dark:border-purple-900/30 shadow-sm flex-1">
                <div className="prose prose-sm dark:prose-invert max-w-none">
                  <p>Here are 5 challenging multiple-choice questions comparing React Context and Redux for your CS401 Midterm:</p>
                  
                  <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg border border-gray-200 dark:border-gray-700 my-4 font-mono text-xs overflow-x-auto">
                    <strong>1. When optimizing performance in a React application using the Context API, which of the following patterns is most effective in preventing unnecessary re-renders of consumer components when only a slice of the context value changes?</strong><br/><br/>
                    A) Wrapping the Provider's value prop in useMemo and splitting the context into multiple smaller contexts.<br/>
                    B) Using React.memo on the consumer components.<br/>
                    C) Passing primitives instead of objects to the Context Provider.<br/>
                    D) Using the useContext selector pattern (similar to Redux's useSelector) built into React 18.<br/>
                    <br/>
                    <em>Answer: A</em>
                  </div>

                  <p>Would you like me to add these directly to your Question Bank, or should we refine them further?</p>
                </div>
                
                <div className="mt-4 flex gap-2">
                  <button className="px-3 py-1.5 bg-purple-50 hover:bg-purple-100 dark:bg-purple-900/20 dark:hover:bg-purple-900/40 text-purple-700 dark:text-purple-300 text-xs font-bold rounded transition-colors flex items-center gap-1">
                    <Plus size={14} /> Add to Question Bank
                  </button>
                  <button className="px-3 py-1.5 bg-gray-50 hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-bold rounded transition-colors">
                    Make them harder
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* Quick Prompts (floating above input) */}
          <div className="px-6 pb-2">
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              {promptLibrary.map((prompt, idx) => (
                <button key={idx} className="flex items-center gap-2 px-3 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-medium text-gray-700 dark:text-gray-300 hover:border-purple-300 dark:hover:border-purple-700 hover:shadow-sm transition-all shrink-0 whitespace-nowrap">
                  <prompt.icon size={14} className="text-purple-500" /> {prompt.title}
                </button>
              ))}
            </div>
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 shrink-0">
            <div className="max-w-4xl mx-auto flex items-end gap-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-2 focus-within:ring-2 focus-within:ring-purple-500 focus-within:border-transparent transition-shadow">
              <button className="p-2 text-gray-400 hover:text-purple-600 transition-colors shrink-0" title="Attach file or context">
                <Paperclip size={18} />
              </button>
              <textarea 
                placeholder="Ask your AI Teaching Assistant..."
                className="flex-1 max-h-32 min-h-[40px] bg-transparent resize-none outline-none text-sm py-2 text-gray-800 dark:text-gray-200"
                rows={1}
              ></textarea>
              <button className="p-2 text-gray-400 hover:text-purple-600 transition-colors shrink-0" title="Voice Input">
                <Mic size={18} />
              </button>
              <button className="p-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors shrink-0 shadow-sm">
                <Send size={16} />
              </button>
            </div>
            <p className="text-center text-[10px] text-gray-400 mt-2">
              AI Assistant can make mistakes. Consider verifying important information.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
