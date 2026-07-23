"use client";
import React, { useState } from "react";
import { 
  BookOpen, 
  Plus, 
  Settings, 
  MoreVertical, 
  Eye, 
  FileText, 
  Video, 
  Save,
  CheckCircle,
  GripVertical,
  ChevronDown,
  ChevronRight,
  MonitorPlay,
  FileCode2,
  FolderOpen,
  BrainCircuit,
  MessageSquare,
  Edit3
} from "lucide-react";

export default function CourseContentManager() {
  const [expandedModules, setExpandedModules] = useState<number[]>([1, 2]);

  const toggleModule = (id: number) => {
    setExpandedModules(prev => 
      prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
    );
  };

  const curriculum = [
    {
      id: 1,
      title: "Module 1: Getting Started",
      status: "Published",
      lessons: [
        { id: 101, title: "Course Introduction", type: "video", duration: "10:00", status: "Published" },
        { id: 102, title: "Environment Setup", type: "document", duration: "15:00", status: "Published" },
        { id: 103, title: "First Code Challenge", type: "code", duration: "30:00", status: "Published" }
      ]
    },
    {
      id: 2,
      title: "Module 2: Advanced Concepts",
      status: "Draft",
      lessons: [
        { id: 201, title: "State Management Architecture", type: "video", duration: "45:00", status: "Draft" },
        { id: 202, title: "Interactive Quiz: Hooks", type: "quiz", duration: "20:00", status: "Draft" }
      ]
    }
  ];

  const getIconForType = (type: string) => {
    switch (type) {
      case "video": return <MonitorPlay size={16} className="text-blue-500" />;
      case "document": return <FileText size={16} className="text-orange-500" />;
      case "code": return <FileCode2 size={16} className="text-purple-500" />;
      case "quiz": return <CheckCircle size={16} className="text-green-500" />;
      default: return <FileText size={16} className="text-gray-500" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-bold text-blue-600 uppercase tracking-wider">CS401</span>
            <span className="px-2 py-0.5 bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 rounded text-xs font-bold">Draft</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Advanced React Architecture</h1>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-2">
            <Eye size={18} /> Preview
          </button>
          <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg text-sm font-bold shadow-sm hover:from-blue-700 hover:to-indigo-700 transition-colors flex items-center gap-2">
            <CheckCircle size={18} /> Publish Course
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Panel - Curriculum Builder */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FolderOpen size={24} className="text-blue-600" /> Curriculum Builder
            </h2>
            <button className="px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg text-sm font-bold hover:bg-blue-100 transition-colors flex items-center gap-2">
              <Plus size={16} /> Add Module
            </button>
          </div>

          <div className="space-y-4">
            {curriculum.map(module => (
              <div key={module.id} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl shadow-sm overflow-hidden">
                {/* Module Header */}
                <div 
                  className="p-4 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800 flex items-center gap-3 cursor-pointer select-none group"
                  onClick={() => toggleModule(module.id)}
                >
                  <GripVertical size={16} className="text-gray-400 cursor-grab" />
                  <button className="text-gray-500 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                    {expandedModules.includes(module.id) ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                  </button>
                  <h3 className="font-bold text-gray-900 dark:text-white flex-1">{module.title}</h3>
                  <span className={`px-2 py-1 rounded text-xs font-bold ${module.status === 'Published' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
                    {module.status}
                  </span>
                  <div className="flex gap-1 ml-2">
                    <button className="p-1.5 text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md transition-colors"><Plus size={16} /></button>
                    <button className="p-1.5 text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md transition-colors"><Edit3 size={16} /></button>
                    <button className="p-1.5 text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-md transition-colors"><MoreVertical size={16} /></button>
                  </div>
                </div>

                {/* Lessons */}
                {expandedModules.includes(module.id) && (
                  <div className="divide-y divide-gray-100 dark:divide-gray-800/50">
                    {module.lessons.map(lesson => (
                      <div key={lesson.id} className="p-4 pl-12 flex items-center gap-4 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors group">
                        <GripVertical size={16} className="text-gray-300 opacity-0 group-hover:opacity-100 cursor-grab transition-opacity" />
                        <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center shrink-0">
                          {getIconForType(lesson.type)}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-sm text-gray-900 dark:text-white">{lesson.title}</h4>
                          <div className="flex items-center gap-3 mt-1">
                            <span className="text-xs text-gray-500 capitalize">{lesson.type}</span>
                            <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-600"></span>
                            <span className="text-xs text-gray-500">{lesson.duration}</span>
                          </div>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${lesson.status === 'Published' ? 'text-green-600 bg-green-50' : 'text-gray-500 bg-gray-100'}`}>
                          {lesson.status}
                        </span>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                          <button className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"><Edit3 size={16} /></button>
                          <button className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"><MoreVertical size={16} /></button>
                        </div>
                      </div>
                    ))}
                    
                    {/* Add Lesson Button */}
                    <div className="p-3 pl-12 bg-gray-50/50 dark:bg-gray-800/10">
                      <button className="text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1">
                        <Plus size={14} /> Add Content Item
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Panel - Settings & Tools */}
        <div className="space-y-6">
          
          <div className="bg-gradient-to-br from-purple-600 to-indigo-700 rounded-2xl p-6 text-white shadow-sm">
            <h3 className="font-bold mb-2 flex items-center gap-2"><BrainCircuit size={18} /> AI Content Studio</h3>
            <p className="text-xs text-purple-100 mb-4 leading-relaxed">Let AI generate your next lesson, quiz, or programming challenge based on the course syllabus.</p>
            <button className="w-full py-2 bg-white text-purple-700 font-bold text-sm rounded-lg hover:bg-purple-50 transition-colors shadow-sm">
              Generate Lesson Plan
            </button>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Settings size={18} className="text-gray-500" /> Content Settings
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600 dark:text-gray-400">Total Duration</span>
                <span className="font-bold text-gray-900 dark:text-white">2h 15m</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600 dark:text-gray-400">Lessons</span>
                <span className="font-bold text-gray-900 dark:text-white">5</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-gray-600 dark:text-gray-400">Enforce Sequential</span>
                <input type="checkbox" className="rounded text-blue-600 focus:ring-blue-500" defaultChecked />
              </div>
            </div>
            <button className="w-full mt-2 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
              Advanced Settings
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
