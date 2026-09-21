"use client";

import React, { useState, useEffect, useRef } from "react";
import api from "@/lib/api";
import {
  Play, Pause, Volume2, Maximize, Clock, CheckCircle2, Lock, FileText, Download,
  Bookmark, MessageSquare, StickyNote, ShieldAlert, Sparkles, Plus,
  ChevronRight, FastForward, Rewind, Layers

} from "lucide-react";
import { motion } from "framer-motion";
import LiveKitRoom from "@/components/livekit/LiveKitRoom";

export default function EnterpriseCourseLearningPlayerPage({ params }: { params: { courseId: string } }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [activeTab, setActiveTab] = useState<"OVERVIEW" | "NOTES" | "QA" | "PDF" | "RESOURCES">("OVERVIEW");
  const [activeLiveRoom, setActiveLiveRoom] = useState<string | null>(null);
  const [currentLesson, setCurrentLesson] = useState<any>({
    id: "l1",
    title: "1. Load Balancing & Consistent Hashing",
    duration: "18:20",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    hasLiveClass: true,
    liveRoomName: "room-fs-101",
  });

  const [notes, setNotes] = useState<any[]>([]);
  const [newNoteContent, setNewNoteContent] = useState("");
  const [questions, setQuestions] = useState<any[]>([]);
  const [newQuestionContent, setNewQuestionContent] = useState("");
  const [pdfHighlightColor, setPdfHighlightColor] = useState("yellow");

  useEffect(() => {
    fetchLessonData();
  }, [currentLesson.id]);

  const fetchLessonData = async () => {
    try {
      const [notesRes, qaRes] = await Promise.all([
        api.get(`/live-class/notes/${currentLesson.id}`),
        api.get(`/live-class/questions/${currentLesson.id}`),
      ]);
      setNotes(notesRes.data || []);
      setQuestions(qaRes.data || []);
    } catch {
      setNotes([
        { id: "n1", timestamp: 45, content: "Consistent Hashing prevents total cache re-mapping on node failure." },
      ]);
      setQuestions([
        { id: "q1", timestamp: 120, question: "What is the Virtual Node multiplier in DynamoDB?", isResolved: true, reply: "Typically 100 to 250 virtual nodes per physical host." },
      ]);
    }
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      setDuration(videoRef.current.duration || 0);
    }
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) videoRef.current.playbackRate = speed;
  };

  const jumpToTimestamp = (timeSec: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = timeSec;
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteContent.trim()) return;
    const time = currentTime;
    const newN = { id: Date.now().toString(), timestamp: time, content: newNoteContent };
    setNotes(prev => [...prev, newN]);
    const text = newNoteContent;
    setNewNoteContent("");

    try {
      await api.post('/live-class/notes', { lessonId: currentLesson.id, timestamp: time, content: text });
    } catch {
      // Optimistic update retained
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionContent.trim()) return;
    const time = currentTime;
    const newQ = { id: Date.now().toString(), timestamp: time, question: newQuestionContent, isResolved: false };
    setQuestions(prev => [...prev, newQ]);
    const text = newQuestionContent;
    setNewQuestionContent("");

    try {
      await api.post('/live-class/questions', { lessonId: currentLesson.id, timestamp: time, question: text });
    } catch {
      // Optimistic update retained
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  const curriculum = [
    { id: "l1", title: "1. Load Balancing & Consistent Hashing", duration: "18:20", isCompleted: true },
    { id: "l2", title: "2. Database Sharding & Read Replicas", duration: "24:10", isCompleted: false },
    { id: "l3", title: "3. Microservices Event-Driven Architecture", duration: "32:00", isLocked: true },
    { id: "l4", title: "Module 1 Assessment Test", duration: "20 mins", isLocked: true },
  ];

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-4rem)] -m-4 md:-m-8 bg-gray-950 font-sans text-white overflow-hidden">
      
      {/* LEFT MAIN AREA: PLAYER & INTERACTIVE TABS */}
      <div className="flex-1 flex flex-col overflow-y-auto">
        
        {/* CUSTOM VIDEO PLAYER WITH DYNAMIC WATERMARK OR LIVE CLASS */}
        {activeLiveRoom ? (
          <div className="relative w-full aspect-video bg-black flex items-center justify-center border-b border-gray-800">
            <LiveKitRoom roomName={activeLiveRoom} isHost={false} inline={true} onClose={() => setActiveLiveRoom(null)} />
          </div>
        ) : (
          <div className="relative w-full aspect-video bg-black flex items-center justify-center border-b border-gray-800 group">
          <video
            ref={videoRef}
            src={currentLesson.videoUrl}
            onTimeUpdate={handleTimeUpdate}
            className="w-full h-full object-contain"
          />

          {/* Dynamic Watermark Anti-Piracy Overlay */}
          <div className="absolute top-8 left-1/3 text-white/20 text-xs font-mono select-none pointer-events-none animate-pulse">
            deekshith@lms.com • IP: 157.48.92.10 • {new Date().toLocaleDateString()}
          </div>

          {/* Video Controls Overlay */}
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={currentTime}
              onChange={(e) => {
                const time = Number(e.target.value);
                setCurrentTime(time);
                if (videoRef.current) videoRef.current.currentTime = time;
              }}
              className="w-full accent-indigo-500 cursor-pointer h-1.5 rounded-lg"
            />

            <div className="flex justify-between items-center text-xs">
              <div className="flex items-center gap-3">
                <button onClick={togglePlay} className="p-1 hover:text-indigo-400">
                  {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                </button>
                <span>{formatTime(currentTime)} / {formatTime(duration)}</span>
              </div>

              {/* Playback Speed Controls */}
              <div className="flex items-center gap-2">
                {[0.75, 1, 1.25, 1.5, 2].map((s) => (
                  <button
                    key={s}
                    onClick={() => handleSpeedChange(s)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      playbackSpeed === s ? "bg-indigo-600 text-white" : "bg-gray-800 text-gray-300 hover:bg-gray-700"
                    }`}
                  >
                    {s}x
                  </button>
                ))}
              </div>
            </div>
          </div>
          </div>
        )}

        {/* INTERACTIVE TABS HEADER */}
        <div className="p-6 flex-1 flex flex-col space-y-4">
          <div className="flex justify-between items-start border-b border-gray-800 pb-4">
            <div>
              <span className="text-[10px] font-bold uppercase text-indigo-400 tracking-wider">System Design MasterClass</span>
              <h1 className="text-xl font-black mt-1 flex items-center gap-3">
                {currentLesson.title}
                {currentLesson.hasLiveClass && !activeLiveRoom && (
                  <span className="px-2 py-0.5 bg-red-600 animate-pulse text-white text-xs font-bold rounded-md flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                    LIVE NOW
                  </span>
                )}
              </h1>
            </div>
            <div className="flex items-center gap-3">
              {currentLesson.hasLiveClass && !activeLiveRoom && (
                <button
                  onClick={() => setActiveLiveRoom(currentLesson.liveRoomName || "room-default")}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-lg transition-colors flex items-center gap-2 cursor-pointer"
                >
                  <Play size={14} /> Join Live Class
                </button>
              )}
              <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-bold rounded-full border border-emerald-500/20">
                HD DRM Encrypted
              </span>
            </div>
          </div>

          <div className="flex gap-4 border-b border-gray-800 pb-2 text-xs font-bold">
            {[
              { id: "OVERVIEW", label: "Overview", icon: Layers },
              { id: "NOTES", label: `Notes (${notes.length})`, icon: StickyNote },
              { id: "QA", label: `Q&A (${questions.length})`, icon: MessageSquare },
              { id: "PDF", label: "PDF Highlights", icon: FileText },
              { id: "RESOURCES", label: "Downloads", icon: Download },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`pb-2 flex items-center gap-1.5 transition-all ${
                    activeTab === tab.id
                      ? "border-b-2 border-indigo-500 text-indigo-400"
                      : "text-gray-400 hover:text-white"
                  }`}
                >
                  <Icon size={14} /> {tab.label}
                </button>
              );
            })}
          </div>

          {/* TAB CONTENT */}
          <div className="flex-1 space-y-4">
            {activeTab === "OVERVIEW" && (
              <div className="space-y-2 text-xs text-gray-300 leading-relaxed">
                <p>In this lesson, you will learn the fundamental mechanics of Load Balancing in microservices architectures, including Round Robin, Least Connections, and Consistent Hashing.</p>
              </div>
            )}

            {/* TAB: TIMESTAMPED NOTES */}
            {activeTab === "NOTES" && (
              <div className="space-y-4">
                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    value={newNoteContent}
                    onChange={(e) => setNewNoteContent(e.target.value)}
                    placeholder={`Add timestamped note at ${formatTime(currentTime)}...`}
                    className="flex-1 px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-xs text-white"
                  />
                  <button type="submit" className="px-4 py-2 bg-indigo-600 font-bold text-xs rounded-xl flex items-center gap-1">
                    <Plus size={14} /> Note @ {formatTime(currentTime)}
                  </button>
                </form>

                <div className="space-y-2">
                  {notes.map((n) => (
                    <div key={n.id} className="p-3 bg-gray-900 border border-gray-800 rounded-xl flex justify-between items-center">
                      <p className="text-xs text-gray-200">{n.content}</p>
                      <button onClick={() => jumpToTimestamp(n.timestamp)} className="px-2.5 py-1 bg-indigo-500/20 text-indigo-300 rounded font-mono text-[10px] font-bold">
                        Jump to {formatTime(n.timestamp)}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: TIMESTAMPED Q&A */}
            {activeTab === "QA" && (
              <div className="space-y-4">
                <form onSubmit={handleAddQuestion} className="flex gap-2">
                  <input
                    type="text"
                    value={newQuestionContent}
                    onChange={(e) => setNewQuestionContent(e.target.value)}
                    placeholder={`Ask question at timestamp ${formatTime(currentTime)}...`}
                    className="flex-1 px-3 py-2 bg-gray-900 border border-gray-800 rounded-xl text-xs text-white"
                  />
                  <button type="submit" className="px-4 py-2 bg-purple-600 font-bold text-xs rounded-xl">Ask Question</button>
                </form>

                <div className="space-y-2">
                  {questions.map((q) => (
                    <div key={q.id} className="p-3 bg-gray-900 border border-gray-800 rounded-xl space-y-1">
                      <div className="flex justify-between items-start">
                        <p className="text-xs font-bold text-white">{q.question}</p>
                        <span className="text-[10px] font-mono text-purple-400">@ {formatTime(q.timestamp)}</span>
                      </div>
                      {q.reply && <p className="text-[11px] text-gray-400 italic bg-gray-950 p-2 rounded">Instructor: "{q.reply}"</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: PDF READER WITH HIGHLIGHTS */}
            {activeTab === "PDF" && (
              <div className="p-4 bg-gray-900 border border-gray-800 rounded-xl space-y-3">
                <div className="flex justify-between items-center border-b border-gray-800 pb-2">
                  <span className="text-xs font-bold text-gray-300">System_Design_Cheatsheet.pdf (Page 1 of 4)</span>
                  <div className="flex gap-2">
                    {['yellow', 'emerald', 'pink'].map((col) => (
                      <button
                        key={col}
                        onClick={() => setPdfHighlightColor(col)}
                        className={`w-5 h-5 rounded-full border-2 ${
                          pdfHighlightColor === col ? "border-white" : "border-transparent"
                        } ${col === 'yellow' ? 'bg-yellow-400' : col === 'emerald' ? 'bg-emerald-400' : 'bg-pink-400'}`}
                      ></button>
                    ))}
                  </div>
                </div>
                <div className="p-4 bg-gray-950 rounded font-mono text-xs leading-relaxed text-gray-300">
                  <mark className={pdfHighlightColor === 'yellow' ? 'bg-yellow-400/30 text-yellow-200' : 'bg-emerald-400/30 text-emerald-200'}>
                    Consistent Hashing maps both servers and keys to a ring using a hash function like MD5 or MurmurHash.
                  </mark>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      {/* RIGHT SIDEBAR: CURRICULUM PLAYLIST */}
      <div className="w-full lg:w-96 bg-gray-900 border-l border-gray-800 p-6 space-y-4">
        <h2 className="font-bold text-lg border-b border-gray-800 pb-3">Course Curriculum</h2>
        <div className="space-y-2">
          {curriculum.map((item) => (
            <button
              key={item.id}
              onClick={() => !item.isLocked && setCurrentLesson(item)}
              disabled={item.isLocked}
              className={`w-full p-3 rounded-xl border text-left flex justify-between items-center transition-all ${
                currentLesson.id === item.id
                  ? "bg-indigo-600/20 border-indigo-500 text-white"
                  : "bg-gray-950 border-gray-800 text-gray-400 hover:bg-gray-800"
              }`}
            >
              <div>
                <h4 className="font-bold text-xs leading-snug">{item.title}</h4>
                <span className="text-[10px] text-gray-500">{item.duration}</span>
              </div>
              {item.isCompleted ? <CheckCircle2 size={16} className="text-emerald-400" /> : item.isLocked ? <Lock size={16} className="text-gray-600" /> : <Play size={16} className="text-indigo-400" />}
            </button>
          ))}
        </div>
      </div>

    </div>
  );
}
