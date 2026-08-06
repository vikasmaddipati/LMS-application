"use client";

import React, { useState, useEffect } from "react";
import { Search, X, Video, Calendar, Clock, BookOpen, Layers, PlayCircle } from "lucide-react";
import api from "@/lib/api";

interface RecordedClassSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectRecording: (recording: any) => void;
}

export default function RecordedClassSearchModal({
  isOpen,
  onClose,
  onSelectRecording,
}: RecordedClassSearchModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [recordings, setRecordings] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchRecordings(searchQuery);
    }
  }, [isOpen]);

  const fetchRecordings = async (query: string) => {
    setLoading(true);
    try {
      const res = await api.get(`/live-class/recordings/search?q=${encodeURIComponent(query)}`);
      const list = Array.isArray(res.data) ? res.data : [];
      setRecordings(list);
    } catch (_) {
      setRecordings([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const q = e.target.value;
    setSearchQuery(q);
    fetchRecordings(q);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 font-sans text-gray-900 dark:text-white">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-6 relative overflow-hidden flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="flex justify-between items-center pb-4 border-b border-gray-200 dark:border-gray-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              <Video size={22} />
            </div>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight">Search Live Class Recordings</h2>
              <p className="text-xs text-gray-500">Filter by Course, Module, Day, Recording Title, or Date</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search Bar */}
        <div className="relative shrink-0">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by Course, Module, Day (e.g. Day 1), Recording Name, or Date..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full pl-11 pr-4 py-3 rounded-2xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {loading && (
            <div className="py-12 text-center text-gray-400 text-xs font-bold animate-pulse">
              Searching recordings...
            </div>
          )}

          {!loading && recordings.length === 0 && (
            <div className="py-12 text-center text-gray-400 text-xs font-medium">
              No recordings found matching "{searchQuery}".
            </div>
          )}

          {!loading && recordings.map((rec) => (
            <div
              key={rec.id}
              onClick={() => {
                onSelectRecording(rec);
                onClose();
              }}
              className="p-4 bg-gray-50 dark:bg-gray-800/50 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 border border-gray-200 dark:border-gray-800 rounded-2xl flex items-center justify-between transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                  <PlayCircle size={24} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {rec.title}
                  </h4>
                  <div className="flex items-center gap-3 text-[11px] text-gray-500 mt-1 flex-wrap">
                    <span className="flex items-center gap-1"><BookOpen size={12} /> {rec.course?.title || rec.courseId}</span>
                    <span className="flex items-center gap-1"><Layers size={12} /> {rec.moduleId} • {rec.dayId}</span>
                    <span className="flex items-center gap-1"><Calendar size={12} /> {new Date(rec.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold border border-emerald-500/20">
                  ▶ Watch
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
