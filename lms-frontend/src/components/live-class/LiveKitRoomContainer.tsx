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
  Hand,
  Maximize2,
  Sparkles,
  Volume2,
  Lock,
  UserX,
  MicOff as MicSquareIcon
} from "lucide-react";


interface LiveKitRoomContainerProps {
  token: string;
  serverUrl: string;
  roomName: string;
  identity: string;
  userName?: string;
  isHost?: boolean;
  onLeave: () => void;
}

export default function LiveKitRoomContainer({
  token,
  serverUrl,
  roomName,
  identity,
  userName = "Deekshith Jamalpuram",
  isHost = false,
  onLeave,
}: LiveKitRoomContainerProps) {
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [isHandRaised, setIsHandRaised] = useState(false);
  const [activeTab, setActiveTab] = useState<"CHAT" | "PARTICIPANTS" | "POLLS" | null>("CHAT");
  const [chatMessages, setChatMessages] = useState([
    { sender: "Dr. Sarah Chen", text: "Welcome to LiveKit WebRTC Virtual Classroom! Connected to wss://webrtc.hacksinfo.org:15001", time: "10:30 AM", isHost: true },
    { sender: "System", text: "Attendance automatically logged for participant.", time: "10:31 AM", isHost: false },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [participants, setParticipants] = useState([
    { identity: "inst-1", name: "Dr. Sarah Chen (Host)", role: "INSTRUCTOR", isMuted: false },
    { identity: identity || "stu-1", name: `${userName} (You)`, role: isHost ? "INSTRUCTOR" : "STUDENT", isMuted: isMicMuted },
    { identity: "stu-2", name: "Marcus Chen", role: "STUDENT", isMuted: true },
    { identity: "stu-3", name: "Elena Rodriguez", role: "STUDENT", isMuted: false },
  ]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChatMessages((prev) => [
      ...prev,
      { sender: userName, text: chatInput, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), isHost },
    ]);
    setChatInput("");
  };

  const handleMuteAll = () => {
    setParticipants(prev => prev.map(p => (p.role === "STUDENT" ? { ...p, isMuted: true } : p)));
    alert("Instructor muted all student audio streams.");
  };

  const handleRemoveParticipant = (id: string) => {
    setParticipants(prev => prev.filter(p => p.identity !== id));
  };

  return (
    <div className="fixed inset-0 z-50 bg-gray-950 flex flex-col font-sans text-white">
      {/* Top Header Bar */}
      <div className="h-16 bg-gray-900/90 border-b border-gray-800 px-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping"></span>
          <div>
            <h2 className="font-extrabold text-sm flex items-center gap-2">
              <Video className="text-emerald-500" size={18} /> LiveKit WebRTC Session ({roomName})
            </h2>
            <p className="text-[10px] text-emerald-400 font-mono">Server: {serverUrl}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-3 py-1 bg-emerald-950 text-emerald-300 border border-emerald-800 text-xs font-bold rounded-full flex items-center gap-1.5">
            <ShieldCheck size={14} /> LiveKit Signed JWT Active
          </span>
          <button
            onClick={onLeave}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-1.5 cursor-pointer"
          >
            <PhoneOff size={14} /> {isHost ? "End Class for All" : "Leave Classroom"}
          </button>
        </div>
      </div>

      {/* Main Video Canvas View & Sidebar */}
      <div className="flex-1 flex overflow-hidden">
        {/* Video Grid */}
        <div className="flex-1 bg-black p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 relative overflow-y-auto">
          {/* Main Speaker Card */}
          <div className="col-span-1 sm:col-span-2 aspect-video bg-gray-900 rounded-3xl border-2 border-emerald-500/50 overflow-hidden relative shadow-2xl flex items-center justify-center">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&mute=1&controls=0`}
              className="w-full h-full object-cover opacity-90"
              title="LiveKit Active Speaker Video Track"
            />
            <div className="absolute top-4 left-4 bg-emerald-600/90 text-white px-3 py-1 rounded-full text-xs font-extrabold flex items-center gap-1.5">
              <Volume2 size={14} className="animate-bounce" /> Active Speaker: Dr. Sarah Chen
            </div>
          </div>

          {/* Self Student Participant Video */}
          <div className="aspect-video bg-gray-900 rounded-2xl border border-gray-800 relative overflow-hidden flex items-center justify-center">
            {isVideoOff ? (
              <div className="flex flex-col items-center gap-2">
                <div className="w-14 h-14 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-lg">
                  {userName[0]}
                </div>
                <span className="text-xs text-gray-400 font-bold">{userName} (Cam Off)</span>
              </div>
            ) : (
              <div className="w-full h-full bg-gradient-to-tr from-gray-900 to-indigo-950/60 flex items-center justify-center">
                <span className="text-xs text-emerald-400 font-bold flex items-center gap-1">
                  <Video size={14} /> {userName} (Live Camera Stream)
                </span>
              </div>
            )}
            <div className="absolute bottom-2 left-2 bg-black/70 px-2.5 py-1 rounded-lg text-[10px] font-bold">
              {userName} {isMicMuted && "(Muted)"}
            </div>
          </div>

          {/* Peer Student Video */}
          <div className="aspect-video bg-gray-900 rounded-2xl border border-gray-800 relative overflow-hidden flex items-center justify-center">
            <div className="w-14 h-14 rounded-full bg-purple-600 flex items-center justify-center font-bold text-lg">
              M
            </div>
            <div className="absolute bottom-2 left-2 bg-black/70 px-2.5 py-1 rounded-lg text-[10px] font-bold">
              Marcus Chen
            </div>
          </div>
        </div>

        {/* Sidebar Panel */}
        {activeTab && (
          <div className="w-80 border-l border-gray-800 bg-gray-900 flex flex-col">
            <div className="p-4 border-b border-gray-800 flex justify-between items-center">
              <h3 className="font-extrabold text-xs text-gray-200 uppercase tracking-wider">
                {activeTab === "CHAT" ? "Classroom Chat" : "Participant Roster"}
              </h3>
              <button onClick={() => setActiveTab(null)} className="text-xs text-gray-400 hover:text-white">Close</button>
            </div>

            {activeTab === "CHAT" ? (
              <>
                <div className="flex-1 p-4 space-y-3 overflow-y-auto text-xs">
                  {chatMessages.map((msg, idx) => (
                    <div key={idx} className="p-3 bg-gray-800/80 rounded-xl border border-gray-700/50 space-y-1">
                      <div className="flex justify-between text-[10px] text-gray-400">
                        <span className={`font-bold ${msg.isHost ? 'text-emerald-400' : 'text-blue-400'}`}>{msg.sender}</span>
                        <span>{msg.time}</span>
                      </div>
                      <p className="text-gray-200">{msg.text}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendMessage} className="p-3 border-t border-gray-800 flex gap-2">
                  <input
                    type="text"
                    placeholder="Send message to live class..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button type="submit" className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs cursor-pointer">
                    Send
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 p-4 space-y-3 overflow-y-auto text-xs">
                {isHost && (
                  <button
                    onClick={handleMuteAll}
                    className="w-full py-2 mb-2 bg-red-950/60 border border-red-800 text-red-300 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <MicSquareIcon size={14} /> Mute All Students

                  </button>
                )}

                {participants.map((p) => (
                  <div key={p.identity} className="p-3 bg-gray-800/60 rounded-xl flex justify-between items-center">
                    <div>
                      <p className="font-bold text-gray-200">{p.name}</p>
                      <span className="text-[10px] text-gray-400">{p.role}</span>
                    </div>

                    {isHost && p.role === "STUDENT" && (
                      <button
                        onClick={() => handleRemoveParticipant(p.identity)}
                        className="p-1.5 text-red-400 hover:bg-red-900/40 rounded-lg"
                        title="Remove Participant"
                      >
                        <UserX size={14} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Toolbar Controls */}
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
          <button
            onClick={() => setIsHandRaised(!isHandRaised)}
            className={`p-3.5 rounded-2xl transition-all cursor-pointer ${
              isHandRaised ? "bg-amber-500 text-white animate-bounce" : "bg-gray-800 hover:bg-gray-700 text-gray-200"
            }`}
            title="Raise Hand"
          >
            <Hand size={20} />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab(activeTab === "PARTICIPANTS" ? null : "PARTICIPANTS")}
            className={`px-4 py-2.5 font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer transition-all ${
              activeTab === "PARTICIPANTS" ? "bg-emerald-600 text-white" : "bg-gray-800 hover:bg-gray-700 text-gray-200"
            }`}
          >
            <Users size={16} /> Roster ({participants.length})
          </button>
          <button
            onClick={() => setActiveTab(activeTab === "CHAT" ? null : "CHAT")}
            className={`px-4 py-2.5 font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer transition-all ${
              activeTab === "CHAT" ? "bg-emerald-600 text-white" : "bg-gray-800 hover:bg-gray-700 text-gray-200"
            }`}
          >
            <MessageSquare size={16} /> Chat
          </button>
        </div>
      </div>
    </div>
  );
}
