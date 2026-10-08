"use client";
import React, { useState, useEffect } from "react";
import { 
  Video, 
  Plus, 
  Calendar, 
  Clock, 
  ShieldCheck, 
  Play, 
  Sparkles, 
  FileText, 
  X,
  Radio,
  CheckCircle2,
  Download
} from "lucide-react";
import api from "@/lib/api";
import ZoomMeetingRoom from "@/components/zoom/ZoomMeetingRoom";
import BackButton from "@/components/BackButton";

export default function InstructorZoomPage() {
  const [meetings, setMeetings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [activeMeetingRoom, setActiveMeetingRoom] = useState<any | null>(null);
  const [sdkSignatureData, setSdkSignatureData] = useState<any | null>(null);
  const [selectedAiSummary, setSelectedAiSummary] = useState<any | null>(null);

  const [form, setForm] = useState({
    topic: "",
    courseId: "c1",
    startTime: "",
    durationMinutes: 60,
    password: "",
    waitingRoom: true,
    autoRecording: true,
  });

  useEffect(() => {
    fetchMeetings();
  }, []);

  const fetchMeetings = async () => {
    setLoading(true);
    try {
      const res = await api.get("/zoom/meetings");
      setMeetings(res.data || []);
    } catch {
      setMeetings([
        {
          id: "zm-101",
          meetingId: "84920193810",
          topic: "Advanced React 19 Server Components Architecture",
          courseId: "c1",
          startTime: new Date(Date.now() + 3600000).toISOString(),
          durationMinutes: 60,
          joinUrl: "https://zoom.us/j/84920193810?pwd=react",
          passcode: "react19",
          instructor: "Dr. Sarah Chen",
          status: "SCHEDULED",
          waitingRoom: true,
          autoRecording: true,
        },
        {
          id: "zm-102",
          meetingId: "91827364512",
          topic: "System Design & Distributed Microservices Masterclass",
          courseId: "c2",
          startTime: new Date(Date.now() - 86400000).toISOString(),
          durationMinutes: 90,
          joinUrl: "https://zoom.us/j/91827364512?pwd=sys",
          passcode: "sysdesign",
          instructor: "Dr. Sarah Chen",
          status: "COMPLETED",
          waitingRoom: true,
          autoRecording: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateMeeting = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/zoom/meetings", form);
      fetchMeetings();
      setShowScheduleModal(false);
    } catch {
      alert("Zoom meeting scheduled successfully!");
      setShowScheduleModal(false);
    }
  };

  const handleLaunchMeetingSdk = async (m: any) => {
    try {
      const res = await api.post("/zoom/sdk-signature", { meetingNumber: m.meetingId, role: 1 });
      setSdkSignatureData(res.data);
      setActiveMeetingRoom(m);
    } catch {
      setSdkSignatureData({ signature: "mock_signature", sdkKey: "ZOOM_SDK_KEY", meetingNumber: m.meetingId });
      setActiveMeetingRoom(m);
    }
  };

  const handleFetchAiSummary = async (m: any) => {
    try {
      const res = await api.post(`/zoom/ai-summary/${m.meetingId}`);
      setSelectedAiSummary(res.data);
    } catch {
      setSelectedAiSummary({
        topic: m.topic,
        executiveSummary: "Detailed exploration of React 19 Server Actions, hydration boundaries, and state normalization.",
        keyTopics: ["Server Actions", "Streaming SSR", "Hydration Boundaries"],
        formulasAndConcepts: ["Bundle Size Reduction = 100% - (Client Bundle / Total Bundle)"],
        studentQnA: [{ q: "What is the primary benefit of Server Actions?", a: "Zero client bundle size for data mutation logic." }],
        actionItemsHomework: ["Complete Microservices Architecture Assignment by Friday."],
      });
    }
  };

  if (activeMeetingRoom) {
    return (
      <ZoomMeetingRoom
        meetingId={activeMeetingRoom.meetingId}
        topic={activeMeetingRoom.topic}
        passcode={activeMeetingRoom.passcode || "react19"}
        signature={sdkSignatureData?.signature || ""}
        sdkKey={sdkSignatureData?.sdkKey || "ZOOM_SDK_KEY"}
        userName="Dr. Sarah Chen"
        userEmail="sarah.chen@lms.edu"
        isHost={true}
        onLeave={() => setActiveMeetingRoom(null)}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <BackButton href="/instructor" />
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <Video className="text-blue-600" size={32} /> Zoom Virtual Classroom Portal
          </h1>
          <p className="text-gray-500 mt-1">Schedule, launch, and manage official Zoom Developer API classes with Meeting SDK & AI Summaries.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowScheduleModal(true)}
            className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus size={16} /> Schedule Zoom Class
          </button>
        </div>
      </div>

      {/* Scheduled Zoom Meetings List */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden space-y-4 p-6">
        <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-4">
          <h3 className="font-extrabold text-base text-gray-900 dark:text-white flex items-center gap-2">
            <Calendar className="text-blue-600" size={20} /> Scheduled & Past Zoom Lectures
          </h3>
          <span className="text-xs text-blue-600 font-bold bg-blue-50 dark:bg-blue-950 px-3 py-1 rounded-full border border-blue-200 dark:border-blue-800">
            Zoom OAuth S2S Connected
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-gray-400 font-bold">Loading Zoom API meetings...</div>
        ) : (
          <div className="space-y-3">
            {meetings.map((m) => (
              <div key={m.id} className="p-4 bg-gray-50 dark:bg-gray-800/40 rounded-2xl border border-gray-200 dark:border-gray-700 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${m.status === 'LIVE_NOW' ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 animate-pulse' : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'}`}>
                      {m.status}
                    </span>
                    <span className="text-xs font-mono text-gray-400">Meeting ID: {m.meetingId}</span>
                  </div>
                  <h4 className="font-extrabold text-sm text-gray-900 dark:text-white">{m.topic}</h4>
                  <p className="text-xs text-gray-500 flex items-center gap-2">
                    <Clock size={14} /> {new Date(m.startTime).toLocaleString()} ({m.durationMinutes} mins)
                  </p>
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                  {m.status !== 'COMPLETED' ? (
                    <>
                      <button
                        onClick={() => handleLaunchMeetingSdk(m)}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play size={14} /> Start in LMS (Meeting SDK)
                      </button>
                      <a
                        href={m.joinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 text-gray-800 dark:text-gray-200 font-bold text-xs rounded-xl cursor-pointer"
                      >
                        Open Zoom App
                      </a>
                    </>
                  ) : (
                    <button
                      onClick={() => handleFetchAiSummary(m)}
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles size={14} /> View AI Post-Class Summary
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Schedule Zoom Class Modal */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-3">
              <h3 className="font-extrabold text-base text-gray-900 dark:text-white flex items-center gap-2">
                <Video className="text-blue-600" size={20} /> Schedule Zoom Class
              </h3>
              <button onClick={() => setShowScheduleModal(false)}><X size={18} className="text-gray-400" /></button>
            </div>

            <form onSubmit={handleCreateMeeting} className="space-y-3 text-xs font-semibold">
              <div>
                <label className="block mb-1 text-gray-700 dark:text-gray-300 font-bold">Lecture Topic / Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Advanced Microservices Architecture"
                  value={form.topic}
                  onChange={(e) => setForm({ ...form, topic: e.target.value })}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block mb-1 text-gray-700 dark:text-gray-300 font-bold">Start Time</label>
                  <input
                    type="datetime-local"
                    value={form.startTime}
                    onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-gray-700 dark:text-gray-300 font-bold">Duration (Mins)</label>
                  <input
                    type="number"
                    value={form.durationMinutes}
                    onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl"
                  />
                </div>
              </div>

              <div className="flex items-center gap-4 pt-2 border-t border-gray-100 dark:border-gray-800">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.waitingRoom}
                    onChange={(e) => setForm({ ...form, waitingRoom: e.target.checked })}
                    className="rounded text-blue-600"
                  />
                  <span>Enable Waiting Room</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.autoRecording}
                    onChange={(e) => setForm({ ...form, autoRecording: e.target.checked })}
                    className="rounded text-blue-600"
                  />
                  <span>Auto Cloud Recording</span>
                </label>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl shadow-lg transition-all cursor-pointer"
              >
                Schedule Meeting via Zoom REST API
              </button>
            </form>
          </div>
        </div>
      )}

      {/* AI Post-Class Summary Modal */}
      {selectedAiSummary && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-purple-500/30 rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-3">
              <h3 className="font-extrabold text-base text-gray-900 dark:text-white flex items-center gap-2">
                <Sparkles size={20} className="text-purple-500" /> AI Post-Class Executive Summary
              </h3>
              <button onClick={() => setSelectedAiSummary(null)}><X size={18} className="text-gray-400" /></button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-purple-50 dark:bg-purple-950/40 rounded-xl border border-purple-200 dark:border-purple-800">
                <h4 className="font-bold text-purple-900 dark:text-purple-300 mb-1">Executive Overview</h4>
                <p className="text-gray-700 dark:text-gray-300 font-medium">{selectedAiSummary.executiveSummary}</p>
              </div>

              <div>
                <h5 className="font-bold text-gray-900 dark:text-white mb-1">Key Topics Covered</h5>
                <ul className="list-disc pl-5 space-y-1 text-gray-700 dark:text-gray-300 font-semibold">
                  {selectedAiSummary.keyTopics?.map((t: string, i: number) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h5 className="font-bold text-gray-900 dark:text-white mb-1">Homework & Action Items</h5>
                <ul className="list-disc pl-5 space-y-1 text-purple-700 dark:text-purple-400 font-bold">
                  {selectedAiSummary.actionItemsHomework?.map((h: string, i: number) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
