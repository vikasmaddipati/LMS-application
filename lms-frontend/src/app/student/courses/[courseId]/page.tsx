"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  ArrowLeft, PlayCircle, CheckCircle, MessageSquare, Download, FileText, 
  Share2, BrainCircuit, Bookmark, Settings, Maximize, X 
} from "lucide-react";
import axios from "axios";

export default function CoursePlayer({ params }: { params: { courseId: string } }) {
  const [course, setCourse] = useState<any>(null);
  const [activeLesson, setActiveLesson] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [showAiTutor, setShowAiTutor] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchCourse();
  }, []);

  const fetchCourse = async () => {
    try {
      // Use the public or student-facing endpoint (we built GET /api/v1/courses/:id which returns the nested structure)
      const res = await axios.get(`/courses/${params.courseId}`);
      if (res.data?.data) {
        setCourse(res.data.data);
        
        // Auto-select the first lesson of the first section if available
        if (res.data.data.sections && res.data.data.sections.length > 0) {
          const firstSection = res.data.data.sections[0];
          if (firstSection.lessons && firstSection.lessons.length > 0) {
            setActiveLesson(firstSection.lessons[0]);
          }
        }
      } else {
        setError("Course not found.");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load course details.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col h-[calc(100vh-6rem)] -m-4 md:-m-8 bg-black items-center justify-center text-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500 mb-4"></div>
        <p className="font-bold text-gray-400">Loading course player...</p>
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="flex flex-col h-[calc(100vh-6rem)] -m-4 md:-m-8 bg-black items-center justify-center text-white">
        <p className="font-bold text-red-500 mb-4">{error}</p>
        <Link href="/student" className="px-6 py-2 bg-indigo-600 rounded-lg font-bold">Return to Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] -m-4 md:-m-8 bg-black">
      {/* Top Navigation Bar */}
      <div className="flex items-center justify-between p-4 bg-gray-900 text-white border-b border-gray-800 shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/student" className="text-gray-400 hover:text-white transition-colors flex items-center gap-2">
            <ArrowLeft size={18} /> Back to Dashboard
          </Link>
          <div className="h-6 w-px bg-gray-700 hidden sm:block"></div>
          <h1 className="text-sm font-semibold truncate max-w-sm hidden sm:block">{course.title}</h1>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="hidden lg:flex items-center gap-4 text-xs">
            <span className="text-gray-400">Course Progress</span>
            <div className="w-32 bg-gray-800 rounded-full h-1.5 overflow-hidden border border-gray-700">
              <div className="bg-green-500 h-full" style={{ width: '0%' }}></div>
            </div>
            <span className="font-bold">0%</span>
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
                src={course.thumbnailUrl || "https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=1600&auto=format&fit=crop"} 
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
                  <span className="text-sm font-medium">00:00 / {activeLesson?.duration || "10:00"}</span>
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
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                {activeLesson ? activeLesson.title : "No lesson selected"}
              </h2>
              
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
                  <p>{activeLesson?.content || course.description}</p>
                </div>
              )}

              {activeTab === 'notes' && (
                <div className="space-y-4">
                  <textarea 
                    className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 focus:outline-none focus:ring-2 focus:ring-primary-500 min-h-[150px] text-sm"
                    placeholder="Type your notes here. They will be saved and synced automatically..."
                  ></textarea>
                  <button className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-6 py-2 rounded-lg font-bold text-sm hover:opacity-90">
                    Save Note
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
                  
                  <div className="border-t border-gray-100 dark:border-gray-800 pt-6 space-y-6 text-center text-gray-500">
                    No discussions yet for this lesson.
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
                Hi! Would you like me to generate a quick summary or quiz you on this concept?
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
              <span className="text-xs font-bold text-gray-500 bg-gray-200 dark:bg-gray-800 px-2 py-0.5 rounded">0 / {course.sections?.reduce((acc: number, sec: any) => acc + (sec.lessons?.length || 0), 0)}</span>
            </div>
            <div className="flex-1 overflow-y-auto">
              {course.sections?.map((section: any, sIdx: number) => (
                <div key={section.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0">
                  <div className="p-4 bg-gray-50/50 dark:bg-gray-800/20">
                    <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-1">Module {sIdx + 1}: {section.title}</h4>
                    <p className="text-xs text-gray-500 line-clamp-1">{section.description}</p>
                  </div>
                  <ul className="space-y-0 py-2">
                    {section.lessons?.map((lesson: any, lIdx: number) => {
                      const isActive = activeLesson?.id === lesson.id;
                      return (
                        <li key={lesson.id} className="px-2">
                          <button 
                            onClick={() => setActiveLesson(lesson)}
                            className={`w-full text-left flex items-start gap-3 p-3 rounded-lg transition-colors ${isActive ? 'bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-900/50' : 'hover:bg-gray-50 dark:hover:bg-gray-800 border border-transparent'}`}
                          >
                            {lesson.type === 'PDF' || lesson.type === 'READING' ? (
                              <FileText size={16} className={`${isActive ? 'text-primary-600' : 'text-gray-400'} shrink-0 mt-0.5`} />
                            ) : (
                              <PlayCircle size={16} className={`${isActive ? 'text-primary-600' : 'text-gray-400'} shrink-0 mt-0.5`} />
                            )}
                            <div>
                              <p className={`text-sm ${isActive ? 'font-bold text-primary-700 dark:text-primary-400' : 'font-medium text-gray-700 dark:text-gray-300'}`}>
                                {lIdx + 1}. {lesson.title}
                              </p>
                              <p className="text-xs text-gray-500 mt-1">{lesson.duration || "10 min"}</p>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
              
              {(!course.sections || course.sections.length === 0) && (
                <div className="p-8 text-center text-gray-500 font-medium">
                  No modules or lessons available for this course yet.
                </div>
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
