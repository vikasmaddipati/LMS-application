"use client";
import React, { useState } from "react";
import { PlayCircle, CheckCircle, FileText, Download, Lock } from "lucide-react";

export default function StudentDRMPlayerPage({ params }: { params: { courseId: string } }) {
  const [currentModule, setCurrentModule] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);

  // Mock course curriculum
  const curriculum = [
    { id: 1, title: "1. Introduction to Enterprise Architecture", duration: "12:45", type: "video", isCompleted: true },
    { id: 2, title: "2. Setting up the Environment", duration: "18:20", type: "video", isCompleted: false },
    { id: 3, title: "3. Prisma Schema Design", duration: "24:10", type: "video", isLocked: true },
    { id: 4, title: "Module 1 Assessment", type: "quiz", isLocked: true },
    { id: 5, title: "Architecture Diagram PDF", type: "document", isLocked: true },
  ];

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-4rem)] bg-gray-900 overflow-hidden">
      {/* Video Player Area */}
      <div className="flex-1 flex flex-col">
        {/* Mock DRM Video Player */}
        <div className="relative w-full aspect-video bg-black flex items-center justify-center border-b border-gray-800">
          {!isPlaying ? (
            <button 
              onClick={() => setIsPlaying(true)}
              className="text-white opacity-80 hover:opacity-100 hover:scale-110 transition-all"
            >
              <PlayCircle size={80} />
            </button>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center flex-col text-gray-500">
              <span className="animate-pulse mb-2 text-indigo-500">Playing Encrypted HLS Stream...</span>
              <p className="text-xs">DRM Active: Widevine / FairPlay</p>
            </div>
          )}
          
          {/* Watermark (Anti-Piracy) */}
          <div className="absolute bottom-4 right-4 text-white/20 text-xs font-mono pointer-events-none select-none">
            user_12345_tenant_abc
          </div>
        </div>

        {/* Video Info & Interaction Tabs */}
        <div className="p-6 text-white flex-1 overflow-y-auto">
          <h1 className="text-2xl font-bold mb-2">Setting up the Environment</h1>
          <p className="text-gray-400 text-sm mb-6">Learn how to bootstrap the Next.js and NestJS monorepo, configure the MySQL database, and initialize Prisma.</p>
          
          <div className="flex gap-6 border-b border-gray-800 mb-6">
            <button className="pb-3 border-b-2 border-indigo-500 text-indigo-400 font-medium">Overview</button>
            <button className="pb-3 border-b-2 border-transparent text-gray-400 hover:text-white font-medium">Q&A Discussion</button>
            <button className="pb-3 border-b-2 border-transparent text-gray-400 hover:text-white font-medium">Notes</button>
            <button className="pb-3 border-b-2 border-transparent text-gray-400 hover:text-white font-medium">Resources</button>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Instructor Notes</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Before proceeding to the next video, ensure you have Node.js 18+ installed and your MySQL instance running locally on port 3306.
            </p>
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-800 text-gray-300 rounded hover:bg-gray-700 transition-colors text-sm">
              <Download size={16} /> Download Setup Guide (PDF)
            </button>
          </div>
        </div>
      </div>

      {/* Curriculum Sidebar */}
      <div className="w-full lg:w-96 bg-gray-900 border-l border-gray-800 flex flex-col h-full overflow-y-auto hidden lg:flex">
        <div className="p-6 border-b border-gray-800">
          <h2 className="text-white font-bold text-lg mb-2">Course Curriculum</h2>
          <div className="flex items-center gap-2">
            <div className="w-full bg-gray-800 h-2 rounded-full overflow-hidden">
              <div className="bg-indigo-500 h-full w-[20%]"></div>
            </div>
            <span className="text-xs text-gray-400 font-medium">20%</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="p-4">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">Module 1: Foundation</h3>
            <div className="space-y-2">
              {curriculum.map((item) => (
                <button
                  key={item.id}
                  onClick={() => !item.isLocked && setCurrentModule(item.id)}
                  disabled={item.isLocked}
                  className={`w-full flex items-start gap-3 p-3 rounded-lg text-left transition-colors ${
                    currentModule === item.id 
                      ? "bg-indigo-900/50 border border-indigo-500/30" 
                      : "hover:bg-gray-800"
                  } ${item.isLocked ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                >
                  <div className="mt-0.5">
                    {item.isCompleted ? (
                      <CheckCircle size={18} className="text-green-500" />
                    ) : item.isLocked ? (
                      <Lock size={18} className="text-gray-500" />
                    ) : item.type === "video" ? (
                      <PlayCircle size={18} className={currentModule === item.id ? "text-indigo-400" : "text-gray-400"} />
                    ) : (
                      <FileText size={18} className="text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className={`text-sm font-medium ${currentModule === item.id ? "text-indigo-300" : "text-gray-300"}`}>
                      {item.title}
                    </h4>
                    {item.duration && (
                      <p className="text-xs text-gray-500 mt-1">{item.duration}</p>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
