"use client";

import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import {
  Video, Mic, MicOff, Hand, MessageSquare, HelpCircle, FileText, CheckCircle2,
  Calendar, Users, Radio, Sparkles, AlertCircle, Play, Settings, X, Plus, ThumbsUp,
  Clock, ShieldCheck
} from "lucide-react";
import LiveKitRoomContainer from "@/components/live-class/LiveKitRoomContainer";
import { useAuth } from "@/context/AuthContext";

export default function StudentLiveClassesPage() {
  const { user } = useAuth();
  const [inVirtualClassroom, setInVirtualClassroom] = useState(false);
  const [activeSession, setActiveSession] = useState<any>(null);
  const [liveKitToken, setLiveKitToken] = useState<string>("");
  const [liveKitServerUrl, setLiveKitServerUrl] = useState<string>("");
  const [loading, setLoading] = useState(true);

  // Tabs: LIVE_NOW, UPCOMING, COMPLETED, MISSED
  const [activeTab, setActiveTab] = useState<"LIVE_NOW" | "UPCOMING" | "COMPLETED" | "MISSED">("LIVE_NOW");

  // Data sets
  const [liveNowClasses, setLiveNowClasses] = useState<any[]>([]);
  const [upcomingClasses, setUpcomingClasses] = useState<any[]>([]);
  const [completedClasses, setCompletedClasses] = useState<any[]>([]);
  const [missedClasses, setMissedClasses] = useState<any[]>([]);

  const [joiningSessionId, setJoiningSessionId] = useState<string | null>(null);

  useEffect(() => {
    fetchSessions();

    // 20-second auto-refresh polling fallback
    const interval = setInterval(() => {
      fetchSessions();
    }, 20000);

    // Setup Socket.IO listener for real-time live class alerts
    try {
      const socketModule = "socket.io-client";
      import(/* webpackIgnore: true */ socketModule)
        .then((mod: any) => {
          const io = mod?.io || mod?.default || mod;
          if (typeof io === "function") {
            const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000/live-broadcast", {
              transports: ["websocket"],
            });
            if (user?.id) {
              socket.emit("join-user-room", { userId: user.id });
            }
            socket.on("live-class-started", () => {
              setActiveTab("LIVE_NOW");
              fetchSessions();
            });
            socket.on("live-class-created", () => {
              fetchSessions();
            });
            socket.on("live-class-ended", () => {
              setActiveTab("COMPLETED");
              fetchSessions();
            });
            socket.on("notification-received", () => {
              fetchSessions();
            });
          }
        })
        .catch(() => {});
    } catch (_) {}

    return () => {
      clearInterval(interval);
    };
  }, [user]);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const res = await api.get("/live-class/my");
      const data = res.data;

      let live: any[] = [];
      let upcoming: any[] = [];
      let completed: any[] = [];
      let missed: any[] = [];

      if (data && typeof data === "object" && !Array.isArray(data)) {
        live = data.liveNow || [];
        upcoming = data.upcoming || [];
        completed = data.completed || [];
        missed = data.missed || [];
      } else if (Array.isArray(data)) {
        live = data.filter((s: any) => s.isLive || s.status === "LIVE");
        upcoming = data.filter((s: any) => !s.isLive && s.status === "SCHEDULED");
        completed = data.filter((s: any) => s.status === "COMPLETED" || s.status === "ENDED");
        missed = data.filter((s: any) => s.status === "MISSED");
      }

      setLiveNowClasses(live);
      setUpcomingClasses(upcoming);
      setCompletedClasses(completed);
      setMissedClasses(missed);

      if (live.length > 0) {
        setActiveTab("LIVE_NOW");
      } else if (upcoming.length > 0 && live.length === 0 && activeTab === "LIVE_NOW") {
        setActiveTab("UPCOMING");
      }
    } catch (err) {
      console.error("Error fetching live classes:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinClassroom = async (session: any) => {
    if (!session || (!session.id && !session.roomName)) {
      alert("Invalid live session data.");
      return;
    }

    const sessionId = session.id || session.roomName;
    const targetRoomName = session.roomName || "lms-room-1";
    console.log(`[LiveKit Debug 1/10] Join clicked. Session ID: ${sessionId}, Room Name: ${targetRoomName}`);

    setActiveSession(session);
    setJoiningSessionId(sessionId);
    try {
      const tokRes = await api.post(`/live-class/${sessionId}/join`);

      const tokenVal = tokRes?.data?.token || tokRes?.data?.accessToken;
      const srvUrl = tokRes?.data?.serverUrl || process.env.NEXT_PUBLIC_LIVEKIT_URL || "wss://webrtc.hacksinfo.org:15001";
      const returnedRoomName = tokRes?.data?.roomName || targetRoomName;
      // Use isHost from backend — student joins always get false, instructor gets true
      const backendIsHost = tokRes?.data?.isHost === true;

      if (tokenVal) {
        console.log(`[LiveKit Debug 2/10] Token received. isHost: ${backendIsHost}. ServerUrl: ${srvUrl}, Room: ${returnedRoomName}. Token preview: ${tokenVal.substring(0, 15)}...`);
        setActiveSession((prev: any) => ({ ...(prev || session), roomName: returnedRoomName, isHost: backendIsHost }));
        setLiveKitToken(tokenVal);
        setLiveKitServerUrl(srvUrl);
        setInVirtualClassroom(true);
      } else {
        alert("Failed to obtain valid participant token from server.");
      }
    } catch (err: any) {
      console.error("[LiveKit Debug Error] Error joining live classroom:", err);
      const msg = err?.response?.data?.message || "Failed to join live class. Ensure the instructor has started the session.";
      alert(msg);
    } finally {
      setJoiningSessionId(null);
    }
  };

  // Build real display name from profile — never fall back to generic label
  const studentDisplayName = [user?.firstName, user?.lastName].filter(Boolean).join(' ').trim() || user?.email?.split('@')[0] || 'Student';

  if (inVirtualClassroom) {
    return (
      <LiveKitRoomContainer
        token={liveKitToken}
        serverUrl={liveKitServerUrl || process.env.NEXT_PUBLIC_LIVEKIT_URL || "wss://webrtc.hacksinfo.org:15001"}
        roomName={activeSession?.roomName || "lms-room-1"}
        identity={user?.id ? `stu-${user.id}` : `stu-${Date.now().toString(36)}`}
        userName={studentDisplayName}
        isHost={activeSession?.isHost === true}
        onLeave={() => setInVirtualClassroom(false)}
      />
    );
  }

  const getActiveTabList = () => {
    switch (activeTab) {
      case "LIVE_NOW":
        return liveNowClasses;
      case "UPCOMING":
        return upcomingClasses;
      case "COMPLETED":
        return completedClasses;
      case "MISSED":
        return missedClasses;
      default:
        return [];
    }
  };

  const currentList = getActiveTabList();

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16 font-sans text-gray-900 dark:text-white">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border border-indigo-700/50 relative overflow-hidden">
        <div className="space-y-2 max-w-xl z-10">
          <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
            <Radio size={18} className="text-red-400 animate-pulse" /> Enrolled Course Live Classes
          </div>
          <h1 className="text-3xl font-black tracking-tight">Student Live Classroom Portal</h1>
          <p className="text-indigo-200 text-xs leading-relaxed">
            Real-time interactive WebRTC live streams, raise hand, live whiteboard, screen share, and session recordings.
          </p>
        </div>

        <div className="flex gap-2 z-10 bg-white/10 p-1.5 rounded-2xl backdrop-blur-md">
          <button
            onClick={() => setActiveTab("LIVE_NOW")}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === "LIVE_NOW" ? "bg-red-500 text-white shadow-lg animate-pulse" : "text-white/80 hover:text-white"
            }`}
          >
            🔴 Live Now ({liveNowClasses.length})
          </button>
          <button
            onClick={() => setActiveTab("UPCOMING")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "UPCOMING" ? "bg-white text-gray-900 shadow-md font-extrabold" : "text-white/80 hover:text-white"
            }`}
          >
            📅 Upcoming ({upcomingClasses.length})
          </button>
          <button
            onClick={() => setActiveTab("COMPLETED")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "COMPLETED" ? "bg-white text-gray-900 shadow-md font-extrabold" : "text-white/80 hover:text-white"
            }`}
          >
            ✓ Completed ({completedClasses.length})
          </button>
          <button
            onClick={() => setActiveTab("MISSED")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "MISSED" ? "bg-white text-gray-900 shadow-md font-extrabold" : "text-white/80 hover:text-white"
            }`}
          >
            ⚠️ Missed ({missedClasses.length})
          </button>
        </div>
      </div>

      {/* Class Cards Grid */}
      {loading ? (
        <div className="p-12 text-center text-xs font-bold text-gray-400">Loading your live classes...</div>
      ) : currentList.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-3xl p-12 text-center space-y-3">
          <Video className="mx-auto text-indigo-400" size={40} />
          <p className="text-sm font-bold text-gray-700 dark:text-gray-300">
            No {activeTab.toLowerCase().replace("_", " ")} live classes found
          </p>
          <p className="text-xs text-gray-500">
            When your course instructor schedules or launches a live class, it will appear here in real-time.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {currentList.map((session) => {
            const isLive = session.isLive || session.status === "LIVE";
            const canJoin = session.canJoin !== undefined ? session.canJoin : isLive;

            return (
              <div
                key={session.id}
                className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-3xl p-6 shadow-sm space-y-4 relative overflow-hidden"
              >
                <div className="flex justify-between items-start">
                  <span
                    className={`px-3 py-1 text-white text-[10px] font-black rounded-full uppercase tracking-wider ${
                      isLive ? "bg-red-600 animate-pulse" : "bg-indigo-600"
                    }`}
                  >
                    {isLive ? "🔴 LIVE NOW" : session.status || "SCHEDULED"}
                  </span>
                  <span className="text-xs text-gray-400 font-mono font-bold">
                    ⏱️ {session.scheduledAt ? new Date(session.scheduledAt).toLocaleString() : "Scheduled"}
                  </span>
                </div>

                <div>
                  <h3 className="font-black text-lg text-gray-900 dark:text-white leading-snug">{session.title}</h3>
                  <p className="text-xs text-gray-500 font-bold mt-1">Course: {session.course}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 bg-gray-50 dark:bg-gray-900/50 p-3 rounded-2xl border border-gray-100 dark:border-gray-800">
                  <p>
                    <span className="font-bold text-gray-700 dark:text-gray-300">Instructor:</span>{" "}
                    {session.instructor || "Instructor"}
                  </p>
                  <p>
                    <span className="font-bold text-gray-700 dark:text-gray-300">Subject:</span>{" "}
                    {session.subject || "Core Subject"}
                  </p>
                  <p>
                    <span className="font-bold text-gray-700 dark:text-gray-300">Duration:</span>{" "}
                    {session.durationMinutes || 60} Mins
                  </p>
                  <p>
                    <span className="font-bold text-gray-700 dark:text-gray-300">Engine:</span> WebRTC SFU
                  </p>
                </div>

                {session.status === "COMPLETED" || session.status === "ENDED" ? (
                  session.recordingUrl ? (
                    <a
                      href={session.recordingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer"
                    >
                      <Play size={18} /> Watch Recording
                    </a>
                  ) : (
                    <button
                      disabled
                      className="w-full py-3.5 bg-gray-150 dark:bg-gray-800 text-gray-400 font-bold text-xs rounded-2xl flex items-center justify-center gap-2 opacity-60 cursor-not-allowed border border-gray-200 dark:border-gray-700"
                    >
                      <CheckCircle2 size={16} /> Session Ended (No Recording)
                    </button>
                  )
                ) : (
                  <button
                    onClick={() => handleJoinClassroom(session)}
                    disabled={!canJoin || joiningSessionId === (session.id || session.roomName)}
                    className={`w-full py-3.5 font-black text-xs rounded-2xl shadow-lg flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      canJoin
                        ? "bg-red-600 hover:bg-red-700 text-white animate-pulse"
                        : "bg-gray-200 dark:bg-gray-700 text-gray-400"
                    }`}
                  >
                    <Video size={18} />
                    {joiningSessionId === (session.id || session.roomName)
                      ? "Authenticating LiveKit Token..."
                      : canJoin
                      ? "Join Virtual Classroom Now"
                      : "Join Button Disabled (Class Not Started)"}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
