"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import api from "@/lib/api";
import BackButton from "@/components/ui/BackButton";
import { History, Play, Calendar, CheckCircle2, AlertCircle, Clock, Video } from "lucide-react";

export default function StudentLiveClassHistoryPage() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const res = await api.get("/live-class/my");
      const data = res.data;
      const past = [...(data.completed || []), ...(data.terminated || [])];
      setSessions(past);
    } catch (err) {
      console.error("Failed to load class history", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-8 max-w-7xl mx-auto space-y-6">
      <BackButton />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <History className="text-indigo-600 dark:text-indigo-400" size={32} /> Live Class History
          </h1>
          <p className="text-gray-500 text-sm mt-1">Review past live sessions, recordings, and attendance logs.</p>
        </div>

        <Link
          href="/student/live-classes"
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-2xl shadow-lg transition-colors flex items-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <Video size={16} /> Live Classes Hub
        </Link>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-xl space-y-4">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Past Class Recordings & Attendance</h2>

        {loading ? (
          <div className="p-12 text-center text-gray-400 font-medium">Loading session history...</div>
        ) : sessions.length === 0 ? (
          <div className="p-12 text-center space-y-3 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-dashed border-gray-200 dark:border-gray-700">
            <CheckCircle2 size={36} className="mx-auto text-gray-400" />
            <p className="text-sm font-bold text-gray-700 dark:text-gray-300">No past live classes found</p>
            <p className="text-xs text-gray-500">Completed class sessions and recorded lectures will automatically appear here.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {sessions.map((s) => (
              <div
                key={s.id}
                className="p-5 bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    <span className="px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 rounded-md text-[10px] uppercase font-black">
                      {s.status === "TERMINATED" ? "ENDED" : "COMPLETED"}
                    </span>
                    <span>•</span>
                    <span>{s.course || "Course Session"}</span>
                  </div>
                  <h4 className="font-extrabold text-base text-gray-900 dark:text-white">{s.title}</h4>
                  <p className="text-xs text-gray-500">
                    Instructor: {s.instructor || "Instructor"} | Duration: {s.durationMinutes || 60} Mins | Date:{" "}
                    {s.scheduledAt ? new Date(s.scheduledAt).toLocaleDateString() : "Past"}
                  </p>
                </div>

                {s.recordingUrl ? (
                  <a
                    href={s.recordingUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-2xl shadow-md transition-colors flex items-center gap-2 cursor-pointer self-start md:self-auto"
                  >
                    <Play size={16} /> Watch Recording
                  </a>
                ) : (
                  <span className="text-xs text-gray-400 font-bold self-start md:self-auto">No recording available</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
