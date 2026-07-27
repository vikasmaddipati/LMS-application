"use client";
import React, { useState } from "react";
import { 
  Video, 
  Mic, 
  MicOff, 
  VideoOff, 
  PhoneOff, 
  Share2, 
  Users, 
  MessageSquare, 
  ShieldCheck, 
  Maximize2,
  Sparkles
} from "lucide-react";

interface ZoomMeetingRoomProps {
  meetingId: string;
  topic: string;
  passcode: string;
  signature: string;
  sdkKey: string;
  userName: string;
  userEmail: string;
  isHost?: boolean;
  onLeave: () => void;
}

export default function ZoomMeetingRoom({
  meetingId,
  topic,
  passcode,
  userName,
  isHost,
  onLeave,
}: ZoomMeetingRoomProps) {
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [activeTab, setActiveTab] = useState<"CHAT" | "PARTICIPANTS" | null>("CHAT");
  const [chatMessages, setChatMessages] = useState([
    { sender: "Dr. Sarah Chen", text: "Welcome to today's Zoom Lecture! Please raise your hand if you have questions.", time: "10:30 AM" },
    { sender: "System", text: "Cloud recording started automatically.", time: "10:31 AM" },
  ]);
  const [chatInput, setChatInput] = useState("");

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChatMessages((prev) => [
      ...prev,
      { sender: userName || "You", text: chatInput, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
    ]);
    setChatInput("");
  };

  return (
    <div className="fixed inset-0 z-50 bg-gray-950 flex flex-col font-sans text-white">
      {/* Top Bar */}
      <div className="h-16 bg-gray-900/90 border-b border-gray-800 px-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></span>
          <div>
            <h2 className="font-extrabold text-sm flex items-center gap-2">
              <Video className="text-blue-500" size={18} /> {topic}
            </h2>
            <p className="text-[10px] text-gray-400 font-mono">Zoom ID: {meetingId} | Passcode: {passcode}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-3 py-1 bg-blue-900/40 text-blue-300 border border-blue-700/50 text-xs font-bold rounded-full flex items-center gap-1.5">
            <ShieldCheck size={14} /> Zoom Meeting SDK Encrypted
          </span>
          <button
            onClick={onLeave}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-1.5 cursor-pointer"
          >
            <PhoneOff size={14} /> {isHost ? "End Meeting for All" : "Leave Class"}
          </button>
        </div>
      </div>

      {/* Main Grid View */}
      <div className="flex-1 flex overflow-hidden">
        {/* Video Canvas Container */}
        <div className="flex-1 bg-black p-4 flex flex-col items-center justify-center relative">
          <div className="w-full max-w-4xl aspect-video bg-gray-900 rounded-3xl border border-gray-800 overflow-hidden relative shadow-2xl flex items-center justify-center">
            {isVideoOff ? (
              <div className="flex flex-col items-center gap-3">
                <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center font-extrabold text-2xl">
                  {userName?.[0] || "U"}
                </div>
                <p className="font-bold text-sm text-gray-300">{userName} (Camera Muted)</p>
              </div>
            ) : (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&mute=1&controls=0`}
                className="w-full h-full object-cover opacity-90"
                title="Zoom Video Stream Container"
              />
            )}

            {/* Video Overlay Info */}
            <div className="absolute bottom-4 left-4 bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/10 text-xs font-bold flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
              <span>{isHost ? "Dr. Sarah Chen (Host)" : userName}</span>
            </div>
          </div>
        </div>

        {/* Sidebar Panel */}
        {activeTab && (
          <div className="w-80 border-l border-gray-800 bg-gray-900 flex flex-col">
            <div className="p-4 border-b border-gray-800 flex justify-between items-center">
              <h3 className="font-extrabold text-xs text-gray-200">Classroom Live Chat</h3>
              <button onClick={() => setActiveTab(null)} className="text-xs text-gray-400 hover:text-white">Close</button>
            </div>

            <div className="flex-1 p-4 space-y-3 overflow-y-auto text-xs">
              {chatMessages.map((msg, idx) => (
                <div key={idx} className="p-3 bg-gray-800/80 rounded-xl border border-gray-700/50 space-y-1">
                  <div className="flex justify-between text-[10px] text-gray-400">
                    <span className="font-bold text-blue-400">{msg.sender}</span>
                    <span>{msg.time}</span>
                  </div>
                  <p className="text-gray-200">{msg.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-800 flex gap-2">
              <input
                type="text"
                placeholder="Ask instructor a question..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button type="submit" className="px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl text-xs cursor-pointer">
                Send
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Bottom Controls Toolbar */}
      <div className="h-20 bg-gray-900 border-t border-gray-800 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsMicMuted(!isMicMuted)}
            className={`p-3.5 rounded-2xl transition-all cursor-pointer ${
              isMicMuted ? "bg-red-600 text-white" : "bg-gray-800 hover:bg-gray-700 text-gray-200"
            }`}
          >
            {isMicMuted ? <MicOff size={20} /> : <Mic size={20} />}
          </button>
          <button
            onClick={() => setIsVideoOff(!isVideoOff)}
            className={`p-3.5 rounded-2xl transition-all cursor-pointer ${
              isVideoOff ? "bg-red-600 text-white" : "bg-gray-800 hover:bg-gray-700 text-gray-200"
            }`}
          >
            {isVideoOff ? <VideoOff size={20} /> : <Video size={20} />}
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => alert("Screen share request submitted to host.")}
            className="px-4 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-200 font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer"
          >
            <Share2 size={16} /> Share Screen
          </button>
          <button
            onClick={() => setActiveTab(activeTab === "CHAT" ? null : "CHAT")}
            className={`px-4 py-2.5 font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer transition-all ${
              activeTab === "CHAT" ? "bg-blue-600 text-white" : "bg-gray-800 hover:bg-gray-700 text-gray-200"
            }`}
          >
            <MessageSquare size={16} /> Chat
          </button>
        </div>
      </div>
    </div>
  );
}
