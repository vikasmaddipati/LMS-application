"use client";

import React, { useState, useEffect } from "react";
import {
  Video, Mic, MicOff, VideoOff, MonitorUp, MessageSquare, Hand,
  X, ShieldCheck, Users, Radio, PhoneOff, AlertCircle, Sparkles, Send, FileText
} from "lucide-react";
import api from "@/lib/api";
import {
  LiveKitRoom as LiveKitContainer,
  RoomAudioRenderer,
  VideoTrack,
  useTracks,
  useParticipants,
  useLocalParticipant,
  useChat,
  useConnectionState,
} from "@livekit/components-react";
import "@livekit/components-styles";
import { Track, ConnectionState } from "livekit-client";

interface LiveKitRoomContainerProps {
  token: string;
  serverUrl: string;
  roomName: string;
  identity: string;
  userName?: string;
  isHost?: boolean;
  onLeave: () => void;
}

const formatLiveKitUrl = (url?: string) => {
  const base = url || process.env.NEXT_PUBLIC_LIVEKIT_URL || "wss://webrtc.hacksinfo.org:15001";
  return base.replace(/\/+$/, "").replace(/\/rtc$/, "");
};

export default function LiveKitRoomContainer({
  token,
  serverUrl,
  roomName,
  identity,
  userName = "Participant",
  isHost = false,
  onLeave,
}: LiveKitRoomContainerProps) {
  const livekitServer = formatLiveKitUrl(serverUrl);

  if (!token) {
    return (
      <div className="fixed inset-0 z-50 bg-gray-950 text-white flex flex-col items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-gray-900 border border-red-500/40 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
          <AlertCircle size={48} className="text-red-400 mx-auto" />
          <h3 className="font-extrabold text-base text-red-200">LiveKit Connection Error</h3>
          <p className="text-xs text-gray-300">Invalid or missing token for room: {roomName}</p>
          <button
            onClick={onLeave}
            className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Leave Classroom
          </button>
        </div>
      </div>
    );
  }

  return (
    <LiveKitContainer
      serverUrl={livekitServer}
      token={token}
      connect={true}
      options={{
        autoSubscribe: true,
        publishDefaults: {
          simulcast: false,
        },
        peerConnectionTimeout: 20000,
        rtcConfig: {
          iceCandidatePoolSize: 10,
        },
      }}
      onError={(err) => {
        console.warn("LiveKit Room Event Notice:", err?.message || err);
      }}
      className="fixed inset-0 z-50 bg-gray-950 text-white flex flex-col font-sans"
    >
      <RoomAudioRenderer />
      <LiveKitRoomContainerInner
        roomName={roomName}
        serverUrl={livekitServer}
        userName={userName}
        isHost={isHost}
        onLeave={onLeave}
      />
    </LiveKitContainer>
  );
}

function LiveKitRoomContainerInner({
  roomName,
  serverUrl,
  userName,
  isHost,
  onLeave,
}: {
  roomName: string;
  serverUrl: string;
  userName: string;
  isHost: boolean;
  onLeave: () => void;
}) {
  const connectionState = useConnectionState();
  const { localParticipant, isMicrophoneEnabled, isCameraEnabled, isScreenShareEnabled } = useLocalParticipant();
  const participants = useParticipants();
  const tracks = useTracks([Track.Source.Camera, Track.Source.ScreenShare], { onlySubscribed: false });
  const { chatMessages, send: sendChatMessage } = useChat();

  const [activeTab, setActiveTab] = useState<"chat" | "participants" | "notes" | null>("chat");
  const [chatInput, setChatInput] = useState("");
  const [handRaised, setHandRaised] = useState(false);
  const [noteInput, setNoteInput] = useState("");
  const [lessonNotes, setLessonNotes] = useState<Array<{ content: string; time: string }>>([]);
  const [hasPublishedInitialTracks, setHasPublishedInitialTracks] = useState(false);

  const isConnected = connectionState === ConnectionState.Connected;

  // Auto-publish local tracks AFTER room is connected
  useEffect(() => {
    console.log("LiveKit Connection State:", connectionState, "| Room Name:", roomName);

    if (isConnected && !hasPublishedInitialTracks) {
      setHasPublishedInitialTracks(true);
      const publishMedia = async () => {
        try {
          console.log("Room connected! Requesting media permissions & enabling camera & mic...");
          if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
            try {
              await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            } catch (pErr) {
              console.warn("Device permission prompt notice:", pErr);
            }
          }
          await localParticipant.setCameraEnabled(true);
          console.log("Camera Published");
          await localParticipant.setMicrophoneEnabled(true);
          console.log("Microphone Published");
        } catch (err: any) {
          console.warn("Initial track publication notice:", err?.message || err);
        }
      };
      publishMedia();
    }
  }, [connectionState, isConnected, hasPublishedInitialTracks, localParticipant, roomName]);

  const handleToggleMic = async () => {
    if (!isConnected) {
      console.warn("LiveKit engine is still connecting to room...");
      return;
    }
    try {
      await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
    } catch (err: any) {
      console.warn("Microphone toggle notice:", err?.message || err);
    }
  };

  const handleToggleCam = async () => {
    if (!isConnected) {
      console.warn("LiveKit engine is still connecting to room...");
      return;
    }
    try {
      await localParticipant.setCameraEnabled(!isCameraEnabled);
    } catch (err: any) {
      console.warn("Camera toggle notice:", err?.message || err);
    }
  };

  const handleToggleScreenShare = async () => {
    if (!isConnected) {
      console.warn("LiveKit engine is still connecting to room...");
      return;
    }
    try {
      await localParticipant.setScreenShareEnabled(!isScreenShareEnabled);
    } catch (err: any) {
      console.warn("Screen share notice:", err?.message || err);
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendChatMessage(chatInput);
    setChatInput("");
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteInput.trim()) return;
    const newNote = {
      content: noteInput,
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setLessonNotes((prev) => [...prev, newNote]);
    try {
      await api.post("/live-class/notes", {
        lessonId: roomName,
        timestamp: Math.floor(Date.now() / 1000),
        content: noteInput,
      });
    } catch (err) {
      console.warn("Saved note locally.");
    }
    setNoteInput("");
  };

  return (
    <div className="flex-1 flex flex-col font-sans overflow-hidden">
      {/* Top Bar */}
      <div className="h-16 bg-gray-900/90 border-b border-gray-800 px-6 flex justify-between items-center z-10">
        <div className="flex items-center gap-3">
          <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
          <div>
            <h2 className="font-extrabold text-sm flex items-center gap-2">
              <Video className="text-emerald-500" size={18} /> LiveKit Session ({roomName})
            </h2>
            <p className="text-[10px] text-emerald-400 font-mono flex items-center gap-2">
              Server: {serverUrl} • State: <span className="uppercase font-bold">{connectionState}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="px-3 py-1 bg-emerald-950 text-emerald-300 border border-emerald-800 text-xs font-bold rounded-full flex items-center gap-1.5">
            <ShieldCheck size={14} /> LiveKit Real Media Feed Active
          </span>
          <button
            onClick={onLeave}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl shadow-lg flex items-center gap-1.5 cursor-pointer"
          >
            <PhoneOff size={14} /> {isHost ? "End Class for All" : "Leave Classroom"}
          </button>
        </div>
      </div>

      {/* Main Video View & Sidebar */}
      <div className="flex-1 flex overflow-hidden">
        {/* Real Tracks Video Canvas */}
        <div className="flex-1 bg-black p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 relative overflow-y-auto">
          {tracks.length > 0 ? (
            tracks.map((trackRef) => (
              <div
                key={trackRef.publication?.trackSid || trackRef.participant.identity}
                className="bg-gray-900 border border-gray-800 rounded-3xl overflow-hidden relative shadow-2xl flex flex-col justify-between p-3 min-h-[220px]"
              >
                <div className="flex justify-between items-center z-10">
                  <span className="px-3 py-1 bg-black/70 backdrop-blur-md rounded-full text-[11px] font-bold text-white">
                    {trackRef.participant.name || trackRef.participant.identity}
                    {trackRef.participant.isLocal ? " (You)" : ""}
                  </span>
                  <span className="text-[10px] bg-emerald-600/80 px-2 py-0.5 rounded text-white font-bold">
                    {trackRef.source === Track.Source.ScreenShare ? "Screen Share" : "Live Video"}
                  </span>
                </div>

                <div className="absolute inset-0 z-0 bg-black flex items-center justify-center">
                  <VideoTrack trackRef={trackRef} className="w-full h-full object-cover" />
                </div>

                <div className="relative z-10 flex justify-between items-center text-xs">
                  <span className="text-[10px] bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 font-bold px-2 py-0.5 rounded">
                    LiveKit Real Media Stream
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full aspect-video bg-gray-900 rounded-3xl border border-gray-800 p-8 flex flex-col items-center justify-center space-y-4">
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-emerald-600 to-indigo-600 flex items-center justify-center font-extrabold text-3xl shadow-xl border-4 border-emerald-400/40">
                {userName?.[0] || "P"}
              </div>
              <div className="text-center space-y-1">
                <h3 className="font-extrabold text-sm text-gray-200">{userName} (You)</h3>
                <p className="text-xs text-gray-400">
                  {isCameraEnabled ? "WebCam Active • Publishing Stream" : "Turn on camera or microphone below to publish media streams to classroom."}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar Panel */}
        {activeTab && (
          <div className="w-80 border-l border-gray-800 bg-gray-900 flex flex-col">
            <div className="p-4 border-b border-gray-800 flex justify-between items-center">
              <h3 className="font-extrabold text-xs text-gray-200 uppercase tracking-wider">
                {activeTab === "chat" ? "Classroom Chat" : activeTab === "participants" ? "Participant Roster" : "Classroom Notes"}
              </h3>
              <button onClick={() => setActiveTab(null)} className="text-xs text-gray-400 hover:text-white cursor-pointer">
                Close
              </button>
            </div>

            {/* Chat Tab */}
            {activeTab === "chat" && (
              <div className="flex-1 flex flex-col justify-between p-4 space-y-3 overflow-hidden text-xs">
                <div className="flex-1 space-y-3 overflow-y-auto">
                  {chatMessages.map((msg, idx) => (
                    <div key={idx} className="p-3 bg-gray-800/80 rounded-xl border border-gray-700/50 space-y-1">
                      <div className="flex justify-between text-[10px] text-gray-400">
                        <span className="font-bold text-emerald-400">{msg.from?.name || msg.from?.identity || "Participant"}</span>
                        <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                      </div>
                      <p className="text-gray-200">{msg.message}</p>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendChat} className="pt-2 border-t border-gray-800 flex gap-2">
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
              </div>
            )}

            {/* Roster Tab */}
            {activeTab === "participants" && (
              <div className="flex-1 p-4 space-y-3 overflow-y-auto text-xs">
                {participants.map((p) => (
                  <div key={p.identity} className="p-3 bg-gray-800/60 rounded-xl flex justify-between items-center">
                    <div>
                      <p className="font-bold text-gray-200 flex items-center gap-1.5">
                        {p.name || p.identity}
                        {p.isLocal ? " (You)" : ""}
                        {p.isSpeaking && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {p.isMicrophoneEnabled ? <Mic size={14} className="text-emerald-400" /> : <MicOff size={14} className="text-red-400" />}
                      {p.isCameraEnabled ? <Video size={14} className="text-emerald-400" /> : <VideoOff size={14} className="text-red-400" />}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Notes Tab */}
            {activeTab === "notes" && (
              <div className="flex-1 p-4 space-y-3 overflow-y-auto text-xs">
                <form onSubmit={handleAddNote} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Timestamped note..."
                    value={noteInput}
                    onChange={(e) => setNoteInput(e.target.value)}
                    className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                  <button type="submit" className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs cursor-pointer">
                    Add
                  </button>
                </form>

                {lessonNotes.map((n, i) => (
                  <div key={i} className="p-3 bg-gray-800/60 rounded-xl flex justify-between items-start">
                    <p className="text-gray-200">{n.content}</p>
                    <span className="text-[10px] text-gray-400 font-mono">{n.time}</span>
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
            onClick={handleToggleMic}
            className={`p-3.5 rounded-2xl transition-all cursor-pointer ${
              isMicrophoneEnabled ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
            }`}
            title={isMicrophoneEnabled ? "Mute Microphone" : "Unmute Microphone"}
          >
            {isMicrophoneEnabled ? <Mic size={20} /> : <MicOff size={20} />}
          </button>

          <button
            onClick={handleToggleCam}
            className={`p-3.5 rounded-2xl transition-all cursor-pointer ${
              isCameraEnabled ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
            }`}
            title={isCameraEnabled ? "Turn Off Camera" : "Turn On Camera"}
          >
            {isCameraEnabled ? <Video size={20} /> : <VideoOff size={20} />}
          </button>

          <button
            onClick={handleToggleScreenShare}
            className={`p-3.5 rounded-2xl transition-all cursor-pointer ${
              isScreenShareEnabled ? "bg-indigo-600 text-white" : "bg-gray-800 hover:bg-gray-700 text-gray-200"
            }`}
            title="Share Screen"
          >
            <MonitorUp size={20} />
          </button>

          <button
            onClick={() => setHandRaised(!handRaised)}
            className={`p-3.5 rounded-2xl transition-all cursor-pointer ${
              handRaised ? "bg-amber-500 text-white animate-bounce" : "bg-gray-800 hover:bg-gray-700 text-gray-200"
            }`}
            title="Raise Hand"
          >
            <Hand size={20} />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab(activeTab === "participants" ? null : "participants")}
            className={`px-4 py-2.5 font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer transition-all ${
              activeTab === "participants" ? "bg-emerald-600 text-white" : "bg-gray-800 hover:bg-gray-700 text-gray-200"
            }`}
          >
            <Users size={16} /> Roster ({participants.length})
          </button>
          <button
            onClick={() => setActiveTab(activeTab === "chat" ? null : "chat")}
            className={`px-4 py-2.5 font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer transition-all ${
              activeTab === "chat" ? "bg-emerald-600 text-white" : "bg-gray-800 hover:bg-gray-700 text-gray-200"
            }`}
          >
            <MessageSquare size={16} /> Chat
          </button>
          <button
            onClick={() => setActiveTab(activeTab === "notes" ? null : "notes")}
            className={`px-4 py-2.5 font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer transition-all ${
              activeTab === "notes" ? "bg-emerald-600 text-white" : "bg-gray-800 hover:bg-gray-700 text-gray-200"
            }`}
          >
            <FileText size={16} /> Notes
          </button>
        </div>
      </div>
    </div>
  );
}
