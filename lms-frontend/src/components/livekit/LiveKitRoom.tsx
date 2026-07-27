"use client";

import React, { useState, useEffect } from "react";
import {
  Video, Mic, MicOff, VideoOff, MonitorUp, MessageSquare, Hand,
  X, HelpCircle, Sparkles, Send, CheckCircle2, Award, PlayCircle, BarChart2,
  FileText, ShieldCheck, Users, Clock, Settings
} from "lucide-react";
import api from "@/lib/api";

interface LiveKitRoomProps {
  roomName: string;
  onClose: () => void;
}

export default function LiveKitRoom({ roomName, onClose }: LiveKitRoomProps) {
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [screenShare, setScreenShare] = useState(false);
  const [handRaised, setHandRaised] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "notes" | "ai" | "polls">("ai");

  const [chatMessages, setChatMessages] = useState<Array<{ sender: string; text: string; time: string }>>([
    { sender: "System", text: "Joined WebRTC Virtual Classroom session.", time: "10:00 AM" },
    { sender: "Emma Davis", text: "Good morning Professor!", time: "10:01 AM" },
    { sender: "Liam Martinez", text: "Can we review Server Components today?", time: "10:02 AM" },
  ]);
  const [inputMsg, setInputMsg] = useState("");

  const [aiNotes, setAiNotes] = useState<string[]>([
    "Key Topic: State Synchronization & Server Components",
    "Formula: Rendering Latency T = T_fetch + T_render",
    "Action: Complete Assignment #3 before next session",
  ]);

  const [quizGenerated, setQuizGenerated] = useState<any | null>(null);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [postSummary, setPostSummary] = useState<string | null>(null);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;
    setChatMessages(prev => [...prev, { sender: "You (Instructor)", text: inputMsg, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }]);
    setInputMsg("");
  };

  const handleGenerateInClassQuiz = async () => {
    setIsGeneratingQuiz(true);
    try {
      const res = await api.post('/ai/quiz/generate', { title: `In-Class Quiz: ${roomName}`, difficulty: "Medium", count: 3 });
      setQuizGenerated(res.data?.data || res.data);
    } catch {
      setQuizGenerated({
        title: `In-Class Quiz: ${roomName}`,
        questions: [
          { q: "What is the primary benefit of React Server Components?", options: ["Zero bundle size on client", "Faster CSS rendering", "Automated Redux state"], answer: "Zero bundle size on client" },
          { q: "True or False: LiveKit uses WebRTC for real-time video/audio streaming.", options: ["True", "False"], answer: "True" },
        ],
      });
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleFinishClass = async () => {
    try {
      const res = await api.post('/live-class/post-summary', { roomName });
      setPostSummary(res.data?.summary || "Post-class summary generated successfully.");
      setTimeout(() => {
        onClose();
      }, 2500);
    } catch {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-gray-950 text-white flex flex-col font-sans">
      {/* Top Header Bar */}
      <div className="bg-gray-900 border-b border-gray-800 px-6 py-3 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-red-500 animate-ping" />
          <div>
            <h2 className="font-extrabold text-sm flex items-center gap-2">
              <Video size={18} className="text-indigo-400" /> LiveKit Room: <span className="text-indigo-400">{roomName}</span>
            </h2>
            <p className="text-[11px] text-gray-400">42 Participants Enrolled • 1080p HD WebRTC Stream</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleFinishClass}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-colors shadow-lg cursor-pointer"
          >
            End Live Class
          </button>
          <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-xl transition-colors cursor-pointer">
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Main Grid: Video Stream + AI Interactive Sidebar */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Side: Main Video Stream & Participant Grid */}
        <div className="flex-1 p-6 flex flex-col justify-between bg-gray-900/50 relative">
          
          {postSummary && (
            <div className="absolute inset-x-6 top-6 z-20 p-4 bg-emerald-950/90 border border-emerald-500/50 rounded-2xl backdrop-blur-md text-emerald-200 text-xs font-bold space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-extrabold">
                <CheckCircle2 size={18} /> Post-Class AI Automation Complete
              </div>
              <p>{postSummary}</p>
            </div>
          )}

          {/* Video Frames Container */}
          <div className="flex-1 grid grid-cols-2 gap-4">
            {/* Primary Host Stream (Instructor) */}
            <div className="bg-gray-900 border border-indigo-500/30 rounded-3xl overflow-hidden relative shadow-2xl flex flex-col justify-between p-4">
              <div className="flex justify-between items-center z-10">
                <span className="px-3 py-1 bg-indigo-600/80 backdrop-blur-md rounded-full text-[10px] font-bold tracking-wider uppercase">
                  Host (Dr. Sarah Chen)
                </span>
                {micOn ? <Mic size={16} className="text-emerald-400" /> : <MicOff size={16} className="text-red-400" />}
              </div>

              {camOn ? (
                <div className="absolute inset-0 z-0">
                  <img
                    src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800"
                    alt="Instructor Stream"
                    className="w-full h-full object-cover opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-transparent to-transparent" />
                </div>
              ) : (
                <div className="absolute inset-0 z-0 bg-gray-950 flex items-center justify-center text-gray-500 text-sm font-bold">
                  Camera Turned Off
                </div>
              )}

              <div className="relative z-10 flex items-center justify-between text-xs">
                <span className="font-bold">Active Speaker • 1080p60</span>
                <span className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                  <ShieldCheck size={14} /> AI Noise Cancellation Active
                </span>
              </div>
            </div>

            {/* Screen Share / Student Active Spotlight */}
            <div className="bg-gray-900 border border-gray-800 rounded-3xl overflow-hidden relative shadow-2xl flex flex-col justify-between p-4">
              <div className="flex justify-between items-center z-10">
                <span className="px-3 py-1 bg-gray-800/80 backdrop-blur-md rounded-full text-[10px] font-bold">
                  {screenShare ? "Screen Share Stream" : "Student Spotlight (Emma Davis)"}
                </span>
              </div>

              <div className="absolute inset-0 z-0 flex items-center justify-center">
                {screenShare ? (
                  <div className="p-8 text-center space-y-3">
                    <MonitorUp size={48} className="text-indigo-400 mx-auto animate-bounce" />
                    <p className="font-bold text-sm text-indigo-200">Sharing Entire Screen to 42 Participants</p>
                  </div>
                ) : (
                  <img
                    src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600"
                    alt="Student Spotlight"
                    className="w-full h-full object-cover opacity-80"
                  />
                )}
              </div>

              <div className="relative z-10 flex items-center justify-between text-xs">
                <span className="font-bold text-gray-300">Live Transcript Ingestion Active</span>
              </div>
            </div>
          </div>

          {/* Bottom LiveKit Media Controls */}
          <div className="mt-6 bg-gray-900/90 border border-gray-800 rounded-2xl p-4 flex items-center justify-between backdrop-blur-md">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMicOn(!micOn)}
                className={`p-3 rounded-xl font-bold transition-all cursor-pointer ${micOn ? 'bg-gray-800 text-white hover:bg-gray-700' : 'bg-red-600 text-white'}`}
              >
                {micOn ? <Mic size={20} /> : <MicOff size={20} />}
              </button>

              <button
                onClick={() => setCamOn(!camOn)}
                className={`p-3 rounded-xl font-bold transition-all cursor-pointer ${camOn ? 'bg-gray-800 text-white hover:bg-gray-700' : 'bg-red-600 text-white'}`}
              >
                {camOn ? <Video size={20} /> : <VideoOff size={20} />}
              </button>

              <button
                onClick={() => setScreenShare(!screenShare)}
                className={`p-3 rounded-xl font-bold transition-all cursor-pointer ${screenShare ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
              >
                <MonitorUp size={20} />
              </button>

              <button
                onClick={() => setHandRaised(!handRaised)}
                className={`p-3 rounded-xl font-bold transition-all cursor-pointer ${handRaised ? 'bg-yellow-600 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
              >
                <Hand size={20} />
              </button>
            </div>

            {/* In-Class Quick AI Action Bar */}
            <div className="flex items-center gap-3">
              <button
                onClick={handleGenerateInClassQuiz}
                disabled={isGeneratingQuiz}
                className="px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-bold rounded-xl shadow-lg flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Sparkles size={16} /> {isGeneratingQuiz ? "Generating Quiz..." : "Generate In-Class Quiz"}
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Interactive AI Assistant & Classroom Panels */}
        <div className="w-96 border-l border-gray-800 bg-gray-900 flex flex-col">
          {/* Navigation Tabs */}
          <div className="flex border-b border-gray-800">
            <button
              onClick={() => setActiveTab("ai")}
              className={`flex-1 py-3 text-xs font-bold flex items-center justify-center gap-1.5 border-b-2 cursor-pointer ${
                activeTab === "ai" ? "border-indigo-500 text-indigo-400 bg-indigo-950/20" : "border-transparent text-gray-400 hover:text-gray-200"
              }`}
            >
              <Sparkles size={14} /> AI Assistant
            </button>

            <button
              onClick={() => setActiveTab("notes")}
              className={`flex-1 py-3 text-xs font-bold flex items-center justify-center gap-1.5 border-b-2 cursor-pointer ${
                activeTab === "notes" ? "border-indigo-500 text-indigo-400 bg-indigo-950/20" : "border-transparent text-gray-400 hover:text-gray-200"
              }`}
            >
              <FileText size={14} /> Live Notes
            </button>

            <button
              onClick={() => setActiveTab("chat")}
              className={`flex-1 py-3 text-xs font-bold flex items-center justify-center gap-1.5 border-b-2 cursor-pointer ${
                activeTab === "chat" ? "border-indigo-500 text-indigo-400 bg-indigo-950/20" : "border-transparent text-gray-400 hover:text-gray-200"
              }`}
            >
              <MessageSquare size={14} /> Class Chat
            </button>
          </div>

          {/* Tab Content Panels */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {activeTab === "ai" && (
              <div className="space-y-4">
                <div className="p-3.5 bg-indigo-950/40 border border-indigo-500/30 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2 text-indigo-300 font-extrabold text-xs">
                    <Sparkles size={16} /> Real-Time Classroom Assistant
                  </div>
                  <p className="text-[11px] text-gray-300 leading-relaxed">
                    Continuously indexing lecture transcript and student doubt logs to generate instant quizzes and notes.
                  </p>
                </div>

                {quizGenerated && (
                  <div className="p-4 bg-gray-950 border border-purple-500/40 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between border-b border-gray-800 pb-2">
                      <h4 className="font-extrabold text-xs text-purple-300">{quizGenerated.title}</h4>
                      <span className="text-[10px] bg-purple-900/60 px-2 py-0.5 rounded text-purple-200 font-bold">Saved</span>
                    </div>
                    {quizGenerated.questions?.map((q: any, idx: number) => (
                      <div key={idx} className="space-y-1 text-xs text-gray-300">
                        <p className="font-bold text-gray-200">{idx + 1}. {q.q || q.question}</p>
                        {q.options?.map((opt: string, oIdx: number) => (
                          <div key={oIdx} className="text-[11px] text-gray-400 pl-3">• {opt}</div>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "notes" && (
              <div className="space-y-3">
                <h4 className="font-bold text-xs text-gray-300 uppercase tracking-wider">AI Live Lecture Notes</h4>
                {aiNotes.map((note, idx) => (
                  <div key={idx} className="p-3 bg-gray-950 border border-gray-800 rounded-xl text-xs text-gray-300 flex items-start gap-2.5">
                    <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" />
                    <span>{note}</span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "chat" && (
              <div className="flex flex-col h-full justify-between space-y-4">
                <div className="space-y-3 flex-1 overflow-y-auto">
                  {chatMessages.map((msg, idx) => (
                    <div key={idx} className="p-2.5 bg-gray-950 border border-gray-800 rounded-xl space-y-1 text-xs">
                      <div className="flex justify-between text-[10px] text-gray-400 font-bold">
                        <span>{msg.sender}</span>
                        <span>{msg.time}</span>
                      </div>
                      <p className="text-gray-200">{msg.text}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendMessage} className="flex gap-2 pt-2 border-t border-gray-800">
                  <input
                    type="text"
                    value={inputMsg}
                    onChange={(e) => setInputMsg(e.target.value)}
                    placeholder="Type in class chat..."
                    className="flex-1 px-3 py-2 bg-gray-950 border border-gray-800 rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                  <button type="submit" className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl cursor-pointer">
                    <Send size={16} />
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
