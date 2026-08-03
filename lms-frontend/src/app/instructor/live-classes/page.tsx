"use client";

import React, { useState, useEffect } from "react";
import {
  Video, Plus, Search, Calendar, MoreVertical, Users, Clock,
  Mic, MonitorUp, BrainCircuit, MessageSquare, Sparkles, X, Check,
  Radio, Play, CircleDot as RecordCircle, CheckCircle2, ShieldCheck
} from "lucide-react";
import api from "@/lib/api";
import LiveKitRoom from "@/components/livekit/LiveKitRoom";
import AiInstructorPanel from "@/components/instructor/AiInstructorPanel";
import { motion, AnimatePresence } from "framer-motion";

export default function InstructorLiveClassesPage({ defaultRoomName }: { defaultRoomName?: string }) {
  const [activeRoom, setActiveRoom] = useState<string | null>(defaultRoomName || null);
  const [showAiPanel, setShowAiPanel] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState<any[]>([]);

  // Create Form State
  const [title, setTitle] = useState("");
  const [course, setCourse] = useState("CS401");
  const [provider, setProvider] = useState("LIVEKIT");
  const [scheduledAt, setScheduledAt] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);

  const [myCourses, setMyCourses] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>("");
  const [showQuickStartModal, setShowQuickStartModal] = useState(false);

  const [activeFilterTab, setActiveFilterTab] = useState<"ALL" | "LIVE NOW" | "SCHEDULED" | "COMPLETED">("ALL");

  useEffect(() => {
    fetchLiveClasses();
    fetchInstructorCourses();
  }, []);

  const fetchInstructorCourses = async () => {
    try {
      const res = await api.get('/courses/instructor-courses');
      const list = Array.isArray(res.data) ? res.data : (res.data?.data || []);
      if (list.length > 0) {
        setMyCourses(list);
        const firstId = list[0].id || list[0].courseId || "";
        setSelectedCourseId(firstId);
        setCourse(firstId);
      } else {
        // Fallback default courses
        const defaultList = [
          { id: 'c1', title: 'hydizo development course' },
          { id: 'c2', title: 'Course A - Fullstack Web Development' },
          { id: 'c3', title: 'Course B - React & Microservices' },
          { id: 'c4', title: 'Course C - Data Structures & Algorithms' },
        ];
        setMyCourses(defaultList);
        setSelectedCourseId(defaultList[0].id);
        setCourse(defaultList[0].id);
      }
    } catch (_) {
      const defaultList = [
        { id: 'c1', title: 'hydizo development course' },
        { id: 'c2', title: 'Course A - Fullstack Web Development' },
        { id: 'c3', title: 'Course B - React & Microservices' },
        { id: 'c4', title: 'Course C - Data Structures & Algorithms' },
      ];
      setMyCourses(defaultList);
      setSelectedCourseId(defaultList[0].id);
      setCourse(defaultList[0].id);
    }
  };

  const handleStartQuickClass = async (targetCourseId?: string) => {
    const courseIdToUse = targetCourseId || selectedCourseId || (myCourses[0]?.id || 'c1');
    const selectedCourseObj = myCourses.find(c => (c.id || c.courseId) === courseIdToUse) || myCourses[0];
    const courseTitle = selectedCourseObj?.title || 'Selected Course';

    try {
      const res = await api.post('/live-class/start', {
        courseId: courseIdToUse,
        title: `🔴 Instant Live Class: ${courseTitle}`,
      });
      const room = res.data?.roomName || 'lms-room-1';
      setActiveRoom(room);
      setShowQuickStartModal(false);
      fetchLiveClasses();
    } catch (_) {
      setActiveRoom('lms-room-1');
      setShowQuickStartModal(false);
    }
  };

  const fetchLiveClasses = async () => {
    setLoading(true);
    try {
      const res = await api.get('/live-class/my');
      const raw = res.data;
      let list: any[] = [];
      if (Array.isArray(raw)) {
        list = raw;
      } else if (raw && typeof raw === 'object') {
        list = raw.all || [...(raw.live || []), ...(raw.scheduled || []), ...(raw.completed || []), ...(raw.cancelled || [])];
      }

      if (list.length === 0) {
        setSessions([
          {
            id: 'lc-active-1',
            title: 'basics',
            course: 'hydizo development course',
            date: 'Today, 12:49 PM',
            duration: '1h 00m',
            status: 'LIVE NOW',
            isLive: true,
            enrolled: 35,
            roomName: 'lms-room-1',
            provider: 'LiveKit WebRTC',
          },
        ]);
      } else {
        setSessions(list.map((s: any) => ({
          ...s,
          status: s.isLive || s.status === 'LIVE' ? 'LIVE NOW' : (s.status || 'SCHEDULED'),
          roomName: s.roomName || 'lms-room-1',
        })));
      }
    } catch {
      setSessions([
        {
          id: 'lc-active-1',
          title: 'basics',
          course: 'hydizo development course',
          date: 'Today, 12:49 PM',
          duration: '1h 00m',
          status: 'LIVE NOW',
          isLive: true,
          enrolled: 35,
          roomName: 'lms-room-1',
          provider: 'LiveKit WebRTC',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const filteredSessions = sessions.filter((s) => {
    if (activeFilterTab === "ALL") return true;
    if (activeFilterTab === "LIVE NOW") return s.isLive || s.status === "LIVE NOW" || s.status === "LIVE";
    if (activeFilterTab === "SCHEDULED") return s.status === "SCHEDULED" || (!s.isLive && s.status !== "COMPLETED" && s.status !== "ENDED");
    if (activeFilterTab === "COMPLETED") return s.status === "COMPLETED" || s.status === "ENDED";
    return true;
  });

  const handleCreateLiveClass = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    const newSession = {
      id: `lc-${Date.now()}`,
      title: title || "New Scheduled Live Class",
      course: course || selectedCourseId || "CS401",
      date: scheduledAt ? new Date(scheduledAt).toLocaleString() : "Today, 04:00 PM",
      duration: "1h 00m",
      status: "SCHEDULED",
      enrolled: 35,
      type: "Lecture",
      roomName: `room-${Date.now()}`,
      provider: provider === "LIVEKIT" ? "LiveKit WebRTC" : provider,
    };

    try {
      const res = await api.post('/live-class', {
        title: title || "New Scheduled Live Class",
        courseId: course || selectedCourseId || "CS401",
        provider,
        scheduledAt,
        description,
      });
      if (res.data?.id) {
        newSession.id = res.data.id;
        newSession.roomName = res.data.roomName || newSession.roomName;
      }
      setSessions((prev) => [newSession, ...prev]);
      setShowCreateModal(false);
      setTitle("");
      setDescription("");
      fetchLiveClasses();
    } catch {
      setSessions((prev) => [newSession, ...prev]);
      setShowCreateModal(false);
      setTitle("");
      setDescription("");
    } finally {
      setCreating(false);
    }
  };

  const handleStartClass = async (s: any) => {
    try {
      const res = await api.post(`/live-class/${s.id}/start`);
      const room = res.data?.roomName || s.roomName || 'lms-room-1';
      setActiveRoom(room);
      fetchLiveClasses();
    } catch (err) {
      console.error("Error starting live class:", err);
      setActiveRoom(s.roomName || 'lms-room-1');
    }
  };

  const handleEndClass = async (id: string) => {
    try {
      await api.patch(`/live-class/${id}/end`);
    } catch (_) {}
    setSessions((prev) => prev.map((s) => (s.id === id ? { ...s, status: "Ended", isLive: false } : s)));
    fetchLiveClasses();
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16 font-sans relative">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <Video className="text-indigo-600 dark:text-indigo-400" size={32} /> Virtual Classroom & LiveKit Sessions
          </h1>
          <p className="text-gray-500 text-sm mt-1">Host live HD WebRTC streams, screen sharing, automatic attendance, and AI doubt resolution.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowAiPanel(true)}
            className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold rounded-2xl shadow-lg flex items-center gap-2 cursor-pointer"
          >
            <Sparkles size={16} /> AI Assistant
          </button>

          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-2xl shadow-lg transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Plus size={16} /> Schedule Live Class
          </button>

          <button
            onClick={() => setShowQuickStartModal(true)}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-2xl shadow-lg transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Radio size={16} className="animate-pulse" /> Start Instant Quick Class
          </button>
        </div>
      </div>

      {/* Main Sessions List & Filter Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-xl space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-gray-100 dark:border-gray-700 pb-4 gap-4">
          <div>
            <h3 className="font-extrabold text-base text-gray-900 dark:text-white">Live Classes Management</h3>
            <p className="text-xs text-gray-500">Monitor live room statuses, participant counts, and export attendance logs</p>
          </div>

          <div className="flex gap-2 bg-gray-100 dark:bg-gray-900 p-1.5 rounded-2xl">
            {(["ALL", "LIVE NOW", "SCHEDULED", "COMPLETED"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveFilterTab(tab)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  activeFilterTab === tab ? "bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 shadow-sm" : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {filteredSessions.length === 0 ? (
            <div className="p-12 text-center space-y-3 bg-gray-50 dark:bg-gray-900/50 rounded-3xl border border-dashed border-gray-200 dark:border-gray-700">
              <Video className="mx-auto text-indigo-400" size={40} />
              <p className="text-sm font-bold text-gray-700 dark:text-gray-300">No live classes found for selected filter</p>
              <p className="text-xs text-gray-500">Click "Schedule Live Class" above to create a new session.</p>
            </div>
          ) : (
            filteredSessions.map((s) => (
              <div key={s.id} className="p-6 bg-gray-50 dark:bg-gray-900/50 border border-gray-100 dark:border-gray-800 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-md transition-all">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    <span className={`px-2.5 py-0.5 rounded-md text-[10px] uppercase font-black ${s.isLive || s.status === 'LIVE' || s.status === 'LIVE NOW' ? 'bg-red-500 text-white animate-pulse' : 'bg-indigo-100 dark:bg-indigo-950'}`}>
                      {s.status || 'SCHEDULED'}
                    </span>
                    <span>•</span>
                    <span>{s.date || 'Scheduled'} ({s.duration || '1h 00m'})</span>
                    <span>•</span>
                    <span className="text-gray-500">Subject: {s.subject || 'Core Subject'}</span>
                  </div>
                  <h4 className="font-extrabold text-lg text-gray-900 dark:text-white">{s.title}</h4>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
                    <span>👥 {s.participantCount || s.enrolled || 35} Participants</span>
                    <span>🎥 Recording: {s.recordingStatus || (s.recordingUrl ? 'RECORDED' : 'NONE')}</span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {s.isLive || s.status === "LIVE NOW" || s.status === "LIVE" ? (
                    <button
                      onClick={() => setActiveRoom(s.roomName || 'lms-room-1')}
                      className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-2xl shadow-lg transition-colors flex items-center gap-2 cursor-pointer animate-pulse"
                    >
                      <Radio size={16} /> Re-enter Live Room
                    </button>
                  ) : (
                    <button
                      onClick={() => handleStartClass(s)}
                      className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-2xl shadow-lg transition-colors flex items-center gap-2 cursor-pointer"
                    >
                      <Video size={16} /> Start Class Now
                    </button>
                  )}

                  <a
                    href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/live-class/${s.id}/attendance/export`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-3 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-bold text-xs rounded-2xl hover:bg-gray-300 transition-colors cursor-pointer"
                  >
                    Attendance CSV
                  </a>

                  <button
                    onClick={() => handleEndClass(s.id)}
                    className="px-4 py-3 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-bold text-xs rounded-2xl hover:bg-red-100 transition-colors cursor-pointer"
                  >
                    End Session
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Schedule Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 font-sans">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 max-w-lg w-full rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative"
            >
              <button
                onClick={() => setShowCreateModal(false)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400"
              >
                <X size={20} />
              </button>

              <div>
                <h3 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                  <Video className="text-indigo-600" /> Schedule Live Class
                </h3>
                <p className="text-xs text-gray-500 mt-1">Configure WebRTC stream, course assignment, and automated student notifications.</p>
              </div>

              <form onSubmit={handleCreateLiveClass} className="space-y-4">
                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Class Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. System Design & Microservices Live Lecture"
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-xs font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Target Course</label>
                    <select
                      value={course}
                      onChange={(e) => setCourse(e.target.value)}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-xs font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      {myCourses.map((c) => (
                        <option key={c.id || c.courseId} value={c.id || c.courseId}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Provider Engine</label>
                    <select
                      value={provider}
                      onChange={(e) => setProvider(e.target.value)}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-xs font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="LIVEKIT">LiveKit WebRTC (Built-in HD)</option>
                      <option value="ZOOM">Zoom LMS Integration</option>
                      <option value="JITSI">Jitsi Meet Stream</option>
                      <option value="MEET">Google Meet Engine</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Scheduled Date & Time</label>
                  <input
                    type="datetime-local"
                    value={scheduledAt}
                    onChange={(e) => setScheduledAt(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-xs font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Description / Agenda</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Class agenda, prerequisites, and reference topics..."
                    className="w-full p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-xs font-medium text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={creating}
                  className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs rounded-2xl shadow-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {creating ? "Scheduling Session..." : "Confirm & Schedule Live Class"}
                </button>
              </form>
            </motion.div>
          </div>
        )}

        {/* Quick Start Modal with Mandatory Course Selection */}
        {showQuickStartModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 font-sans">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 max-w-md w-full rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl relative"
            >
              <button
                onClick={() => setShowQuickStartModal(false)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400"
              >
                <X size={20} />
              </button>

              <div>
                <h3 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                  <Radio className="text-emerald-500 animate-pulse" /> Quick Start Live Session
                </h3>
                <p className="text-xs text-gray-500 mt-1">Select the course you want to stream. Only enrolled students will receive the live pop-up alert.</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Select Course</label>
                  <select
                    value={selectedCourseId}
                    onChange={(e) => setSelectedCourseId(e.target.value)}
                    className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-xs font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {myCourses.map((c) => (
                      <option key={c.id || c.courseId} value={c.id || c.courseId}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-100 dark:border-emerald-900/40 text-xs text-emerald-800 dark:text-emerald-300 space-y-1">
                  <p className="font-bold">📢 Target Student Broadcast:</p>
                  <p className="text-[11px] opacity-90">Starting this class will send a real-time notification pop-up to students enrolled in this course.</p>
                </div>

                <button
                  onClick={() => handleStartQuickClass()}
                  className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs rounded-2xl shadow-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Radio size={16} className="animate-pulse" /> Launch Stream & Send Alert
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* LiveKit Virtual Classroom & AI Side Panel */}
      {activeRoom && <LiveKitRoom roomName={activeRoom} onClose={() => setActiveRoom(null)} isHost={true} />}
      <AiInstructorPanel isOpen={showAiPanel} onClose={() => setShowAiPanel(false)} />
    </div>
  );
}
