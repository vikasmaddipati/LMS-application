"use client";

import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import {
  Video, Mic, MicOff, Hand, MessageSquare, HelpCircle, FileText, CheckCircle2,
  Calendar, Users, Radio, Sparkles, AlertCircle, Play, Settings, X, Plus, ThumbsUp
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import LiveKitRoomContainer from "@/components/live-class/LiveKitRoomContainer";


export default function EnterpriseLiveClassesAndWebinarsPage() {
  const [activeMode, setActiveMode] = useState<"LIVE_CLASSES" | "WEBINARS">("LIVE_CLASSES");
  const [inVirtualClassroom, setInVirtualClassroom] = useState(false);
  const [activeSession, setActiveSession] = useState<any>(null);
  const [liveSessions, setLiveSessions] = useState<any[]>([]);
  const [webinars, setWebinars] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [liveKitToken, setLiveKitToken] = useState("");



  // Classroom state
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCamOn, setIsCamOn] = useState(true);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [activeClassTab, setActiveClassTab] = useState<"CHAT" | "POLLS" | "WHITEBOARD" | "SUMMARY">("CHAT");
  const [chatMessages, setChatMessages] = useState<any[]>([
    { id: "c1", sender: "Dr. Sarah Chen", text: "Welcome everyone! We will cover Consistent Hashing today.", isHost: true },
    { id: "c2", sender: "Deekshith J.", text: "Can we review virtual node multipliers?", isHost: false },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [pollVotes, setPollVotes] = useState({ optionA: 42, optionB: 18 });
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [loadingAiSummary, setLoadingAiSummary] = useState(false);

  useEffect(() => {
    fetchSessions();
  }, []);

  const fetchSessions = async () => {
    setLoading(true);
    try {
      const [sessRes, webRes] = await Promise.all([
        api.get('/live-class/sessions'),
        api.get('/live-class/webinars'),
      ]);
      setLiveSessions(sessRes.data || []);
      setWebinars(webRes.data || []);
    } catch {
      setLiveSessions([
        { id: "s1", title: "Advanced System Design & Microservices Live", instructor: "Dr. Sarah Chen", roomName: "lms-room-12", isLive: true, startTime: "10:30 AM Today" },
      ]);
      setWebinars([
        { id: "w1", title: "Cracking JEE 2026: 90-Day Master Strategy Webinar", isSimulated: true, ctaTitle: "Get JEE Crash Course at FLAT 40% OFF", ctaDiscount: 40, scheduledTime: "Live Now" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleJoinClassroom = async (session: any) => {
    setActiveSession(session);
    setInVirtualClassroom(true);
    try {
      const [tokRes] = await Promise.all([
        api.post('/live-class/token', { roomName: session.roomName || 'lms-room-12' }),
        api.post('/attendance/livekit-join', { sessionId: session.id || 's1', durationMinutes: 60 }),
      ]);
      if (tokRes.data?.token) {
        setLiveKitToken(tokRes.data.token);
      }
    } catch {
      // LiveKit token fallback
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChatMessages(prev => [...prev, { id: Date.now().toString(), sender: "You", text: chatInput, isHost: false }]);
    setChatInput("");
  };

  const handleGenerateAiSummary = async () => {
    setLoadingAiSummary(true);
    try {
      const res = await api.post(`/live-class/sessions/${activeSession?.id || 's1'}/ai-summary`);
      setAiSummary(res.data?.aiSummary || "AI Summary generated successfully.");
    } catch {
      setAiSummary("AI Session Summary:\n- Discussed Distributed Cache Architectures (Redis, Memcached).\n- Covered Raft Consensus Protocol & Paxos Consensus.\n- Action Item: Complete Assignment #4 by Friday.");
    } finally {
      setLoadingAiSummary(false);
    }
  };

  if (inVirtualClassroom) {
    return (
      <LiveKitRoomContainer
        token={liveKitToken}
        serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_URL || "wss://webrtc.hacksinfo.org:15001"}
        roomName={activeSession?.roomName || "lms-room-12"}
        identity="stu-101"
        userName="Deekshith Jamalpuram"
        isHost={false}
        onLeave={() => setInVirtualClassroom(false)}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12 font-sans text-gray-900 dark:text-white">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border border-indigo-700/50 relative overflow-hidden">
        <div className="space-y-2 max-w-xl z-10">
          <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
            <Radio size={18} className="text-red-400 animate-pulse" /> Virtual Classroom & Webinar Engine
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Live Classes & Evergreen Webinars</h1>
          <p className="text-indigo-200 text-xs leading-relaxed">
            LiveKit virtual classroom with raise hand, live polls, AI meeting notes, and simulated evergreen webinars.
          </p>
        </div>

        <div className="flex gap-2 z-10">
          <button
            onClick={() => setActiveMode("LIVE_CLASSES")}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeMode === "LIVE_CLASSES" ? "bg-yellow-400 text-gray-900 shadow-md" : "bg-white/10 text-white"
            }`}
          >
            Live Classes
          </button>
          <button
            onClick={() => setActiveMode("WEBINARS")}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
              activeMode === "WEBINARS" ? "bg-yellow-400 text-gray-900 shadow-md" : "bg-white/10 text-white"
            }`}
          >
            Webinars & Evergreen
          </button>
        </div>
      </div>

      {/* MODE 1: LIVE CLASSES */}
      {activeMode === "LIVE_CLASSES" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {liveSessions.map((session) => (
            <div key={session.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-start">
                <span className="px-2.5 py-1 bg-red-500 text-white text-[10px] font-black rounded-full uppercase">LIVE NOW</span>
                <span className="text-xs text-gray-400 font-bold">{session.startTime}</span>
              </div>
              <h3 className="font-extrabold text-base text-gray-900 dark:text-white leading-snug">{session.title}</h3>
              <p className="text-xs text-gray-500">Instructor: {session.instructor}</p>
              <button
                onClick={() => handleJoinClassroom(session)}
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2"
              >
                <Video size={16} /> Join Virtual Classroom Now
              </button>
            </div>
          ))}
        </div>
      )}

      {/* MODE 2: WEBINAR SYSTEM */}
      {activeMode === "WEBINARS" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {webinars.map((webinar) => (
            <div key={webinar.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-start">
                <span className="px-2.5 py-1 bg-purple-600 text-white text-[10px] font-black rounded-full uppercase">
                  {webinar.isSimulated ? "Evergreen Webinar" : "Live Webinar"}
                </span>
                <span className="text-xs text-gray-400 font-bold">{webinar.scheduledTime}</span>
              </div>
              <h3 className="font-extrabold text-base text-gray-900 dark:text-white leading-snug">{webinar.title}</h3>
              
              {webinar.ctaTitle && (
                <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-300 dark:border-amber-800 rounded-xl text-xs font-bold text-amber-800 dark:text-amber-300 flex justify-between items-center">
                  <span>{webinar.ctaTitle}</span>
                  <span className="px-2 py-0.5 bg-amber-600 text-white rounded text-[10px] font-black">{webinar.ctaDiscount}% OFF</span>
                </div>
              )}

              <button
                onClick={() => handleJoinClassroom({ title: webinar.title, instructor: "Webinar Host", roomName: "webinar-room-1" })}
                className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center gap-2"
              >
                <Play size={16} /> Enter Webinar Stage
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
