"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GripVertical, Plus, Edit2, Trash2, Video, FileText, CheckSquare, Sparkles, Settings } from "lucide-react";

interface Lesson {
  id: string;
  title: string;
  type: "video" | "pdf" | "quiz";
}

interface Section {
  id: string;
  title: string;
  lessons: Lesson[];
}

export default function TeacherStudioPage() {
  const [sections, setSections] = useState<Section[]>([
    {
      id: "sec_1",
      title: "Introduction to React",
      lessons: [
        { id: "les_1", title: "Welcome to the Course", type: "video" },
        { id: "les_2", title: "Setup Environment", type: "pdf" },
      ],
    },
    {
      id: "sec_2",
      title: "State and Props",
      lessons: [
        { id: "les_3", title: "Understanding useState", type: "video" },
        { id: "les_4", title: "State Management Quiz", type: "quiz" },
      ],
    },
  ]);

  const [activeLesson, setActiveLesson] = useState<Lesson | null>(sections[0].lessons[0]);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  const handleGenerateAI = () => {
    setIsGeneratingAI(true);
    setTimeout(() => {
      setIsGeneratingAI(false);
      alert("AI Slides Generated! (Mocked via StudioService.generateAISlides)");
    }, 2000);
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
      
      {/* Left Sidebar - Curriculum Builder */}
      <div className="w-96 bg-white dark:bg-gray-800/50 border-r border-gray-200 dark:border-gray-700 flex flex-col shrink-0 overflow-y-auto">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-900/80 sticky top-0 z-10 backdrop-blur-sm flex items-center justify-between">
          <h2 className="font-bold text-gray-900 dark:text-white">Curriculum</h2>
          <button className="text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 font-medium text-sm flex items-center gap-1">
            <Plus size={16} /> Section
          </button>
        </div>

        <div className="p-4 space-y-4">
          {sections.map((section, sIndex) => (
            <div key={section.id} className="bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              {/* Section Header */}
              <div className="p-3 bg-gray-100 dark:bg-gray-800 flex items-center gap-3 group cursor-grab">
                <GripVertical size={16} className="text-gray-400 group-hover:text-gray-600" />
                <span className="font-semibold text-sm text-gray-800 dark:text-gray-200 flex-1">
                  Section {sIndex + 1}: {section.title}
                </span>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Edit2 size={14} className="text-gray-500 hover:text-indigo-500 cursor-pointer" />
                  <Trash2 size={14} className="text-gray-500 hover:text-rose-500 cursor-pointer" />
                </div>
              </div>

              {/* Lessons List */}
              <div className="p-2 space-y-1">
                {section.lessons.map((lesson) => (
                  <button
                    key={lesson.id}
                    onClick={() => setActiveLesson(lesson)}
                    className={`w-full text-left p-2 rounded-lg flex items-center gap-3 group transition-colors ${
                      activeLesson?.id === lesson.id
                        ? "bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-300"
                        : "hover:bg-gray-200 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400"
                    }`}
                  >
                    <GripVertical size={14} className="text-gray-300 group-hover:text-gray-400" />
                    {lesson.type === "video" && <Video size={16} className={activeLesson?.id === lesson.id ? "text-indigo-500" : ""} />}
                    {lesson.type === "pdf" && <FileText size={16} className={activeLesson?.id === lesson.id ? "text-indigo-500" : ""} />}
                    {lesson.type === "quiz" && <CheckSquare size={16} className={activeLesson?.id === lesson.id ? "text-indigo-500" : ""} />}
                    <span className="text-sm font-medium truncate flex-1">{lesson.title}</span>
                  </button>
                ))}
                <button className="w-full text-left p-2 rounded-lg flex items-center gap-2 text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-sm font-medium mt-1">
                  <Plus size={16} /> Add Lesson
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Side - Lesson Editor */}
      <div className="flex-1 flex flex-col bg-white dark:bg-gray-900 min-w-0">
        {activeLesson ? (
          <>
            {/* Editor Header */}
            <div className="h-16 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-8 shrink-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm">
              <div className="flex items-center gap-3">
                {activeLesson.type === "video" && <Video size={20} className="text-gray-400" />}
                {activeLesson.type === "pdf" && <FileText size={20} className="text-gray-400" />}
                {activeLesson.type === "quiz" && <CheckSquare size={20} className="text-gray-400" />}
                <h3 className="font-bold text-lg text-gray-900 dark:text-white">{activeLesson.title}</h3>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={handleGenerateAI}
                  disabled={isGeneratingAI}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-lg text-sm font-medium hover:opacity-90 transition-opacity shadow-sm disabled:opacity-50"
                >
                  {isGeneratingAI ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                    >
                      <Sparkles size={16} />
                    </motion.div>
                  ) : (
                    <Sparkles size={16} />
                  )}
                  {isGeneratingAI ? "Generating..." : "AI Generate Slides"}
                </button>
                <button className="p-2 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300">
                  <Settings size={18} />
                </button>
              </div>
            </div>

            {/* Editor Body (Placeholder based on type) */}
            <div className="flex-1 overflow-y-auto p-8 flex items-center justify-center">
              <div className="text-center max-w-md">
                <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm border border-gray-100 dark:border-gray-700">
                  {activeLesson.type === "video" && <Video size={32} className="text-indigo-400" />}
                  {activeLesson.type === "pdf" && <FileText size={32} className="text-indigo-400" />}
                  {activeLesson.type === "quiz" && <CheckSquare size={32} className="text-indigo-400" />}
                </div>
                <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  {activeLesson.type === "video" ? "Upload Video Content" : activeLesson.type === "pdf" ? "Upload PDF Document" : "Build Quiz Questions"}
                </h4>
                <p className="text-gray-500 mb-6">
                  Drag and drop your files here, or use the AI Generator to automatically create content for this lesson.
                </p>
                <button className="px-6 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg font-medium shadow-sm hover:scale-[1.02] transition-transform">
                  Select Files
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400">
            Select a lesson from the curriculum to start editing.
          </div>
        )}
      </div>
    </div>
  );
}
