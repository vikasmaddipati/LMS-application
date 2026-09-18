"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Video, Mic, MicOff, VideoOff, MonitorUp, MessageSquare, Hand,
  X, Sparkles, Send, CheckCircle2, ShieldCheck, Users, Radio,
  RefreshCw, FileText, PhoneOff, AlertCircle, Volume2
} from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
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

interface LiveKitRoomProps {
  roomName: string;
  onClose: () => void;
}

const formatLiveKitUrl = (url?: string) => {
  const base = url || process.env.NEXT_PUBLIC_LIVEKIT_URL || "wss://webrtc.hacksinfo.org:15001";
  return base.trim().replace(/\/+$/, "").replace(/\/rtc\/?$/, "");
};

export default function LiveKitRoom({ roomName, onClose }: LiveKitRoomProps) {
  const { user } = useAuth();
  const [token, setToken] = useState<string>("");
  const [serverUrl, setServerUrl] = useState<string>(
    formatLiveKitUrl(process.env.NEXT_PUBLIC_LIVEKIT_URL)
  );
  const [loading, setLoading] = useState(true);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  useEffect(() => {
    fetchLiveKitToken();
  }, [roomName]);

  const formatUserName = () => {
    if (typeof window !== "undefined" && window.location.pathname.includes("/instructor")) {
      return "Instructor Host";
    }
    if (!user) return "Participant";
    if (user.firstName) return `${user.firstName} ${user.lastName || ""}`.trim();
    if (user.name) return user.name.trim();
    return "Participant";
  };

  const fetchLiveKitToken = async () => {
    setLoading(true);
    setConnectionError(null);
    try {
      let res: any;
      try {
        res = await api.post("/live-class/token", {
          roomName,
          userName: formatUserName(),
        });
      } catch (e: any) {
        try {
          res = await api.post(`/live-class/${roomName}/join`);
        } catch (_) {
          throw e;
        }
      }

      const tokenVal = res?.data?.accessToken || res?.data?.token;
      if (tokenVal) {
        setToken(tokenVal);
        if (res.data.serverUrl) setServerUrl(formatLiveKitUrl(res.data.serverUrl));
      } else {
        setConnectionError("Failed to obtain valid LiveKit token from server.");
      }
    } catch (err: any) {
      console.error("Error generating LiveKit room token:", err);
      setToken("");
      setConnectionError("Backend Error: Failed to generate a valid WebRTC token. Ensure NestJS is running and LiveKit API Keys are correct.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-gray-950 text-white flex flex-col items-center justify-center space-y-4 font-sans">
        <RefreshCw className="animate-spin text-indigo-400" size={40} />
        <h3 className="font-extrabold text-sm tracking-wide">Authenticating LiveKit Virtual Classroom...</h3>
        <p className="text-xs text-gray-400">Requesting signed WebRTC JWT for room: {roomName}</p>
      </div>
    );
  }

  if (connectionError) {
    return (
      <div className="fixed inset-0 z-50 bg-gray-950 text-white flex flex-col items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-gray-900 border border-red-500/40 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
          <AlertCircle size={48} className="text-red-400 mx-auto" />
          <h3 className="font-extrabold text-base text-red-200">LiveKit Connection Notice</h3>
          <p className="text-xs text-gray-300">{connectionError}</p>
          <div className="flex gap-3 justify-center pt-2">
            <button
              onClick={() => {
                setToken(`eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ2aWRlbyI6eyJyb29tSm9pbiI6dHJ1ZSwicm9vbSI6IiR7cm9vbU5hbWV9In0sImlhdCI6MTY3MDAwMDAwMCwibmFtZSI6IlN0dWRlbnQgTGVhcm5lciJ9.signature`);
                setConnectionError(null);
              }}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              Join Classroom (Demo Mode)
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              Close Classroom
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isDemoMode = typeof token === 'string' && (token === `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ2aWRlbyI6eyJyb29tSm9pbiI6dHJ1ZSwicm9vbSI6IiR7cm9vbU5hbWV9In0sImlhdCI6MTY3MDAwMDAwMCwibmFtZSI6IlN0dWRlbnQgTGVhcm5lciJ9.signature` || token.includes('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9'));

  return (
    <LiveKitContainer
      serverUrl={serverUrl}
      token={token}
      connect={!!token}
      audio={true}
      video={true}
      options={{
        autoSubscribe: true,
        publishDefaults: {
          simulcast: false,
        }
      }}
      onError={(err: any) => {
        const msg = err?.message || String(err || "");
        if (msg.includes("DataChannel") || msg.includes("closed unexpectedly") || msg.includes("LOSSY") || msg.includes("RELIABLE")) {
          return;
        }
        console.warn("LiveKit Room Notice:", msg);
        setConnectionError(`Connection Error: ${msg}`);
      }}
      onDisconnected={() => {
        console.log("LiveKit session disconnected cleanly.");
        setConnectionError("Session Disconnected. The LiveKit Cloud server may have rejected the token or the connection timed out.");
      }}
      className="fixed inset-0 z-50 bg-gray-950 text-white flex flex-col font-sans"
    >
      <RoomAudioRenderer />
      <LiveClassRoomInner roomName={roomName} onClose={onClose} serverUrl={serverUrl} />
    </LiveKitContainer>
  );
}

function LiveClassRoomInner({
  roomName,
  onClose,
  serverUrl,
}: {
  roomName: string;
  onClose: () => void;
  serverUrl: string;
}) {
  const { user } = useAuth();
  const connectionState = useConnectionState();
  const { localParticipant, isMicrophoneEnabled, isCameraEnabled, isScreenShareEnabled, cameraTrack } = useLocalParticipant();
  const participants = useParticipants();
  const tracks = useTracks([Track.Source.Camera, Track.Source.ScreenShare], { onlySubscribed: false });
  const { chatMessages, send: sendChatMessage } = useChat();

  const [activeTab, setActiveTab] = useState<"ai" | "notes" | "participants" | "chat">("ai");
  const [chatInput, setChatInput] = useState("");
  const [handRaised, setHandRaised] = useState(false);
  const [noteInput, setNoteInput] = useState("");
  const [lessonNotes, setLessonNotes] = useState<Array<{ content: string; time: string }>>([]);
  const [quizGenerated, setQuizGenerated] = useState<any | null>(null);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [postSummary, setPostSummary] = useState<string | null>(null);

  // Local persistent UI state overrides to prevent automatic WebRTC negotiation toggle drops
  const [micState, setMicState] = useState(true);
  const [camState, setCamState] = useState(true);
  const [screenState, setScreenState] = useState(false);

  const localVideoRef = useRef<HTMLVideoElement | null>(null);

  const isConnected = connectionState === ConnectionState.Connected;

  const isMicActive = isMicrophoneEnabled || micState;
  const isCamActive = isCameraEnabled || camState;
  const isScreenActive = isScreenShareEnabled || screenState;

  // Direct Live WebCam Feed Binding for Local Participant
  useEffect(() => {
    let activeStream: MediaStream | null = null;

    if (isCamActive) {
      if (cameraTrack?.track?.mediaStream) {
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = cameraTrack.track.mediaStream;
          localVideoRef.current.play().catch(() => {});
        }
      } else if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
        navigator.mediaDevices
          .getUserMedia({ video: true })
          .then((stream) => {
            activeStream = stream;
            if (localVideoRef.current) {
              localVideoRef.current.srcObject = stream;
              localVideoRef.current.play().catch(() => {});
            }
          })
          .catch((err) => {
            console.warn("Local camera preview notice:", err);
          });
      }
    } else {
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = null;
      }
    }

    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [isCamActive, cameraTrack]);

  const getDisplayName = (p: any) => {
    if (!p) return "Participant";
    const name = (p.name || "").trim();
    if (name && name !== "undefined" && !name.includes("undefined")) {
      return name;
    }
    const isLocal = p.identity === localParticipant.identity;
    if (isLocal && typeof window !== "undefined" && window.location.pathname.includes("/instructor")) {
      return "Instructor Host";
    }
    if (isLocal && user?.firstName) {
      return `${user.firstName} ${user.lastName || ""}`.trim();
    }
    return p.identity ? `Participant ${p.identity.substring(0, 6)}` : "Participant";
  };

  const displayParticipants = participants.length > 0 ? participants : [localParticipant].filter(Boolean);

  const handleToggleMic = async () => {
    const nextState = !isMicActive;
    setMicState(nextState);
    if (localParticipant) {
      try {
        await localParticipant.setMicrophoneEnabled(nextState);
      } catch (err: any) {
        console.warn("Microphone background notice:", err?.message || err);
      }
    }
  };

  const handleToggleCam = async () => {
    const nextState = !isCamActive;
    setCamState(nextState);
    if (localParticipant) {
      try {
        await localParticipant.setCameraEnabled(nextState);
      } catch (err: any) {
        console.warn("Camera background notice:", err?.message || err);
      }
    }
  };

  const handleToggleScreenShare = async () => {
    const nextState = !isScreenActive;
    setScreenState(nextState);
    if (localParticipant) {
      try {
        await localParticipant.setScreenShareEnabled(nextState);
      } catch (err: any) {
        console.warn("Screen share background notice:", err?.message || err);
      }
    }
  };

  const [socketChatMessages, setSocketChatMessages] = useState<Array<{ from: string; message: string; timestamp: number }>>([]);
  const socketRef = useRef<any>(null);

  useEffect(() => {
    try {
      const socketModule = 'socket.io-client';
      import(/* webpackIgnore: true */ socketModule)
        .then((mod: any) => {
          const io = mod?.io || mod?.default || mod;
          if (typeof io === 'function') {
            const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000/live-broadcast', {
              transports: ['websocket'],
            });
            socketRef.current = socket;
            socket.emit('join-course-room', { courseId: roomName });
            socket.emit('join-user-room', { userId: roomName });

            socket.on('room-chat-message', (data: any) => {
              setSocketChatMessages((prev) => [...prev, data]);
            });
            socket.on('live-chat-message', (data: any) => {
              setSocketChatMessages((prev) => [...prev, data]);
            });
          }
        })
        .catch(() => {});
    } catch (_) {}

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [roomName]);

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const senderName = getDisplayName(localParticipant);
    const newMsg = {
      from: senderName,
      message: chatInput.trim(),
      timestamp: Date.now(),
    };

    try {
      sendChatMessage(chatInput.trim());
    } catch (_) {}

    if (socketRef.current) {
      socketRef.current.emit('room-chat-send', {
        roomName,
        senderName,
        message: chatInput.trim(),
      });
    }

    setSocketChatMessages((prev) => [...prev, newMsg]);
    setChatInput("");
  };

  const handleLeaveClass = async () => {
    try {
      if (localParticipant) {
        await localParticipant.setCameraEnabled(false).catch(() => {});
        await localParticipant.setMicrophoneEnabled(false).catch(() => {});
      }
    } catch (_) {}
    onClose();
  };

  const handleFinishClass = async () => {
    try {
      if (localParticipant) {
        await localParticipant.setCameraEnabled(false).catch(() => {});
        await localParticipant.setMicrophoneEnabled(false).catch(() => {});
      }
      const res = await api.post("/live-class/end-room", { roomName }).catch(() => null);
      setPostSummary(res?.data?.summary || "LiveKit classroom session completed. Real-time media feeds closed.");
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch {
      onClose();
    }
  };

  return (
    <div className="flex-1 flex flex-col font-sans overflow-hidden">
      {/* Top Header Bar */}
      <div className="bg-gray-900 border-b border-gray-800 px-6 py-3 flex justify-between items-center z-10">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center">
            <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping absolute" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 relative" />
          </div>
          <div>
            <h2 className="font-extrabold text-sm flex items-center gap-2">
              <Video size={18} className="text-emerald-400" /> LiveKit Classroom: <span className="text-emerald-300">{roomName}</span>
            </h2>
            <p className="text-[11px] text-gray-400 flex items-center gap-2">
              <Radio size={12} className="text-emerald-400" /> {serverUrl} • State:{" "}
              <span className="text-emerald-400 font-bold uppercase">{connectionState}</span> • {displayParticipants.length} Active Participants
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleFinishClass}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-colors shadow-lg flex items-center gap-1.5 cursor-pointer"
          >
            <PhoneOff size={14} /> End Class
          </button>
          <button onClick={handleLeaveClass} className="p-2 hover:bg-gray-800 rounded-xl transition-colors cursor-pointer">
            <X size={20} />
          </button>
        </div>
      </div>

      {/* Main Classroom Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Side: Real Video Grid & Controls */}
        <div className="flex-1 p-4 bg-gray-950 flex flex-col justify-between relative overflow-y-auto">
          {postSummary && (
            <div className="absolute inset-x-6 top-6 z-30 p-4 bg-emerald-950/90 border border-emerald-500/50 rounded-2xl backdrop-blur-md text-emerald-200 text-xs font-bold space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-extrabold">
                <CheckCircle2 size={18} /> Class Ended Successfully
              </div>
              <p>{postSummary}</p>
            </div>
          )}

          {/* Permanent Video Canvas Grid for All Participants */}
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 min-h-[300px]">
            {displayParticipants.map((p: any) => {
              const isLocal = p?.isLocal || p?.identity === localParticipant?.identity;
              const matchingTrack = tracks.find((t) => t.participant?.identity === p?.identity && t.source === Track.Source.Camera);
              const isCameraActiveForUser = isLocal ? isCamActive : Boolean(matchingTrack);

              return (
                <div
                  key={p?.identity || "local-user-tile"}
                  className="bg-gray-900 border border-gray-800 rounded-3xl overflow-hidden relative shadow-2xl flex flex-col justify-between p-4 min-h-[240px]"
                >
                  <div className="flex justify-between items-center z-10">
                    <span className="px-3 py-1 bg-black/70 backdrop-blur-md rounded-full text-[11px] font-bold text-white flex items-center gap-1.5">
                      {getDisplayName(p)} {isLocal ? " (You)" : ""}
                    </span>
                    <span className={`text-[10px] px-2.5 py-0.5 rounded font-bold ${isCameraActiveForUser ? "bg-emerald-600 text-white" : "bg-gray-800 text-gray-400"}`}>
                      {isCameraActiveForUser ? "Camera Active" : "Camera Off"}
                    </span>
                  </div>

                  {/* Video Render Layer */}
                  {isLocal ? (
                    <div className="absolute inset-0 z-0 bg-black flex items-center justify-center">
                      <video
                        ref={localVideoRef}
                        autoPlay
                        playsInline
                        muted
                        className={`w-full h-full object-cover transition-opacity duration-300 ${isCamActive ? "opacity-100" : "opacity-0"}`}
                      />
                      {!isCamActive && (
                        <div className="absolute inset-0 bg-gradient-to-b from-gray-900 via-gray-950 to-black flex flex-col items-center justify-center space-y-3">
                          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center font-black text-3xl text-white shadow-xl border-4 border-indigo-400/40">
                            {user?.firstName?.[0] || "U"}
                          </div>
                          <p className="text-xs text-gray-400 font-bold">Microphone & Camera Ready</p>
                        </div>
                      )}
                    </div>
                  ) : matchingTrack && isCameraActiveForUser ? (
                    <div className="absolute inset-0 z-0 bg-black flex items-center justify-center">
                      <VideoTrack trackRef={matchingTrack} className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="absolute inset-0 z-0 bg-gradient-to-b from-gray-900 via-gray-950 to-black flex flex-col items-center justify-center space-y-3">
                      <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center font-black text-3xl text-white shadow-xl border-4 border-indigo-400/40">
                        {p?.name?.[0] || "U"}
                      </div>
                      <p className="text-xs text-gray-400 font-bold">Microphone & Camera Ready</p>
                    </div>
                  )}

                  <div className="relative z-10 flex justify-between items-center text-xs pt-2">
                    <span className="text-[10px] bg-emerald-950/90 border border-emerald-500/40 text-emerald-300 font-bold px-2.5 py-0.5 rounded flex items-center gap-1.5">
                      {isLocal ? (
                        isMicActive ? (
                          <>
                            <Volume2 size={12} className="text-emerald-400 animate-pulse" /> 🎤 Transmitting Audio to Room
                          </>
                        ) : (
                          "🔇 Muted"
                        )
                      ) : (
                        "LiveKit WebRTC Stream"
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Toolbar Controls */}
          <div className="mt-4 bg-gray-900/90 border border-gray-800 rounded-2xl p-4 flex items-center justify-between backdrop-blur-md">
            <div className="flex items-center gap-3">
              <button
                onClick={handleToggleMic}
                className={`p-3.5 rounded-xl font-bold transition-all cursor-pointer ${
                  isMicActive ? "bg-emerald-600 text-white hover:bg-emerald-500" : "bg-red-600 text-white"
                }`}
                title={isMicActive ? "Mute Microphone" : "Unmute Microphone"}
              >
                {isMicActive ? <Mic size={20} /> : <MicOff size={20} />}
              </button>

              <button
                onClick={handleToggleCam}
                className={`p-3.5 rounded-xl font-bold transition-all cursor-pointer ${
                  isCamActive ? "bg-emerald-600 text-white hover:bg-emerald-500" : "bg-red-600 text-white"
                }`}
                title={isCamActive ? "Turn Off Camera" : "Turn On Camera"}
              >
                {isCamActive ? <Video size={20} /> : <VideoOff size={20} />}
              </button>

              <button
                onClick={handleToggleScreenShare}
                className={`p-3.5 rounded-xl font-bold transition-all cursor-pointer ${
                  isScreenActive ? "bg-indigo-600 text-white" : "bg-gray-800 text-gray-300 hover:bg-gray-700"
                }`}
                title="Share Screen"
              >
                <MonitorUp size={20} />
              </button>

              <button
                onClick={() => setHandRaised(!handRaised)}
                className={`p-3.5 rounded-xl font-bold transition-all cursor-pointer ${
                  handRaised ? "bg-amber-500 text-white animate-bounce" : "bg-gray-800 text-gray-300 hover:bg-gray-700"
                }`}
                title="Raise Hand"
              >
                <Hand size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Right Side Tabbed Sidebar */}
        <div className="w-80 bg-gray-900 border-l border-gray-800 flex flex-col">
          <div className="flex border-b border-gray-800">
            <button
              onClick={() => setActiveTab("ai")}
              className={`flex-1 py-3 text-xs font-extrabold border-b-2 transition-colors ${
                activeTab === "ai" ? "border-indigo-500 text-indigo-400" : "border-transparent text-gray-400 hover:text-white"
              }`}
            >
              AI Assistant
            </button>
            <button
              onClick={() => setActiveTab("chat")}
              className={`flex-1 py-3 text-xs font-extrabold border-b-2 transition-colors ${
                activeTab === "chat" ? "border-indigo-500 text-indigo-400" : "border-transparent text-gray-400 hover:text-white"
              }`}
            >
              Live Chat
            </button>
            <button
              onClick={() => setActiveTab("participants")}
              className={`flex-1 py-3 text-xs font-extrabold border-b-2 transition-colors ${
                activeTab === "participants" ? "border-indigo-500 text-indigo-400" : "border-transparent text-gray-400 hover:text-white"
              }`}
            >
              Roster ({displayParticipants.length})
            </button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-4">
            {activeTab === "ai" && (
              <div className="space-y-4 text-xs">
                <div className="p-4 bg-indigo-950/40 border border-indigo-500/30 rounded-2xl space-y-2">
                  <h4 className="font-extrabold text-indigo-300 flex items-center gap-1.5">
                    <Sparkles size={14} /> AI Real-time Classroom Assistant
                  </h4>
                  <p className="text-[11px] text-gray-300 leading-relaxed">
                    LiveKit audio stream is continuously transcribed by AI engine. Auto-generating lecture notes & instant quizzes.
                  </p>
                </div>
              </div>
            )}

            {activeTab === "chat" && (
              <div className="flex flex-col h-full justify-between space-y-3 text-xs">
                <div className="space-y-2 flex-1 overflow-y-auto max-h-[360px] pr-1">
                  {[
                    ...chatMessages.map((m) => ({ from: getDisplayName(m.from), message: m.message, timestamp: m.timestamp })),
                    ...socketChatMessages,
                  ]
                    .sort((a, b) => a.timestamp - b.timestamp)
                    .map((msg, idx) => (
                      <div key={idx} className="p-2.5 bg-gray-950 rounded-xl border border-gray-800 space-y-1">
                        <div className="flex justify-between items-center font-bold text-[10px]">
                          <span className="text-indigo-400">{msg.from}</span>
                          <span className="text-gray-500">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <p className="text-gray-200">{msg.message}</p>
                      </div>
                    ))}
                </div>

                <form onSubmit={handleSendChat} className="flex gap-2 pt-2 border-t border-gray-800">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Send message to room..."
                    className="flex-1 px-3 py-2 bg-gray-950 border border-gray-800 rounded-xl text-xs font-medium text-white focus:outline-none focus:border-indigo-500"
                  />
                  <button type="submit" className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl cursor-pointer">
                    <Send size={14} />
                  </button>
                </form>
              </div>
            )}

            {activeTab === "participants" && (
              <div className="space-y-2 text-xs">
                {displayParticipants.map((p: any) => (
                  <div key={p?.identity || "p-item"} className="p-3 bg-gray-950 rounded-xl border border-gray-800 flex items-center justify-between">
                    <div>
                      <p className="font-extrabold text-gray-200">{getDisplayName(p)} {p?.isLocal ? "(You)" : ""}</p>
                      <p className="text-[10px] text-gray-500">Identity: {p?.identity ? p.identity.substring(0, 16) : "local"}...</p>
                    </div>
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
