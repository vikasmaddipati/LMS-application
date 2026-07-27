"use client";
import React, { useState, useEffect } from "react";
import { 
  Video, 
  Calendar, 
  Clock, 
  ShieldCheck, 
  Play, 
  Sparkles, 
  FileText, 
  Download,
  CheckCircle2
} from "lucide-react";
import api from "@/lib/api";
import ZoomMeetingRoom from "@/components/zoom/ZoomMeetingRoom";

export default function StudentZoomPage() {
  const [meetings, setMeetings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeMeetingRoom, setActiveMeetingRoom] = useState<any | null>(null);
  const [sdkSignatureData, setSdkSignatureData] = useState<any | null>(null);
  const [selectedAiSummary, setSelectedAiSummary] = useState<any | null>(null);

  useEffect(() => {
    fetchStudentMeetings();
  }, []);

  const fetchStudentMeetings = async () => {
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
          startTime: new Date(Date.now() + 1800000).toISOString(),
          durationMinutes: 60,
          joinUrl: "https://zoom.us/j/84920193810?pwd=react",
          passcode: "react19",
          instructor: "Dr. Sarah Chen",
          status: "LIVE_NOW",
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

  const handleJoinClassroom = async (m: any) => {
    try {
      const res = await api.post("/zoom/sdk-signature", { meetingNumber: m.meetingId, role: 0 });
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
        executiveSummary: "Comprehensive study on distributed cache eviction policies, consistent hashing rings, and microservice RPC calls.",
        keyTopics: ["Consistent Hashing", "Virtual Nodes", "Redis Cluster Sharding"],
        formulasAndConcepts: ["Load Balance Ratio = Peak Requests / Cluster Capacity"],
        studentQnA: [{ q: "Why use virtual nodes?", a: "To eliminate hash ring hot spots during node failures." }],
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
        userName="Deekshith Jamalpuram"
        userEmail="deekshith@lms.com"
        isHost={false}
        onLeave={() => setActiveMeetingRoom(null)}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <Video className="text-blue-600" size={32} /> Enrolled Zoom Live Lectures
          </h1>
          <p className="text-gray-500 mt-1">Join scheduled Zoom classes, view cloud recordings, and study AI-generated post-class summaries.</p>
        </div>
      </div>

      {/* Student Enrolled Meetings List */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden space-y-4 p-6">
        <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-4">
          <h3 className="font-extrabold text-base text-gray-900 dark:text-white flex items-center gap-2">
            <Calendar className="text-blue-600" size={20} /> Your Course Zoom Schedule
          </h3>
          <span className="text-xs text-emerald-600 font-bold bg-emerald-50 dark:bg-emerald-950 px-3 py-1 rounded-full border border-emerald-200 dark:border-emerald-800">
            Auto Attendance Sync Active
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs text-gray-400 font-bold">Loading your Zoom lectures...</div>
        ) : (
          <div className="space-y-3">
            {meetings.map((m) => (
              <div key={m.id} className="p-4 bg-gray-50 dark:bg-gray-800/40 rounded-2xl border border-gray-200 dark:border-gray-700 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${m.status === 'LIVE_NOW' ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300 animate-pulse' : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'}`}>
                      {m.status}
                    </span>
                    <span className="text-xs font-mono text-gray-400">Host: {m.instructor}</span>
                  </div>
                  <h4 className="font-extrabold text-sm text-gray-900 dark:text-white">{m.topic}</h4>
                  <p className="text-xs text-gray-500 flex items-center gap-2">
                    <Clock size={14} /> {new Date(m.startTime).toLocaleString()} ({m.durationMinutes} mins)
                  </p>
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                  {m.status !== 'COMPLETED' ? (
                    <button
                      onClick={() => handleJoinClassroom(m)}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5 cursor-pointer transition-all"
                    >
                      <Play size={14} /> Join Zoom Class (In-LMS SDK)
                    </button>
                  ) : (
                    <button
                      onClick={() => handleFetchAiSummary(m)}
                      className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center gap-1.5 cursor-pointer"
                    >
                      <Sparkles size={14} /> Study AI Post-Class Summary
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* AI Summary View Drawer */}
      {selectedAiSummary && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-purple-500/30 rounded-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-3">
              <h3 className="font-extrabold text-base text-gray-900 dark:text-white flex items-center gap-2">
                <Sparkles size={20} className="text-purple-500" /> AI Revision Summary & Notes
              </h3>
              <button onClick={() => setSelectedAiSummary(null)}><CheckCircle2 size={18} className="text-gray-400" /></button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-purple-50 dark:bg-purple-950/40 rounded-xl border border-purple-200 dark:border-purple-800">
                <h4 className="font-bold text-purple-900 dark:text-purple-300 mb-1">Lecture Executive Summary</h4>
                <p className="text-gray-700 dark:text-gray-300 font-medium">{selectedAiSummary.executiveSummary}</p>
              </div>

              <div>
                <h5 className="font-bold text-gray-900 dark:text-white mb-1">Key Topics & Formulas</h5>
                <ul className="list-disc pl-5 space-y-1 text-gray-700 dark:text-gray-300 font-semibold">
                  {selectedAiSummary.keyTopics?.map((t: string, i: number) => (
                    <li key={i}>{t}</li>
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
