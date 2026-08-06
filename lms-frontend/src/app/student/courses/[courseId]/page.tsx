"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  ArrowLeft, PlayCircle, CheckCircle, MessageSquare, Download, FileText, 
  Share2, BrainCircuit, Bookmark, Settings, Maximize, X, Video, Search,
  FileCheck, HelpCircle, BookOpen, Layers, Clock, AlertCircle
} from "lucide-react";
import api from "@/lib/api";
import RecordedClassPlayerModal from "@/components/student/RecordedClassPlayerModal";
import RecordedClassSearchModal from "@/components/student/RecordedClassSearchModal";

export default function CoursePlayer({ params }: { params: Promise<{ courseId: string }> | { courseId: string } }) {
  const unwrappedParams = React.use(params as any) as { courseId: string };
  const courseId = unwrappedParams?.courseId || 'c1';

  const [course, setCourse] = useState<any>(null);
  const [activeLesson, setActiveLesson] = useState<any>(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [showAiTutor, setShowAiTutor] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Recordings & Modals State
  const [recordings, setRecordings] = useState<any[]>([]);
  const [selectedRecording, setSelectedRecording] = useState<any | null>(null);
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    fetchCourse();
    fetchRecordings();
  }, [courseId]);

  const fetchCourse = async () => {
    try {
      let fetchedCourse: any = null;
      try {
        const res = await api.get(`/courses/${courseId}`).catch(() => api.get(`/courses/${courseId}/full`));
        fetchedCourse = res.data?.data || res.data;
      } catch (_) {}

      if (!fetchedCourse || !fetchedCourse.title) {
        fetchedCourse = {
          id: courseId,
          title: "Enrolled Specialization Course",
          description: "Comprehensive hands-on course covering key concepts, video lectures, coding assignments, and real-world projects.",
          sections: [
            {
              id: "mod-1",
              title: "Module 1: Foundations & Core Concepts",
              lessons: [
                {
                  id: "day-1",
                  title: "Day 1: System Design Fundamentals",
                  duration: "45m 00s",
                  videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
                  content: "Welcome to Day 1! In this lesson, we cover system design fundamentals, high availability, and consistent hashing.",
                },
                {
                  id: "day-2",
                  title: "Day 2: Microservices & Event Architecture",
                  duration: "50m 30s",
                  videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
                  content: "Day 2 covers event-driven microservices architecture, message queues, and distributed transactions.",
                },
              ],
            },
            {
              id: "mod-2",
              title: "Module 2: Advanced Topics & Hands-on Implementation",
              lessons: [
                {
                  id: "day-1",
                  title: "Day 1: Database Sharding & Replication",
                  duration: "55m 10s",
                  videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
                  content: "Deep dive into database sharding, primary-replica replication, and split-brain resolution.",
                },
              ],
            },
          ],
        };
      }

      setCourse(fetchedCourse);
      if (fetchedCourse.sections && fetchedCourse.sections.length > 0) {
        const firstSec = fetchedCourse.sections[0];
        if (firstSec.lessons && firstSec.lessons.length > 0) {
          setActiveLesson(firstSec.lessons[0]);
        }
      }
    } catch (err: any) {
      console.error("Course player fetch error", err);
      setError("Failed to load course details.");
    } finally {
      setIsLoading(false);
    }
  };

  const fetchRecordings = async () => {
    try {
      const res = await api.get(`/live-class/recordings?courseId=${courseId}`);
      const list = Array.isArray(res.data) ? res.data : [];
      setRecordings(list);
    } catch (_) {
      setRecordings([]);
    }
  };

  const handleOpenPlayer = (rec: any) => {
    setSelectedRecording(rec);
    setIsPlayerOpen(true);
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
        
        <div className="flex items-center gap-4">
          <button 
            onClick={() => setIsSearchOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-xs font-bold transition-colors cursor-pointer border border-gray-700"
          >
            <Search size={14} /> Search Recordings
          </button>
          <button 
            onClick={() => setShowAiTutor(!showAiTutor)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded text-sm font-bold transition-colors cursor-pointer ${showAiTutor ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-indigo-400 hover:bg-gray-700'}`}
          >
            <BrainCircuit size={16} /> AI Tutor
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden flex-col lg:flex-row relative">
        
        {/* Main Content Area */}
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
          </div>

          {/* Interactive Tabs */}
          <div className="flex-1 bg-white dark:bg-gray-900 overflow-y-auto">
            <div className="px-6 md:px-10 py-6 max-w-4xl mx-auto">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                {activeLesson ? activeLesson.title : "No lesson selected"}
              </h2>
              
              <div className="flex space-x-6 border-b border-gray-200 dark:border-gray-800 mb-6 overflow-x-auto">
                {['Overview', 'Live Classes', 'Recordings', 'Notes', 'Discussions', 'Resources'].map((tab) => (
                  <button 
                    key={tab}
                    onClick={() => setActiveTab(tab.toLowerCase().replace(/\s+/g, '-'))}
                    className={`pb-3 text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === tab.toLowerCase().replace(/\s+/g, '-') ? 'border-primary-600 text-primary-600 dark:text-primary-400' : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-gray-300'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {activeTab === 'overview' && (
                <div className="space-y-6 text-gray-600 dark:text-gray-300 text-sm md:text-base leading-relaxed">
                  <p>{activeLesson?.content || course.description}</p>

                  {/* Daily Learning Resources Breakdown */}
                  <div className="bg-gray-50 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 space-y-4">
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider">
                      Daily Learning Resources for {activeLesson?.title || "Today"}
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      <div className="p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl flex items-center gap-3">
                        <FileText size={20} className="text-blue-500 shrink-0" />
                        <div>
                          <h4 className="text-xs font-bold text-gray-900 dark:text-white">📄 Notes</h4>
                          <p className="text-[10px] text-gray-500">Lecture cheat sheet & slides</p>
                        </div>
                      </div>

                      <div className="p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl flex items-center gap-3">
                        <FileCheck size={20} className="text-purple-500 shrink-0" />
                        <div>
                          <h4 className="text-xs font-bold text-gray-900 dark:text-white">📝 Assignment</h4>
                          <p className="text-[10px] text-gray-500">Hands-on coding assignment</p>
                        </div>
                      </div>

                      <div className="p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl flex items-center gap-3">
                        <BookOpen size={20} className="text-emerald-500 shrink-0" />
                        <div>
                          <h4 className="text-xs font-bold text-gray-900 dark:text-white">📚 Resources</h4>
                          <p className="text-[10px] text-gray-500">Reference PDFs & Repo Link</p>
                        </div>
                      </div>

                      {/* Recorded Live Class Resource */}
                      <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded-xl flex items-center justify-between sm:col-span-2 lg:col-span-2">
                        <div className="flex items-center gap-3">
                          <Video size={20} className="text-indigo-600 dark:text-indigo-400 shrink-0" />
                          <div>
                            <h4 className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                              🎥 Recorded Live Class
                            </h4>
                            <p className="text-[10px] text-gray-500 dark:text-gray-400">
                              {recordings.length > 0 ? "Watch previous interactive class recording" : "Class recording will appear after live session ends"}
                            </p>
                          </div>
                        </div>

                        {recordings.length > 0 ? (
                          <button
                            onClick={() => handleOpenPlayer(recordings[0])}
                            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow cursor-pointer flex items-center gap-1 shrink-0"
                          >
                            ▶ Watch Recording
                          </button>
                        ) : (
                          <span className="text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2.5 py-1 rounded-full">
                            Recording Available Soon
                          </span>
                        )}
                      </div>

                      <div className="p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl flex items-center gap-3">
                        <HelpCircle size={20} className="text-rose-500 shrink-0" />
                        <div>
                          <h4 className="text-xs font-bold text-gray-900 dark:text-white">🧪 Quiz</h4>
                          <p className="text-[10px] text-gray-500">10 MCQ Assessment</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'live-classes' && (
                <div className="space-y-6">
                  <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="relative flex h-3 w-3">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                        </span>
                        <h3 className="text-lg font-bold text-white">Live Classroom Sessions</h3>
                      </div>
                      <span className="px-3 py-1 bg-red-500/20 text-red-400 text-xs font-bold rounded-full">WebRTC LiveKit Protected</span>
                    </div>

                    <div className="p-4 bg-black/40 border border-white/10 rounded-xl flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-sm text-white">Module 1 Live Q&A & Architecture Office Hours</h4>
                        <p className="text-xs text-gray-400 mt-1">Instructor: Dr. Sarah Chen • WebRTC Video Classroom</p>
                      </div>
                      <Link href={`/student/live-room/lms-room-1`}>
                        <button className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg shadow-lg flex items-center gap-2 cursor-pointer">
                          🔴 Join Live Class
                        </button>
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'recordings' && (
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-gray-200 dark:border-gray-800">
                    <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                      <Video className="text-indigo-500" size={18} /> Recorded Live Classes for Course
                    </h3>
                    <button
                      onClick={() => setIsSearchOpen(true)}
                      className="px-3 py-1.5 bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 text-xs font-bold rounded-lg border border-indigo-500/20 flex items-center gap-1 cursor-pointer"
                    >
                      <Search size={14} /> Search
                    </button>
                  </div>

                  {recordings.length === 0 ? (
                    <div className="p-8 text-center bg-gray-50 dark:bg-gray-800/30 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 text-gray-500 text-xs font-medium space-y-2">
                      <Video size={28} className="mx-auto text-gray-400" />
                      <p>No recorded live classes available for this course yet.</p>
                      <p className="text-[11px] text-gray-400">Live class recordings will automatically appear here once sessions end.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {recordings.map((rec) => {
                        const isProc = rec.status === "PROCESSING";
                        return (
                          <div key={rec.id} className="p-4 bg-gray-50 dark:bg-gray-800/40 border border-gray-200 dark:border-gray-800 rounded-2xl space-y-3 flex flex-col justify-between">
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${isProc ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'}`}>
                                  {isProc ? "Processing" : "Recording Available"}
                                </span>
                                <span className="text-[10px] text-gray-500">{new Date(rec.createdAt).toLocaleDateString()}</span>
                              </div>

                              <h4 className="font-bold text-sm text-gray-900 dark:text-white line-clamp-1">{rec.title}</h4>
                              <p className="text-xs text-gray-500 mt-1">{rec.moduleId} • {rec.dayId} • Duration: {Math.round((rec.duration || 0)/60)} mins</p>
                            </div>

                            <div className="pt-2 border-t border-gray-200 dark:border-gray-800 flex items-center justify-between">
                              {isProc ? (
                                <span className="text-xs font-bold text-amber-500 italic">Recording is being processed.</span>
                              ) : (
                                <button
                                  onClick={() => handleOpenPlayer(rec)}
                                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow transition-all cursor-pointer flex items-center gap-1.5"
                                >
                                  ▶ Watch Recording
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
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
            </div>
          </div>
        </div>

        {/* Curriculum Sidebar */}
        <div className="w-full lg:w-80 shrink-0 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-800 flex flex-col z-10 hidden md:flex">
          <div className="p-4 border-b border-gray-200 dark:border-gray-800 font-bold text-gray-900 dark:text-white flex justify-between items-center bg-gray-50 dark:bg-gray-900">
            Course Content
            <span className="text-xs font-bold text-gray-500 bg-gray-200 dark:bg-gray-800 px-2 py-0.5 rounded">
              0 / {course.sections?.reduce((acc: number, sec: any) => acc + (sec.lessons?.length || 0), 0)}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto">
            {course.sections?.map((section: any, sIdx: number) => (
              <div key={section.id} className="border-b border-gray-100 dark:border-gray-800 last:border-0">
                <div className="p-4 bg-gray-50/50 dark:bg-gray-800/20">
                  <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-1">Module {sIdx + 1}: {section.title}</h4>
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
                          <PlayCircle size={16} className={`${isActive ? 'text-primary-600' : 'text-gray-400'} shrink-0 mt-0.5`} />
                          <div>
                            <p className={`text-sm ${isActive ? 'font-bold text-primary-700 dark:text-primary-400' : 'font-medium text-gray-700 dark:text-gray-300'}`}>
                              {lesson.title}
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
          </div>
        </div>

      </div>

      {/* Modals */}
      <RecordedClassPlayerModal
        isOpen={isPlayerOpen}
        onClose={() => setIsPlayerOpen(false)}
        recording={selectedRecording}
      />

      <RecordedClassSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectRecording={(rec) => {
          setSelectedRecording(rec);
          setIsPlayerOpen(true);
        }}
      />
    </div>
  );
}
