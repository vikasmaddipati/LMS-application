"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { 
  ArrowLeft, PlayCircle, CheckCircle, MessageSquare, Download, FileText, 
  Share2, BrainCircuit, Bookmark, Settings, Maximize, X, Video, Search,
  FileCheck, HelpCircle, BookOpen, Layers, Clock, AlertCircle,
  ChevronDown, ChevronRight, Award, UserCheck, RefreshCw, Check, ExternalLink,
  Calendar, Layers3, CheckSquare, Sparkles, Pause, Volume2, VolumeX, Maximize2,
  Sliders, Eye, Activity, User, ListOrdered, Play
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

  // Active Playing Media (Intro Video, Lesson Video, or Recorded Live Class)
  const [activeMedia, setActiveMedia] = useState<{
    type: 'intro' | 'lesson' | 'recording';
    id?: string;
    title: string;
    videoUrl?: string;
    thumbnailUrl?: string;
    content?: string;
    duration?: string;
  } | null>(null);

  // Video Player Controls & State
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerContainerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0);
  const [volume, setVolume] = useState(1.0);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Tracking Metrics
  const [completedLessons, setCompletedLessons] = useState<string[]>(["day-1"]);
  const [watchedRecordings, setWatchedRecordings] = useState<string[]>([]);
  const [attendanceCount, setAttendanceCount] = useState<number>(1);
  const totalClassesCount = 1;

  // Accordion State
  const [expandedModules, setExpandedModules] = useState<{ [key: string]: boolean }>({ "0": true, "1": true });

  // Recordings & Modals State
  const [recordings, setRecordings] = useState<any[]>([]);
  const [selectedRecording, setSelectedRecording] = useState<any | null>(null);
  const [isPlayerModalOpen, setIsPlayerModalOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Student Notes
  const [studentNotes, setStudentNotes] = useState<string>("");
  const [isNotesSaved, setIsNotesSaved] = useState<boolean>(false);
  const [assignmentFilter, setAssignmentFilter] = useState("all");

  useEffect(() => {
    fetchCourse();
    fetchRecordings();
    
    const saved = localStorage.getItem(`course_notes_${courseId}`);
    if (saved) setStudentNotes(saved);
  }, [courseId]);

  const fetchCourse = async () => {
    setIsLoading(true);
    setError("");
    try {
      let fetchedCourse: any = null;
      try {
        const res = await api.get(`/courses/${courseId}`).catch(() => api.get(`/courses/${courseId}/full`));
        fetchedCourse = res.data?.data || res.data;
      } catch (_) {}

      // Fallback rich structured course data if backend returns empty sections or fails
      if (!fetchedCourse || !fetchedCourse.title || !fetchedCourse.sections || fetchedCourse.sections.length === 0) {
        fetchedCourse = {
          id: courseId,
          title: fetchedCourse?.title || "Full Stack Software Engineering Specialization",
          description: fetchedCourse?.description || "Comprehensive hands-on course covering high-availability system design, cloud architecture, microservices, video lectures, coding assignments, live WebRTC classes, and real-world enterprise projects.",
          introVideoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
          thumbnailUrl: fetchedCourse?.thumbnailUrl || "https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=1600&auto=format&fit=crop",
          instructor: fetchedCourse?.instructor || { firstName: "Dr. Sarah", lastName: "Chen", role: "Principal Architect & Senior Instructor" },
          duration: "12 Weeks • 48 Hours",
          level: "Intermediate to Advanced",
          certificateEligible: true,
          prerequisites: ["Basic Data Structures", "JavaScript/TypeScript Fundamentals", "HTTP & REST APIs"],
          objectives: [
            "Architect high-availability distributed systems with load balancers and message queues",
            "Implement microservices architecture with Redis cluster caching and DB sharding",
            "Participate in live interactive classrooms and access on-demand recorded archives",
            "Complete end-to-end fullstack capstone projects and pass practice test assessments"
          ],
          sections: [
            {
              id: "mod-1",
              title: "Module 1: System Design & Architecture Foundations",
              description: "Fundamentals of distributed systems, high availability, and API gateways.",
              lessons: [
                {
                  id: "day-1",
                  title: "Day 1: System Design Fundamentals & Scalability",
                  duration: "45m 00s",
                  videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
                  content: "Welcome to Day 1! In this lesson, we cover system design fundamentals, high availability, vertical vs horizontal scaling, load balancing algorithms, and consistent hashing.",
                  isCompleted: true,
                  assignment: {
                    id: "asg-1",
                    title: "Design a High-Availability Load Balancer Strategy",
                    deadline: "2026-08-15",
                    status: "SUBMITTED",
                    marks: "95 / 100",
                    description: "Write a detailed design document comparing Round Robin, Least Connections, and Consistent Hashing for 100,000 req/sec."
                  },
                  resources: [
                    { name: "Day 1 Lecture Slides (PDF)", type: "PDF", size: "3.4 MB", url: "#" },
                    { name: "System Architecture Diagrams (ZIP)", type: "ZIP", size: "12.8 MB", url: "#" }
                  ],
                  quiz: {
                    id: "qz-1",
                    title: "Day 1: Scalability & Load Balancing Quiz",
                    questionsCount: 10,
                    status: "COMPLETED",
                    score: "9 / 10"
                  }
                },
                {
                  id: "day-2",
                  title: "Day 2: Microservices & Event-Driven Architecture",
                  duration: "50m 30s",
                  videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
                  content: "Day 2 covers event-driven microservices architecture, asynchronous message queues (Apache Kafka & RabbitMQ), and distributed saga transactions.",
                  isCompleted: false,
                  assignment: {
                    id: "asg-2",
                    title: "Kafka Event Stream Pipeline Implementation",
                    deadline: "2026-08-18",
                    status: "PENDING",
                    marks: "Pending Grade",
                    description: "Build an event publisher and consumer using Kafka topics with dead-letter queue exception handling."
                  },
                  resources: [
                    { name: "Kafka Setup Cheatsheet", type: "PDF", size: "1.5 MB", url: "#" }
                  ],
                  quiz: {
                    id: "qz-2",
                    title: "Day 2: Microservices & Messaging Quiz",
                    questionsCount: 10,
                    status: "UPCOMING",
                    score: "-"
                  }
                },
                {
                  id: "day-3",
                  title: "Day 3: API Gateway Patterns & Security",
                  duration: "40m 15s",
                  videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
                  content: "Explore API Gateway routing, rate limiting algorithms (Token Bucket, Leaky Bucket), JWT verification, and CORS security headers.",
                  isCompleted: false,
                  resources: [
                    { name: "API Security Blueprint", type: "PDF", size: "2.1 MB", url: "#" }
                  ]
                }
              ],
            },
            {
              id: "mod-2",
              title: "Module 2: Advanced Data Storage & Optimization",
              description: "Database sharding, caching strategies, and performance tuning.",
              lessons: [
                {
                  id: "day-4",
                  title: "Day 4: Database Sharding & Read/Write Splitting",
                  duration: "55m 10s",
                  videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
                  content: "Deep dive into database sharding keys, primary-replica replication, read-write splitting, and split-brain recovery.",
                  isCompleted: false,
                  assignment: {
                    id: "asg-3",
                    title: "Sharding Scheme Simulation",
                    deadline: "2026-08-22",
                    status: "PENDING",
                    marks: "-",
                    description: "Implement a range-based and hash-based sharding function in TypeScript."
                  },
                  resources: [
                    { name: "PostgreSQL Replication Guide", type: "PDF", size: "4.2 MB", url: "#" }
                  ]
                },
                {
                  id: "day-5",
                  title: "Day 5: Caching Strategies & Redis Sentinel Cluster",
                  duration: "38m 40s",
                  videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
                  content: "Master cache-aside, write-through, and write-behind patterns, Redis Sentinel failover, and handling cache stampedes.",
                  isCompleted: false,
                  quiz: {
                    id: "qz-3",
                    title: "Day 5: Caching & Performance Assessment",
                    questionsCount: 12,
                    status: "UPCOMING",
                    score: "-"
                  }
                }
              ],
            },
          ],
        };
      }

      if (fetchedCourse.sections) {
        fetchedCourse.sections.forEach((sec: any) => {
          if (!sec.lessons) sec.lessons = [];
        });
      }

      setCourse(fetchedCourse);
      
      // Auto-select first lesson and set initial media
      if (fetchedCourse.sections && fetchedCourse.sections.length > 0) {
        const firstSec = fetchedCourse.sections[0];
        if (firstSec.lessons && firstSec.lessons.length > 0) {
          const firstLes = firstSec.lessons[0];
          setActiveLesson(firstLes);
          setActiveMedia({
            type: 'lesson',
            id: firstLes.id,
            title: firstLes.title,
            videoUrl: firstLes.videoUrl,
            thumbnailUrl: fetchedCourse.thumbnailUrl,
            content: firstLes.content,
            duration: firstLes.duration
          });
        }
      }
    } catch (err: any) {
      console.error("Course player fetch error", err);
      setError("Unable to load course content. Please check your network connection.");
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
      setRecordings([
        {
          id: "rec-101",
          title: "Module 1 Live Q&A & System Architecture Office Hours",
          courseId: courseId,
          moduleId: "Module 1",
          dayId: "Day 1",
          duration: 3600,
          recordingUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
          thumbnailUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=1600&auto=format&fit=crop",
          status: "RECORDING_AVAILABLE",
          createdAt: new Date().toISOString(),
          creator: { firstName: "Dr. Sarah", lastName: "Chen" }
        }
      ]);
    }
  };

  // Switch Main Video Player Media without scroll jump
  const handleSelectMedia = (media: {
    type: 'intro' | 'lesson' | 'recording';
    id?: string;
    title: string;
    videoUrl?: string;
    thumbnailUrl?: string;
    content?: string;
    duration?: string;
  }) => {
    setActiveMedia(media);
    setIsPlaying(true);
    if (media.type === 'recording' && media.id) {
      if (!watchedRecordings.includes(media.id)) {
        setWatchedRecordings((prev) => [...prev, media.id!]);
      }
      api.patch(`/live-class/recordings/${media.id}/progress`, { positionSec: 0 }).catch(() => null);
    }
  };

  // Play Course Introduction Video inside Main Player
  const handlePlayCourseIntro = () => {
    const introUrl = course?.introVideoUrl || course?.videoUrl || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
    handleSelectMedia({
      type: 'intro',
      title: `${course?.title || "Course"} (Introduction Video)`,
      videoUrl: introUrl,
      thumbnailUrl: course?.thumbnailUrl,
      content: course?.description || "Course Overview & Introduction Video Lecture.",
      duration: "05m 00s"
    });
  };

  // Player Controls
  const togglePlayPause = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().catch(() => null);
      setIsPlaying(true);
    }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);
    setDuration(videoRef.current.duration || 0);

    if (activeMedia?.type === 'recording' && activeMedia.id && Math.floor(videoRef.current.currentTime) % 10 === 0) {
      api.patch(`/live-class/recordings/${activeMedia.id}/progress`, { 
        positionSec: Math.floor(videoRef.current.currentTime) 
      }).catch(() => null);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    videoRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      setIsMuted(val === 0);
    }
  };

  const toggleFullscreen = () => {
    if (!playerContainerRef.current) return;
    if (!document.fullscreenElement) {
      playerContainerRef.current.requestFullscreen().catch(() => null);
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => null);
      setIsFullscreen(false);
    }
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const toggleModuleExpand = (index: number) => {
    setExpandedModules((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const toggleLessonCompletion = (lessonId: string) => {
    setCompletedLessons((prev) => 
      prev.includes(lessonId) ? prev.filter((id) => id !== lessonId) : [...prev, lessonId]
    );
  };

  const handleSaveNotes = () => {
    localStorage.setItem(`course_notes_${courseId}`, studentNotes);
    setIsNotesSaved(true);
    setTimeout(() => setIsNotesSaved(false), 3000);
  };

  // Metrics Calculations
  const totalLessonsCount = course?.sections?.reduce((acc: number, sec: any) => acc + (sec.lessons?.length || 0), 0) || 0;
  const completedLessonsCount = completedLessons.length;
  const lessonProgressPercent = totalLessonsCount > 0 ? Math.round((completedLessonsCount / totalLessonsCount) * 100) : 0;
  
  const totalRecordingsCount = Math.max(1, recordings.length);
  const recordingWatchedPercent = Math.round((watchedRecordings.length / totalRecordingsCount) * 100);
  
  const attendancePercent = Math.round((attendanceCount / totalClassesCount) * 100);

  // Flattened lists
  const allAssignments: any[] = [];
  const allResources: any[] = [];
  const allQuizzes: any[] = [];

  if (course?.sections) {
    course.sections.forEach((sec: any) => {
      sec.lessons?.forEach((les: any) => {
        if (les.assignment) allAssignments.push({ ...les.assignment, lessonTitle: les.title, moduleTitle: sec.title });
        if (les.resources) les.resources.forEach((r: any) => allResources.push({ ...r, lessonTitle: les.title }));
        if (les.quiz) allQuizzes.push({ ...les.quiz, lessonTitle: les.title, moduleTitle: sec.title });
      });
    });
  }

  // Loading Skeleton State
  if (isLoading) {
    return (
      <div className="flex flex-col min-h-[calc(100vh-6rem)] bg-gray-950 text-white">
        <div className="flex items-center justify-between p-4 bg-gray-900 border-b border-gray-800 animate-pulse">
          <div className="h-6 w-48 bg-gray-800 rounded"></div>
          <div className="h-8 w-32 bg-gray-800 rounded"></div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 max-w-7xl mx-auto w-full">
          <div className="lg:col-span-8 space-y-4">
            <div className="w-full aspect-video max-h-[380px] bg-gray-900 rounded-2xl animate-pulse"></div>
            <div className="h-20 bg-gray-900 rounded-2xl animate-pulse"></div>
          </div>
          <div className="lg:col-span-4 h-96 bg-gray-900 rounded-2xl animate-pulse hidden lg:block"></div>
        </div>
      </div>
    );
  }

  // Error State
  if (error || !course) {
    return (
      <div className="flex flex-col min-h-[calc(100vh-6rem)] bg-gray-950 items-center justify-center text-white p-6">
        <div className="max-w-md w-full bg-gray-900 border border-gray-800 rounded-2xl p-8 text-center space-y-4 shadow-2xl">
          <AlertCircle size={48} className="mx-auto text-red-500" />
          <h2 className="text-xl font-bold text-white">Unable to Load Course</h2>
          <p className="text-xs text-gray-400">{error || "The requested course could not be retrieved."}</p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button 
              onClick={fetchCourse}
              className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer"
            >
              <RefreshCw size={14} /> Retry
            </button>
            <Link href="/student" className="px-5 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-bold text-xs">
              Return to Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-950 text-gray-100 -m-4 md:-m-8">
      
      {/* Top Header Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between px-4 md:px-6 py-3 bg-gray-900/95 backdrop-blur border-b border-gray-800 shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/student" className="text-gray-400 hover:text-white transition-colors flex items-center gap-2 text-xs font-semibold">
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
          <div className="h-5 w-px bg-gray-800 hidden sm:block"></div>
          <h1 className="text-sm font-bold truncate max-w-xs md:max-w-md hidden sm:block text-gray-100">{course.title}</h1>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={handlePlayCourseIntro}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-400 rounded-lg text-xs font-bold transition-colors border border-indigo-500/30 cursor-pointer"
          >
            <PlayCircle size={14} /> Play Course Intro
          </button>
          <button 
            onClick={() => setIsSearchOpen(true)}
            className="flex items-center gap-2 px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-lg text-xs font-semibold transition-colors border border-gray-700/60 cursor-pointer"
          >
            <Search size={14} /> Search Course
          </button>
          <button 
            onClick={() => setShowAiTutor(!showAiTutor)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${showAiTutor ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' : 'bg-gray-800 text-indigo-400 hover:bg-gray-700 border border-indigo-500/20'}`}
          >
            <BrainCircuit size={15} /> AI Tutor
          </button>
        </div>
      </div>

      {/* Main Single-Scroll Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-4 md:p-6 max-w-7xl mx-auto w-full items-start">
        
        {/* Left Primary Column: Constrained Video Player & Information */}
        <div className="lg:col-span-8 space-y-5 min-w-0">
          
          {/* STEP 1: Constrained Aspect-Video Player (max-height 380px/420px) */}
          <div 
            ref={playerContainerRef}
            className="relative w-full aspect-video max-h-[380px] md:max-h-[420px] bg-black rounded-2xl border border-gray-800 overflow-hidden shadow-2xl group shrink-0"
          >
            {activeMedia?.videoUrl ? (
              <>
                <video 
                  ref={videoRef}
                  src={activeMedia.videoUrl}
                  poster={activeMedia.thumbnailUrl || course.thumbnailUrl}
                  onTimeUpdate={handleTimeUpdate}
                  onEnded={() => setIsPlaying(false)}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  className="w-full h-full object-contain cursor-pointer"
                  onClick={togglePlayPause}
                  autoPlay
                />

                {/* Controls Overlay */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent p-3 space-y-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <input 
                    type="range" 
                    min={0} 
                    max={duration || 100} 
                    value={currentTime}
                    onChange={handleSeek}
                    className="w-full h-1 bg-gray-700 accent-indigo-500 rounded-lg cursor-pointer"
                  />

                  <div className="flex items-center justify-between text-xs text-white">
                    <div className="flex items-center gap-3">
                      <button onClick={togglePlayPause} className="hover:text-indigo-400 cursor-pointer">
                        {isPlaying ? <Pause size={18} /> : <Play size={18} />}
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button onClick={toggleMute} className="hover:text-indigo-400 cursor-pointer">
                          {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                        </button>
                        <input 
                          type="range" 
                          min={0} 
                          max={1} 
                          step={0.05} 
                          value={isMuted ? 0 : volume} 
                          onChange={handleVolumeChange}
                          className="w-16 h-1 bg-gray-700 accent-indigo-500 rounded cursor-pointer hidden sm:block"
                        />
                      </div>

                      <span className="text-[11px] font-mono text-gray-300">
                        {formatTime(currentTime)} / {formatTime(duration)}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        activeMedia.type === 'intro' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' :
                        activeMedia.type === 'recording' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                        'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                      }`}>
                        {activeMedia.type === 'intro' ? 'Course Intro' : activeMedia.type === 'recording' ? 'Live Recording' : 'Lesson Video'}
                      </span>

                      <div className="flex items-center gap-1 bg-gray-800/80 px-2 py-0.5 rounded text-[11px]">
                        {[0.75, 1.0, 1.25, 1.5, 2.0].map((spd) => (
                          <button
                            key={spd}
                            onClick={() => handleSpeedChange(spd)}
                            className={`px-1 rounded ${playbackSpeed === spd ? 'font-bold text-indigo-400 bg-gray-700' : 'text-gray-400 hover:text-white'}`}
                          >
                            {spd}x
                          </button>
                        ))}
                      </div>

                      <button onClick={toggleFullscreen} className="hover:text-indigo-400 cursor-pointer">
                        <Maximize2 size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-gray-900 to-black p-6 text-center">
                <img 
                  src={course.thumbnailUrl || "https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=1600&auto=format&fit=crop"} 
                  alt="Lesson Thumbnail" 
                  className="w-full h-full object-cover opacity-20 absolute inset-0 cursor-pointer"
                  onClick={handlePlayCourseIntro}
                />
                <div className="relative z-10 space-y-3">
                  <button 
                    onClick={handlePlayCourseIntro}
                    className="w-16 h-16 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full flex items-center justify-center shadow-2xl transition-transform hover:scale-110 mx-auto cursor-pointer"
                  >
                    <PlayCircle size={36} className="ml-1" />
                  </button>
                  <h3 className="text-base md:text-lg font-bold text-white">Click to Play Course Intro Video</h3>
                  <p className="text-xs text-gray-400 max-w-md mx-auto">
                    {course.description || "No introduction video available."}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Currently Selected Media Title Bar */}
          {activeMedia && (
            <div className="p-3.5 bg-gray-900 border border-gray-800 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-400 text-[10px] font-bold rounded uppercase tracking-wider">
                  {activeMedia.type === 'recording' ? 'Recorded Live Session' : activeMedia.duration || 'Video'}
                </span>
                <span className="text-xs font-bold text-white truncate max-w-md">{activeMedia.title}</span>
              </div>

              {activeLesson && activeMedia.type === 'lesson' && (
                <button
                  onClick={() => toggleLessonCompletion(activeLesson.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    completedLessons.includes(activeLesson.id) 
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' 
                      : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md'
                  }`}
                >
                  {completedLessons.includes(activeLesson.id) ? (
                    <>
                      <CheckCircle size={14} /> Completed
                    </>
                  ) : (
                    <>
                      <Check size={14} /> Mark Complete
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {/* STEP 3 & 4: Progress & Attendance Cards (Immediately Visible Below Video) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 bg-gray-900 border border-gray-800 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Lesson Progress</span>
                <p className="text-base font-extrabold text-indigo-400 mt-0.5">{lessonProgressPercent}%</p>
                <p className="text-[10px] text-gray-500">{completedLessonsCount} of {totalLessonsCount} lessons done</p>
              </div>
              <BookOpen size={20} className="text-indigo-400/60" />
            </div>

            <div className="p-3.5 bg-gray-900 border border-gray-800 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Recording Watched</span>
                <p className="text-base font-extrabold text-emerald-400 mt-0.5">{recordingWatchedPercent}%</p>
                <p className="text-[10px] text-gray-500">{watchedRecordings.length} of {totalRecordingsCount} recordings streamed</p>
              </div>
              <Video size={20} className="text-emerald-400/60" />
            </div>

            <div className="p-3.5 bg-gray-900 border border-gray-800 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Live Attendance</span>
                <p className="text-base font-extrabold text-amber-400 mt-0.5">{attendancePercent}%</p>
                <p className="text-[10px] text-gray-500">{attendanceCount} of {totalClassesCount} sessions attended</p>
              </div>
              <UserCheck size={20} className="text-amber-400/60" />
            </div>
          </div>

          {/* STEP 4 & 7: Navigation Tabs Bar */}
          <div className="space-y-4">
            <div className="flex space-x-1 border-b border-gray-800 pb-2 overflow-x-auto scrollbar-none">
              {[
                { id: 'overview', label: '📌 Overview' },
                { id: 'daily-content', label: '🗓️ Daily Content' },
                { id: 'live-classes', label: '🔴 Live Classes' },
                { id: 'recordings', label: '📹 Recordings' },
                { id: 'assignments', label: '📝 Assignments' },
                { id: 'resources', label: '📚 Resources' },
                { id: 'quizzes', label: '🧪 Quizzes' },
                { id: 'notes', label: '📓 My Notes' }
              ].map((tab) => (
                <button 
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-all whitespace-nowrap cursor-pointer ${
                    activeTab === tab.id 
                      ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' 
                      : 'text-gray-400 hover:text-white hover:bg-gray-800/60'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-4 text-gray-300 text-xs md:text-sm leading-relaxed">
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-gray-800 pb-2.5">
                    <h3 className="text-sm font-bold text-white flex items-center gap-2">
                      <BookOpen size={16} className="text-indigo-400" /> About this Course
                    </h3>
                    <button 
                      onClick={handlePlayCourseIntro}
                      className="px-3 py-1 bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 text-xs font-bold rounded-xl border border-purple-500/30 flex items-center gap-1.5 cursor-pointer"
                    >
                      <PlayCircle size={14} /> Stream Course Intro Video
                    </button>
                  </div>
                  <p className="text-gray-400 text-xs leading-relaxed">{course.description}</p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                    <div className="p-3 bg-gray-950/60 border border-gray-800 rounded-xl">
                      <span className="text-[10px] text-gray-500 font-bold uppercase">Estimated Duration</span>
                      <p className="font-bold text-white text-xs mt-0.5">{course.duration || "12 Weeks • Self-paced"}</p>
                    </div>
                    <div className="p-3 bg-gray-950/60 border border-gray-800 rounded-xl">
                      <span className="text-[10px] text-gray-500 font-bold uppercase">Difficulty Level</span>
                      <p className="font-bold text-white text-xs mt-0.5">{course.level || "Intermediate"}</p>
                    </div>
                    <div className="p-3 bg-gray-950/60 border border-gray-800 rounded-xl">
                      <span className="text-[10px] text-gray-500 font-bold uppercase">Certificate Status</span>
                      <p className="font-bold text-emerald-400 text-xs mt-0.5 flex items-center gap-1">
                        <Award size={14} /> Eligible upon completion
                      </p>
                    </div>
                  </div>
                </div>

                {/* Objectives */}
                {course.objectives && (
                  <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-3">
                    <h4 className="text-xs font-bold text-white flex items-center gap-2">
                      <CheckSquare size={15} className="text-emerald-400" /> Learning Objectives
                    </h4>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs text-gray-300">
                      {course.objectives.map((obj: string, i: number) => (
                        <li key={i} className="flex items-start gap-2 bg-gray-950/40 p-2.5 rounded-lg border border-gray-800/60">
                          <CheckCircle size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {/* DAILY CONTENT TAB (All 7 Items) */}
            {activeTab === 'daily-content' && (
              <div className="space-y-4">
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-gray-800 pb-3">
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <Calendar size={15} className="text-indigo-400" />
                      Daily Breakdown for {activeLesson?.title || "Today's Lesson"}
                    </h3>
                    <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                      {completedLessons.includes(activeLesson?.id) ? "Lesson Completed" : "In Progress"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {/* 1. Lesson Video */}
                    <div className="p-3.5 bg-gray-950 border border-gray-800 rounded-xl space-y-2 flex flex-col justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <PlayCircle size={16} className="text-indigo-400 shrink-0" />
                          <h4 className="text-xs font-bold text-white">▶ Lesson Video</h4>
                        </div>
                        <p className="text-[11px] text-gray-400 line-clamp-2">{activeLesson?.title || "Lecture Video"}</p>
                      </div>
                      <button 
                        onClick={() => activeLesson && handleSelectMedia({
                          type: 'lesson',
                          id: activeLesson.id,
                          title: activeLesson.title,
                          videoUrl: activeLesson.videoUrl,
                          duration: activeLesson.duration
                        })}
                        className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg cursor-pointer flex items-center justify-center gap-1 mt-2"
                      >
                        ▶ Stream Video
                      </button>
                    </div>

                    {/* 2. Live Class Recording */}
                    <div className="p-3.5 bg-indigo-950/40 border border-indigo-500/30 rounded-xl space-y-2 flex flex-col justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <Video size={16} className="text-emerald-400 shrink-0" />
                          <h4 className="text-xs font-bold text-white">📹 Live Recording</h4>
                        </div>
                        <p className="text-[11px] text-gray-400">
                          {recordings.length > 0 ? "Classroom recording ready." : "Recording available post-session."}
                        </p>
                      </div>
                      {recordings.length > 0 ? (
                        <button
                          onClick={() => handleSelectMedia({
                            type: 'recording',
                            id: recordings[0].id,
                            title: recordings[0].title,
                            videoUrl: recordings[0].recordingUrl,
                            thumbnailUrl: recordings[0].thumbnailUrl,
                            duration: "60m 00s"
                          })}
                          className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-lg shadow cursor-pointer flex items-center justify-center gap-1 mt-2"
                        >
                          ▶ Watch Recording
                        </button>
                      ) : (
                        <span className="text-[10px] text-amber-400 italic block mt-2">Processing</span>
                      )}
                    </div>

                    {/* 3. Live Class */}
                    <div className="p-3.5 bg-red-950/30 border border-red-500/30 rounded-xl space-y-2 flex flex-col justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                          </span>
                          <h4 className="text-xs font-bold text-white">🔴 Live Class</h4>
                        </div>
                        <p className="text-[11px] text-gray-400">Live Office Hours Session</p>
                      </div>
                      <Link href={`/student/live-room/lms-room-1`}>
                        <button className="w-full px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-lg cursor-pointer flex items-center justify-center gap-1 mt-2">
                          🔴 Join Room
                        </button>
                      </Link>
                    </div>

                    {/* 4. Notes */}
                    <div className="p-3.5 bg-gray-950 border border-gray-800 rounded-xl space-y-2 flex flex-col justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <FileText size={16} className="text-blue-400 shrink-0" />
                          <h4 className="text-xs font-bold text-white">📄 Lecture Notes</h4>
                        </div>
                        <p className="text-[11px] text-gray-400">Cheat sheet & takeaways.</p>
                      </div>
                      <button 
                        onClick={() => setActiveTab('notes')}
                        className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-blue-400 text-xs font-bold rounded-lg cursor-pointer flex items-center justify-center gap-1 mt-2"
                      >
                        Open Notes →
                      </button>
                    </div>

                    {/* 5. Resources */}
                    <div className="p-3.5 bg-gray-950 border border-gray-800 rounded-xl space-y-2 flex flex-col justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <BookOpen size={16} className="text-teal-400 shrink-0" />
                          <h4 className="text-xs font-bold text-white">📥 Resources</h4>
                        </div>
                        <p className="text-[11px] text-gray-400">PDF slides & ZIP files.</p>
                      </div>
                      <button 
                        onClick={() => setActiveTab('resources')}
                        className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-teal-400 text-xs font-bold rounded-lg cursor-pointer flex items-center justify-center gap-1 mt-2"
                      >
                        Download →
                      </button>
                    </div>

                    {/* 6. Assignment */}
                    <div className="p-3.5 bg-gray-950 border border-gray-800 rounded-xl space-y-2 flex flex-col justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <FileCheck size={16} className="text-purple-400 shrink-0" />
                          <h4 className="text-xs font-bold text-white">📝 Assignment</h4>
                        </div>
                        <p className="text-[11px] text-gray-400 truncate">
                          {activeLesson?.assignment ? activeLesson.assignment.title : "Coding exercise."}
                        </p>
                      </div>
                      <button 
                        onClick={() => setActiveTab('assignments')}
                        className="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-purple-400 text-xs font-bold rounded-lg cursor-pointer flex items-center justify-center gap-1 mt-2"
                      >
                        View Assignment →
                      </button>
                    </div>

                    {/* 7. Quiz */}
                    <div className="p-3.5 bg-gray-950 border border-gray-800 rounded-xl space-y-2 flex flex-col justify-between sm:col-span-2 lg:col-span-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <HelpCircle size={16} className="text-rose-400 shrink-0" />
                          <h4 className="text-xs font-bold text-white">❓ Assessment Quiz</h4>
                        </div>
                        <span className="text-[10px] text-gray-400">10 Questions</span>
                      </div>
                      <button 
                        onClick={() => setActiveTab('quizzes')}
                        className="px-4 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-lg cursor-pointer flex items-center justify-center gap-1 self-end mt-2"
                      >
                        Take Quiz
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* LIVE CLASSES TAB */}
            {activeTab === 'live-classes' && (
              <div className="space-y-3">
                <div className="bg-indigo-950/40 border border-indigo-500/30 rounded-2xl p-5 space-y-3">
                  <div className="flex items-center justify-between border-b border-indigo-500/20 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                      </span>
                      <h3 className="text-sm font-bold text-white">Live Classroom Sessions</h3>
                    </div>
                    <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-[10px] font-bold rounded-full border border-red-500/30">
                      WebRTC LiveKit Protected
                    </span>
                  </div>

                  <div className="p-3.5 bg-gray-950/80 border border-gray-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h4 className="font-bold text-xs sm:text-sm text-white">Module 1 Live Q&A & Architecture Office Hours</h4>
                      <p className="text-xs text-gray-400 mt-0.5">Instructor: Dr. Sarah Chen • Interactive Classroom</p>
                    </div>
                    <Link href={`/student/live-room/lms-room-1`}>
                      <button className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-2 cursor-pointer transition-transform hover:scale-105 shrink-0">
                        🔴 Join Live Room
                      </button>
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* RECORDINGS TAB */}
            {activeTab === 'recordings' && (
              <div className="space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-gray-800">
                  <h3 className="text-xs font-bold text-white flex items-center gap-2">
                    <Video className="text-indigo-400" size={15} /> Recorded Live Classes Archive
                  </h3>
                  <button
                    onClick={() => setIsSearchOpen(true)}
                    className="px-3 py-1.5 bg-indigo-600/20 text-indigo-400 text-xs font-bold rounded-lg border border-indigo-500/30 flex items-center gap-1.5 cursor-pointer hover:bg-indigo-600/30 transition-all"
                  >
                    <Search size={13} /> Search Recordings
                  </button>
                </div>

                {recordings.length === 0 ? (
                  <div className="p-6 text-center bg-gray-900/50 rounded-2xl border border-dashed border-gray-800 text-gray-500 text-xs space-y-1">
                    <Video size={28} className="mx-auto text-gray-600" />
                    <p>No recorded live classes available for this course yet.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {recordings.map((rec) => (
                      <div key={rec.id} className="p-3.5 bg-gray-900 border border-gray-800 rounded-2xl space-y-2 flex flex-col justify-between hover:border-gray-700 transition-colors">
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold rounded-full border border-emerald-500/20">
                              Recording Available
                            </span>
                            <span className="text-[10px] text-gray-500">{new Date(rec.createdAt || Date.now()).toLocaleDateString()}</span>
                          </div>
                          <h4 className="font-bold text-xs text-white line-clamp-1">{rec.title}</h4>
                          <p className="text-[10px] text-gray-400 mt-0.5">{rec.moduleId || "Module 1"} • {rec.dayId || "Day 1"}</p>
                        </div>

                        <div className="pt-2 border-t border-gray-800/80 flex items-center justify-between">
                          <span className="text-[10px] text-gray-400">Duration: {Math.round((rec.duration || 3600)/60)} mins</span>
                          <button
                            onClick={() => handleSelectMedia({
                              type: 'recording',
                              id: rec.id,
                              title: rec.title,
                              videoUrl: rec.recordingUrl,
                              thumbnailUrl: rec.thumbnailUrl,
                              duration: "60m 00s"
                            })}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition-all cursor-pointer flex items-center gap-1.5"
                          >
                            ▶ Watch Recording
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ASSIGNMENTS TAB */}
            {activeTab === 'assignments' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-gray-800">
                  <h3 className="text-xs font-bold text-white flex items-center gap-2">
                    <FileCheck className="text-purple-400" size={15} /> Course Assignments
                  </h3>
                  <div className="flex gap-1.5">
                    {['all', 'pending', 'submitted'].map((f) => (
                      <button
                        key={f}
                        onClick={() => setAssignmentFilter(f)}
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-lg capitalize cursor-pointer transition-all ${
                          assignmentFilter === f ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-400 hover:text-white'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  {allAssignments
                    .filter((a) => assignmentFilter === 'all' || a.status.toLowerCase() === assignmentFilter)
                    .map((asg) => (
                      <div key={asg.id} className="p-3.5 bg-gray-900 border border-gray-800 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                              asg.status === 'SUBMITTED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'
                            }`}>
                              {asg.status}
                            </span>
                            <span className="text-[10px] text-gray-400 font-medium">Deadline: {asg.deadline}</span>
                          </div>
                          <h4 className="font-bold text-xs text-white">{asg.title}</h4>
                          <p className="text-[11px] text-gray-400">{asg.description}</p>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-xs font-bold text-gray-300 bg-gray-950 px-3 py-1 rounded-lg border border-gray-800">
                            {asg.marks}
                          </span>
                          <button className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl cursor-pointer shadow">
                            Submit Solution
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* RESOURCES TAB */}
            {activeTab === 'resources' && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-white flex items-center gap-2 pb-2 border-b border-gray-800">
                  <BookOpen className="text-emerald-400" size={15} /> Reference Files
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {allResources.map((res, idx) => (
                    <div key={idx} className="p-3.5 bg-gray-900 border border-gray-800 rounded-2xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold text-[11px]">
                          {res.type}
                        </div>
                        <div>
                          <h4 className="font-bold text-xs text-white">{res.name}</h4>
                          <p className="text-[10px] text-gray-400">{res.size} • {res.lessonTitle}</p>
                        </div>
                      </div>
                      <button className="p-1.5 bg-gray-800 hover:bg-gray-700 text-gray-200 rounded-lg cursor-pointer transition-colors">
                        <Download size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* QUIZZES TAB */}
            {activeTab === 'quizzes' && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-white flex items-center gap-2 pb-2 border-b border-gray-800">
                  <HelpCircle className="text-rose-400" size={15} /> Quizzes & Assessments
                </h3>

                <div className="space-y-2.5">
                  {allQuizzes.map((qz) => (
                    <div key={qz.id} className="p-3.5 bg-gray-900 border border-gray-800 rounded-2xl flex items-center justify-between">
                      <div className="space-y-1">
                        <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                          qz.status === 'COMPLETED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
                        }`}>
                          {qz.status}
                        </span>
                        <h4 className="font-bold text-xs text-white">{qz.title}</h4>
                        <p className="text-[10px] text-gray-400">{qz.questionsCount} Multiple Choice Questions • Score: {qz.score}</p>
                      </div>
                      <button className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl cursor-pointer shadow">
                        {qz.status === 'COMPLETED' ? 'Retake Quiz' : 'Start Quiz'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* NOTES TAB */}
            {activeTab === 'notes' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-gray-800">
                  <h3 className="text-xs font-bold text-white flex items-center gap-2">
                    <FileText className="text-blue-400" size={15} /> Personal Notes
                  </h3>
                  {isNotesSaved && (
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1 animate-fade-in">
                      <Check size={14} /> Saved locally
                    </span>
                  )}
                </div>

                <textarea 
                  value={studentNotes}
                  onChange={(e) => setStudentNotes(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-800 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[180px] text-xs text-gray-200 leading-relaxed"
                  placeholder="Take personal notes for this course. Your notes will automatically save..."
                ></textarea>

                <button 
                  onClick={handleSaveNotes}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs shadow transition-all cursor-pointer"
                >
                  Save Notes
                </button>
              </div>
            )}

          </div>
        </div>

        {/* STEP 2: Right Sticky Course Content Sidebar (Header Anchored, Only Lesson List Scrolls) */}
        <div className="lg:col-span-4 sticky top-16 w-full">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl flex flex-col max-h-[calc(100vh-5rem)] overflow-hidden shadow-xl">
            
            {/* Fixed Sidebar Header with Progress Bar */}
            <div className="p-4 border-b border-gray-800 bg-gray-900/90 space-y-2.5 shrink-0">
              <div className="flex justify-between items-center font-bold text-xs text-white">
                <span className="flex items-center gap-1.5">
                  <Layers3 size={15} className="text-indigo-400" /> Course Content
                </span>
                <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                  {completedLessonsCount} / {totalLessonsCount}
                </span>
              </div>
              
              <div className="space-y-1">
                <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full rounded-full transition-all duration-500"
                    style={{ width: `${lessonProgressPercent}%` }}
                  ></div>
                </div>
                <p className="text-[10px] font-semibold text-gray-400 text-right">{lessonProgressPercent}% Completed</p>
              </div>
            </div>

            {/* Inner Lesson Accordion List (ONLY THIS SCROLLS) */}
            <div className="flex-1 overflow-y-auto p-2 space-y-2 max-h-[calc(100vh-14rem)] divide-y divide-gray-800/40 custom-scrollbar">
              {course.sections?.map((section: any, sIdx: number) => {
                const isExpanded = expandedModules[sIdx] !== false;
                return (
                  <div key={section.id} className="pt-2 first:pt-0">
                    <button 
                      onClick={() => toggleModuleExpand(sIdx)}
                      className="w-full p-2.5 bg-gray-950/60 hover:bg-gray-800/80 rounded-xl transition-colors flex items-center justify-between text-left cursor-pointer border border-gray-800/60"
                    >
                      <div className="pr-2 min-w-0">
                        <h4 className="text-xs font-bold text-white uppercase tracking-wide truncate">
                          Module {sIdx + 1}: {section.title}
                        </h4>
                        <p className="text-[10px] text-gray-400 mt-0.5">
                          {section.lessons?.length || 0} Lessons
                        </p>
                      </div>
                      {isExpanded ? <ChevronDown size={15} className="text-gray-400 shrink-0" /> : <ChevronRight size={15} className="text-gray-400 shrink-0" />}
                    </button>

                    {isExpanded && (
                      <ul className="py-1.5 px-1 space-y-1">
                        {section.lessons?.map((lesson: any) => {
                          const isActive = activeLesson?.id === lesson.id && activeMedia?.type === 'lesson';
                          const isDone = completedLessons.includes(lesson.id);

                          return (
                            <li key={lesson.id}>
                              <button 
                                onClick={() => {
                                  setActiveLesson(lesson);
                                  handleSelectMedia({
                                    type: 'lesson',
                                    id: lesson.id,
                                    title: lesson.title,
                                    videoUrl: lesson.videoUrl,
                                    duration: lesson.duration
                                  });
                                }}
                                className={`w-full text-left flex items-start gap-2.5 p-2 rounded-xl transition-all cursor-pointer ${
                                  isActive 
                                    ? 'bg-indigo-600/20 border border-indigo-500/40 text-white shadow-sm' 
                                    : 'hover:bg-gray-800/60 border border-transparent text-gray-300'
                                }`}
                              >
                                {isDone ? (
                                  <CheckCircle size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                                ) : (
                                  <PlayCircle size={14} className={`${isActive ? 'text-indigo-400' : 'text-gray-500'} shrink-0 mt-0.5`} />
                                )}
                                <div className="min-w-0 flex-1">
                                  <p className={`text-xs ${isActive ? 'font-bold text-white' : 'font-medium text-gray-300'} truncate`}>
                                    {lesson.title}
                                  </p>
                                  <span className="text-[10px] text-gray-500 block mt-0.5">{lesson.duration || "10 min"}</span>
                                </div>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Sidebar Bottom Shortcuts */}
            <div className="p-3 bg-gray-950 border-t border-gray-800 grid grid-cols-2 gap-2 text-[10px] font-bold text-gray-400 shrink-0">
              <button 
                onClick={() => setActiveTab('live-classes')}
                className="p-2 bg-gray-900 hover:bg-gray-800 rounded-lg text-center truncate cursor-pointer transition-colors"
              >
                🔴 Live Classes
              </button>
              <button 
                onClick={() => setActiveTab('recordings')}
                className="p-2 bg-gray-900 hover:bg-gray-800 rounded-lg text-center truncate cursor-pointer transition-colors"
              >
                📹 Recordings
              </button>
            </div>
          </div>
        </div>

      </div>

      {/* Search Modal Overlay */}
      <RecordedClassSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectRecording={(rec) => {
          handleSelectMedia({
            type: 'recording',
            id: rec.id,
            title: rec.title,
            videoUrl: rec.recordingUrl,
            thumbnailUrl: rec.thumbnailUrl,
            duration: "60m 00s"
          });
        }}
      />
    </div>
  );
}
