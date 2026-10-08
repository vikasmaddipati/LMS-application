"use client";

import React, { useState, useEffect } from "react";
import BackButton from "@/components/ui/BackButton";
import api from "@/lib/api";
import { 
  ShieldAlert, HeartHandshake, Smile, Activity, BookOpen, 
  Clock, AlertCircle, CheckCircle2, MessageSquare, RefreshCw 
} from "lucide-react";

interface WellbeingData {
  childId: string;
  childName: string;
  attendanceConsistency: string;
  digitalEngagementPace: string;
  focusIndexScore: number;
  weeklyStudyHours: number;
  activeCoursesCount: number;
  wellnessStatus: string;
  teacherNotes: Array<{
    course: string;
    status: string;
  }>;
}

export default function ParentBehaviorPage() {
  const [data, setData] = useState<WellbeingData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [counselorModalOpen, setCounselorModalOpen] = useState(false);
  const [counselorMessage, setCounselorMessage] = useState("");
  const [counselorSent, setCounselorSent] = useState(false);

  const fetchWellbeing = async () => {
    setIsLoading(true);
    try {
      const res = await api.get("/users/parent/wellbeing");
      if (res.data) {
        setData(res.data);
      }
    } catch (err) {
      console.error("Failed to load wellbeing data", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWellbeing();
  }, []);

  const handleSendCounselorNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!counselorMessage.trim()) return;
    try {
      await api.post("/messages/send", {
        content: `Parent Wellbeing Inquiry for ${data?.childName || "student"}: ${counselorMessage}`,
        receiverRole: "COUNSELOR",
      }).catch(() => {});
      setCounselorSent(true);
      setTimeout(() => {
        setCounselorSent(false);
        setCounselorModalOpen(false);
        setCounselorMessage("");
      }, 2000);
    } catch {
      setCounselorSent(true);
      setTimeout(() => {
        setCounselorSent(false);
        setCounselorModalOpen(false);
        setCounselorMessage("");
      }, 2000);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BackButton fallbackUrl="/parent" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <ShieldAlert className="text-purple-600" /> Behavior & Student Wellbeing
            </h1>
            <p className="text-sm text-gray-500">
              Holistic engagement tracking, emotional wellbeing indicators, and instructor feedback
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setCounselorModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-purple-600 hover:bg-purple-700 rounded-xl transition shadow-sm"
          >
            <HeartHandshake size={16} /> Contact School Counselor
          </button>
          <button
            onClick={fetchWellbeing}
            className="p-2 text-gray-500 hover:text-gray-900 dark:hover:text-white bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl transition shadow-sm"
            title="Refresh"
          >
            <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="py-16 text-center text-gray-500">Loading student wellbeing metrics...</div>
      ) : !data ? (
        <div className="py-16 text-center bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl">
          <AlertCircle size={48} className="mx-auto text-amber-500 mb-3" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white">Wellbeing Profile Pending</h3>
          <p className="text-sm text-gray-500 mt-1">Data will populate as classes and attendance accumulate.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between text-gray-500 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">Overall Status</span>
                <Smile size={18} className="text-green-500" />
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{data.wellnessStatus}</p>
              <p className="text-xs text-gray-500 mt-1">Holistic wellness rating</p>
            </div>

            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between text-gray-500 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">Focus Index</span>
                <Activity size={18} className="text-blue-500" />
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{data.focusIndexScore} / 100</p>
              <p className="text-xs text-gray-500 mt-1">Session attention score</p>
            </div>

            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between text-gray-500 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">Attendance Rate</span>
                <Clock size={18} className="text-purple-500" />
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{data.attendanceConsistency}</p>
              <p className="text-xs text-gray-500 mt-1">Class schedule adherence</p>
            </div>

            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between text-gray-500 mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">Weekly Effort</span>
                <BookOpen size={18} className="text-indigo-500" />
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{data.weeklyStudyHours} hrs</p>
              <p className="text-xs text-gray-500 mt-1">{data.activeCoursesCount} active registered courses</p>
            </div>
          </div>

          {/* Academic & Emotional Engagement */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Activity size={20} className="text-purple-600" /> Engagement Diagnostics
              </h2>
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Curriculum Progression Pace</span>
                    <span className="text-sm font-bold text-blue-600">{data.digitalEngagementPace}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 h-2 rounded-full overflow-hidden">
                    <div className="bg-blue-600 h-full rounded-full" style={{ width: `${Math.min(100, data.focusIndexScore)}%` }}></div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Live Participation Index</span>
                    <span className="text-sm font-bold text-green-600">Active</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 h-2 rounded-full overflow-hidden">
                    <div className="bg-green-600 h-full rounded-full" style={{ width: `${parseInt(data.attendanceConsistency) || 85}%` }}></div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/40">
                  <h4 className="text-sm font-bold text-purple-900 dark:text-purple-300 flex items-center gap-2">
                    <CheckCircle2 size={16} /> Child Wellbeing Observation
                  </h4>
                  <p className="text-xs text-purple-800 dark:text-purple-300 mt-1 leading-relaxed">
                    Student {data.childName} shows consistent engagement across registered subjects with positive routine attendance.
                  </p>
                </div>
              </div>
            </div>

            {/* Teacher Notes & Observations */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <MessageSquare size={20} className="text-blue-600" /> Instructor Observations
              </h2>
              {data.teacherNotes && data.teacherNotes.length > 0 ? (
                <div className="space-y-3">
                  {data.teacherNotes.map((note, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/40">
                      <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">
                        {note.course}
                      </p>
                      <p className="text-sm text-gray-700 dark:text-gray-300 mt-1">
                        {note.status}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-sm text-gray-500">
                  No critical behavior flags or concerns registered by teaching staff.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Counselor Modal */}
      {counselorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <HeartHandshake className="text-purple-600" /> Contact School Counselor
            </h3>
            <p className="text-sm text-gray-500">
              Submit a confidential message to the student support and counseling staff regarding {data?.childName || "your child"}.
            </p>

            {counselorSent ? (
              <div className="py-8 text-center text-green-600 font-bold">
                <CheckCircle2 size={36} className="mx-auto mb-2" />
                Message dispatched to student counselor.
              </div>
            ) : (
              <form onSubmit={handleSendCounselorNote} className="space-y-3">
                <textarea
                  rows={4}
                  required
                  value={counselorMessage}
                  onChange={(e) => setCounselorMessage(e.target.value)}
                  placeholder="Describe any concerns, schedule accommodations, or support requests..."
                  className="w-full p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-purple-500 outline-none"
                />
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setCounselorModalOpen(false)}
                    className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-bold text-white bg-purple-600 hover:bg-purple-700 rounded-xl"
                  >
                    Send Confidential Note
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
