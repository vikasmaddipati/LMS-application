"use client";

import React from "react";
import { Radio, Video, X, Sparkles, User, BookOpen } from "lucide-react";

interface LiveClassStartedPopupProps {
  session: {
    id?: string;
    roomName?: string;
    title?: string;
    courseTitle?: string;
    courseName?: string;
    course?: string;
    instructorName?: string;
    instructor?: string;
    subject?: string;
  } | null;
  onJoin: () => void;
  onDismiss: () => void;
}

export default function LiveClassStartedPopup({
  session,
  onJoin,
  onDismiss,
}: LiveClassStartedPopupProps) {
  if (!session) return null;

  const courseDisplayName = session.courseName || session.courseTitle || session.course || "Your Enrolled Course";
  const instructorDisplayName = session.instructorName || session.instructor || "Your Instructor";
  const classTitle = session.title || "Interactive Live Classroom Session";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in font-sans">
      <div className="relative w-full max-w-lg bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-2xl border border-red-500/30 overflow-hidden space-y-6">
        
        {/* Glowing Background Glow Accent */}
        <div className="absolute -top-16 -right-16 w-36 h-36 bg-red-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="p-2 bg-red-600 text-white rounded-2xl animate-pulse shadow-lg">
              <Radio size={20} />
            </span>
            <div>
              <span className="text-[10px] font-black uppercase text-red-600 dark:text-red-400 tracking-wider flex items-center gap-1">
                <Sparkles size={12} /> Real-Time Class Alert
              </span>
              <h3 className="text-xl font-black text-gray-900 dark:text-white">Live Class Started!</h3>
            </div>
          </div>

          <button
            onClick={onDismiss}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer"
            title="Dismiss popup"
          >
            <X size={20} />
          </button>
        </div>

        {/* Message Body */}
        <div className="space-y-4">
          <p className="text-sm font-bold text-gray-800 dark:text-gray-200 leading-relaxed">
            <span className="font-extrabold text-indigo-600 dark:text-indigo-400">{instructorDisplayName}</span> has started a live class for{" "}
            <span className="font-extrabold text-gray-900 dark:text-white">{courseDisplayName}</span>.
          </p>

          <div className="p-4 bg-red-50/60 dark:bg-red-950/30 rounded-2xl border border-red-200 dark:border-red-900/50 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-red-700 dark:text-red-300">
              <BookOpen size={14} />
              <span>{courseDisplayName}</span>
            </div>
            <h4 className="font-black text-base text-gray-900 dark:text-white">{classTitle}</h4>
            <div className="flex items-center gap-2 text-xs font-semibold text-gray-500">
              <User size={13} />
              <span>Instructor: {instructorDisplayName}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            onClick={onJoin}
            className="flex-1 py-3.5 px-6 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-2xl shadow-xl shadow-red-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer animate-pulse"
          >
            <Video size={18} /> Join Live Class
          </button>

          <button
            onClick={onDismiss}
            className="py-3.5 px-6 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-bold text-xs rounded-2xl transition-colors cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
