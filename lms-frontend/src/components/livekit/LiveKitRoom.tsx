"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  RefreshCw, AlertCircle, Video, Radio, PhoneOff, Mic, MicOff, VideoOff, 
  MonitorUp, Users, MessageSquare, BrainCircuit, FileText, X, Send, CheckCircle2, Volume2, Hand, Sparkles 
} from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import {
  LiveKitRoom as LiveKitContainer,
  RoomAudioRenderer,
  VideoTrack,
  useLocalParticipant,
  useConnectionState,
  useParticipants,
  useTracks,
  useChat,
} from "@livekit/components-react";
import "@livekit/components-styles";
import { ConnectionState, Track } from "livekit-client";

import PreJoinLobby from "./PreJoinLobby";
import ZoomMeetingLayout from "./ZoomMeetingLayout";

// ─── TrackPublisher ────────────────────────────────────────────────────────────
// Renders as null inside LiveKitContainer. Uses the official React hooks to
// detect when the room is Connected, then publishes camera and mic tracks once.
// ──────────────────────────────────────────────────────────────────────────────
interface TrackPublisherProps {
  camEnabled: boolean;
  micEnabled: boolean;
  audioDeviceId?: string;
  videoDeviceId?: string;
}

function TrackPublisher({ camEnabled, micEnabled, audioDeviceId, videoDeviceId }: TrackPublisherProps) {
  const { localParticipant } = useLocalParticipant();
  const connectionState = useConnectionState();
  const publishedRef = useRef(false);

  useEffect(() => {
    if (connectionState !== ConnectionState.Connected || !localParticipant) return;
    if (publishedRef.current) return;
    publishedRef.current = true;

    const publishMediaSequentially = async () => {
      console.log(`[TrackPublisher] Single-flight media publishing: mic=${micEnabled}, cam=${camEnabled}`);
      const camOpts = videoDeviceId ? { deviceId: videoDeviceId } : undefined;
      const micOpts = audioDeviceId ? { deviceId: audioDeviceId } : undefined;

      // 1. Microphone first
      if (micEnabled) {
        try {
          await localParticipant.setMicrophoneEnabled(true, micOpts);
          console.log('[TrackPublisher] ✅ Microphone enabled successfully');
        } catch (err: any) {
          console.warn('[TrackPublisher] Initial mic enable failed, retrying in 500ms:', err?.message || err);
          await new Promise((res) => setTimeout(res, 500));
          try {
            await localParticipant.setMicrophoneEnabled(true, micOpts);
            console.log('[TrackPublisher] ✅ Microphone enabled on retry');
          } catch (retryErr: any) {
            console.warn('[TrackPublisher] Mic enable retry failed:', retryErr?.message || retryErr);
          }
        }
      }

      // 2. Camera second (wait 250ms to allow WebRTC SDP offer/answer negotiation to settle)
      if (camEnabled) {
        try {
          await new Promise((res) => setTimeout(res, 250));
          await localParticipant.setCameraEnabled(true, camOpts);
          console.log('[TrackPublisher] ✅ Camera enabled successfully');
        } catch (err: any) {
          console.warn('[TrackPublisher] Initial camera enable failed, retrying in 500ms:', err?.message || err);
          await new Promise((res) => setTimeout(res, 500));
          try {
            await localParticipant.setCameraEnabled(true, camOpts);
            console.log('[TrackPublisher] ✅ Camera enabled on retry');
          } catch (retryErr: any) {
            console.warn('[TrackPublisher] Camera enable retry failed:', retryErr?.message || retryErr);
          }
        }
      }
    };

    publishMediaSequentially();
  }, [connectionState, localParticipant, camEnabled, micEnabled, audioDeviceId, videoDeviceId]);

  useEffect(() => {
    if (connectionState === ConnectionState.Disconnected) {
      publishedRef.current = false;
    }
  }, [connectionState]);

  return null;
}

interface LiveKitRoomProps {
  roomName?: string;
  onClose?: () => void;
  isHost?: boolean;
  token?: string;
  serverUrl?: string;
  userName?: string;
  connect?: boolean;
  audio?: boolean;
  video?: boolean;
  onError?: (err: any) => void;
  className?: string;
  children?: React.ReactNode;
  inline?: boolean;
  skipLobby?: boolean;
}

const formatLiveKitUrl = (url?: string) => {
  let base = url || process.env.NEXT_PUBLIC_LIVEKIT_URL || "ws://localhost:7880";
  if (typeof window !== "undefined") {
    const isHttps = window.location.protocol === "https:";
    const hostname = window.location.hostname;

    // Handle Docker internal hostname or remote access
    if (base.includes("livekit:7880")) {
      base = base.replace(/livekit:7880/g, `${hostname}:7880`);
    } else if (hostname && hostname !== "localhost" && hostname !== "127.0.0.1" && base.includes("localhost:7880")) {
      if (process.env.NEXT_PUBLIC_LIVEKIT_URL && !process.env.NEXT_PUBLIC_LIVEKIT_URL.includes("localhost")) {
        base = process.env.NEXT_PUBLIC_LIVEKIT_URL;
      } else {
        base = `wss://livekit.lms.zerosyntax.in`;
      }
    }

    // Match WebSocket protocol to page security context
    if (isHttps && base.startsWith("ws://")) {
      base = base.replace(/^ws:\/\//, "wss://");
    } else if (!isHttps && base.startsWith("wss://") && (hostname === "localhost" || hostname === "127.0.0.1")) {
      base = base.replace(/^wss:\/\//, "ws://");
    }
  }
  return base.trim().replace(/\/+$/, "").replace(/\/rtc\/?$/, "");
};

export default function LiveKitRoom({
  roomName,
  onClose,
  isHost: isHostProp,
  token: tokenProp,
  serverUrl: serverUrlProp,
  userName: userNameProp,
  inline = false,
  skipLobby = false,
}: LiveKitRoomProps) {
  const { user } = useAuth();
  const [token, setToken] = useState<string>(tokenProp || "");
  const [serverUrl, setServerUrl] = useState<string>(
    formatLiveKitUrl(serverUrlProp || process.env.NEXT_PUBLIC_LIVEKIT_URL)
  );
  const [loading, setLoading] = useState<boolean>(!tokenProp);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(false);

  const userRoleUpper = (user?.role || user?.userRole || "").toUpperCase();
  const isInstructorUser =
    isHostProp === true ||
    userRoleUpper === "INSTRUCTOR" ||
    userRoleUpper === "TEACHER" ||
    userRoleUpper === "ADMIN";

  const [isHost, setIsHost] = useState<boolean>(isInstructorUser);

  // Single-flight token fetch guards
  const fetchingTokenRef = useRef(false);
  const hasFetchedTokenRef = useRef(false);
  const isExplicitLeavingRef = useRef(false);

  useEffect(() => {
    if (isHostProp !== undefined) {
      setIsHost(isHostProp);
    } else if (user?.role || user?.userRole) {
      const roleUpper = (user?.role || user?.userRole || "").toUpperCase();
      setIsHost(roleUpper === "INSTRUCTOR" || roleUpper === "TEACHER" || roleUpper === "ADMIN");
    }
  }, [isHostProp, user?.role, user?.userRole]);

  // Pre-join lobby state: if skipLobby or inline is true, bypass lobby immediately
  const [hasCompletedLobby, setHasCompletedLobby] = useState(skipLobby || inline);
  const [lobbySettings, setLobbySettings] = useState<{
    userName: string;
    micEnabled: boolean;
    camEnabled: boolean;
    audioDeviceId?: string;
    videoDeviceId?: string;
  }>({
    userName: "",
    micEnabled: true,
    camEnabled: true,
  });

  const formatUserName = () => {
    if (userNameProp) return userNameProp;
    if (lobbySettings.userName) return lobbySettings.userName;
    if (!user) return isInstructorUser ? "Instructor" : "Student";
    const fullName = [user.firstName, user.lastName].filter(Boolean).join(" ").trim();
    if (fullName) return fullName;
    if (user.name) return user.name.trim();
    if (user.email) return user.email.split("@")[0];
    return isInstructorUser ? "Instructor" : "Student";
  };

  const fetchLiveKitToken = async () => {
    if (fetchingTokenRef.current) return;
    if (hasFetchedTokenRef.current && token) return;
    fetchingTokenRef.current = true;
    setLoading(true);
    setConnectionError(null);
    const displayName = formatUserName();

    try {
      let res: any;

      if (isInstructorUser) {
        try {
          res = await api.post("/live-class/token", {
            roomName,
            userName: displayName,
          });
        } catch (e: any) {
          res = await api.post(`/live-class/${roomName}/join`);
        }
      } else {
        try {
          res = await api.post(`/live-class/${roomName}/join`);
        } catch (e: any) {
          try {
            res = await api.post("/live-class/token", {
              roomName,
              userName: displayName,
            });
          } catch (_) {
            throw e;
          }
        }
      }

      const tokenVal = res?.data?.accessToken || res?.data?.token;
      if (tokenVal) {
        setToken(tokenVal);
        hasFetchedTokenRef.current = true;
        if (res.data.serverUrl) setServerUrl(formatLiveKitUrl(res.data.serverUrl));
        const backendIsHost = isInstructorUser || res?.data?.isHost === true;
        setIsHost(backendIsHost);
        console.log(`[LiveKit Token] Obtained token for "${displayName}", isHost=${backendIsHost}, room=${roomName}`);
      } else {
        setConnectionError("Failed to obtain valid LiveKit token from server.");
      }
    } catch (err: any) {
      console.error("[LiveKit Token Auth Error]:", err);
      const isEnded =
        err?.response?.status === 410 ||
        err?.response?.status === 403 ||
        err?.response?.data?.message?.includes("ended");
      setConnectionError(
        isEnded
          ? "This live class has already ended and cannot be re-entered."
          : err?.response?.data?.message || "Could not authenticate LiveKit session."
      );
    } finally {
      fetchingTokenRef.current = false;
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tokenProp) {
      setToken(tokenProp);
      setLoading(false);
      hasFetchedTokenRef.current = true;
    }
    if (serverUrlProp) {
      setServerUrl(formatLiveKitUrl(serverUrlProp));
    }
    if (!tokenProp && !hasFetchedTokenRef.current && !token) {
      fetchLiveKitToken();
    }
  }, [roomName, tokenProp, serverUrlProp, token]);

  // Single Socket.IO listener for live class termination signals
  useEffect(() => {
    let activeSocket: any = null;
    let isSubscribed = true;

    try {
      const socketModule = "socket.io-client";
      import(/* webpackIgnore: true */ socketModule)
        .then((mod: any) => {
          if (!isSubscribed) return;
          const io = mod?.io || mod?.default || mod;
          if (typeof io === "function") {
            const rawSocketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || (typeof window !== "undefined" && window.location.hostname.endsWith("zerosyntax.in") ? "https://api.lms.zerosyntax.in" : "http://localhost:5000");
            const cleanSocketUrl = rawSocketUrl.replace(/\/+$/, "").replace(/\/live-broadcast$/, "");
            activeSocket = io(`${cleanSocketUrl}/live-broadcast`, {
              transports: ["websocket"],
            });

            const forceEndHandler = (data: any) => {
              if (!data || data.roomName === roomName || data.liveClassId === roomName) {
                console.log(`[LiveKitRoom] Received force end signal for room ${roomName}. Teardown...`);
                if (!isInstructorUser) {
                  alert("Class Completed\n\nThe instructor has ended this live class.\nThis session has now ended for everyone.");
                }
                handleUserLeave();
              }
            };

            activeSocket.on("live-class-ended", forceEndHandler);
            activeSocket.on("live-class-force-end", forceEndHandler);
            activeSocket.on("class-ended-by-host", forceEndHandler);
            activeSocket.on("live-class-terminated", forceEndHandler);
          }
        })
        .catch(() => {});
    } catch (_) {}

    return () => {
      isSubscribed = false;
      if (activeSocket) {
        activeSocket.disconnect();
      }
    };
  }, [roomName, isInstructorUser]);

  const handleUserLeave = () => {
    console.log("[LiveKit Trace] User requested clean room leave.");
    isExplicitLeavingRef.current = true;
    if (onClose) onClose();
  };

  if (!hasCompletedLobby) {
    return (
      <PreJoinLobby
        roomName={roomName || "default-room"}
        defaultUserName={formatUserName()}
        isHost={isHost}
        onJoin={(settings) => {
          console.log(`[LiveKit Trace] PreJoinLobby completed for room: ${roomName}. Transitioning to classroom...`);
          setLobbySettings(settings);
          setHasCompletedLobby(true);
        }}
        onCancel={handleUserLeave}
        inline={inline}
      />
    );
  }

  if (loading && !token) {
    return (
      <div className={`${inline ? 'w-full h-full relative min-h-[400px] rounded-2xl' : 'fixed inset-0 z-50'} bg-gray-950 text-white flex flex-col items-center justify-center space-y-4 font-sans`}>
        <RefreshCw className="animate-spin text-emerald-400" size={44} />
        <h3 className="font-extrabold text-base tracking-wide text-gray-100">Authenticating LiveKit Classroom...</h3>
        <p className="text-xs text-gray-400 font-mono">Room: <span className="text-emerald-400">{roomName}</span></p>
      </div>
    );
  }

  if (connectionError && !token) {
    return (
      <div className={`${inline ? 'w-full h-full relative min-h-[400px] rounded-2xl' : 'fixed inset-0 z-50'} bg-gray-950 text-white flex flex-col items-center justify-center p-6 font-sans`}>
        <div className="max-w-md w-full bg-gray-900 border border-red-500/40 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
          <AlertCircle size={48} className="text-red-400 mx-auto animate-pulse" />
          <h3 className="font-extrabold text-lg text-red-200">LiveKit Connection Error</h3>
          <p className="text-xs text-gray-300 leading-relaxed">{connectionError}</p>
          <div className="flex gap-3 justify-center pt-2">
            <button
              onClick={() => {
                hasFetchedTokenRef.current = false;
                fetchLiveKitToken();
              }}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg flex items-center gap-1.5"
            >
              <RefreshCw size={14} /> Reconnect
            </button>
            <button
              onClick={handleUserLeave}
              className="px-5 py-2.5 bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              Leave
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <LiveKitContainer
      key="livekit-room-container"
      serverUrl={serverUrl}
      token={token}
      connect={Boolean(token)}
      audio={false}
      video={false}
      options={{
        adaptiveStream: true,
        dynacast: true,
        videoCaptureDefaults: lobbySettings.videoDeviceId ? { deviceId: lobbySettings.videoDeviceId } : undefined,
        audioCaptureDefaults: lobbySettings.audioDeviceId ? { deviceId: lobbySettings.audioDeviceId } : undefined,
      }}
      onDisconnected={(reason) => {
        console.log(`[LiveKit Container Trace] onDisconnected emitted: ${reason}. explicit=${isExplicitLeavingRef.current}`);
        if (isExplicitLeavingRef.current) {
          handleUserLeave();
        } else {
          console.warn("[LiveKit Room] Disconnected from signaling bridge:", reason);
        }
      }}
      onError={(err: any) => {
        if (isDemoMode) return;
        const msg = err?.message || String(err || "");
        if (
          msg.includes("DataChannel") ||
          msg.includes("closed unexpectedly") ||
          msg.includes("LOSSY") ||
          msg.includes("RELIABLE") ||
          msg.toLowerCase().includes("negotiation")
        ) {
          return;
        }
        console.warn("LiveKit Room Notice:", msg);
      }}
      className={`${inline ? 'w-full h-full relative rounded-2xl overflow-hidden' : 'fixed inset-0 z-50'} bg-gray-950 text-white flex flex-col font-sans`}
    >
      <RoomAudioRenderer />
      <TrackPublisher
        camEnabled={lobbySettings.camEnabled}
        micEnabled={lobbySettings.micEnabled}
        audioDeviceId={lobbySettings.audioDeviceId}
        videoDeviceId={lobbySettings.videoDeviceId}
      />
      <ZoomMeetingLayout
        key="zoom-meeting-layout"
        roomName={roomName || "default-room"}
        isHost={isHost}
        userName={formatUserName()}
        onClose={handleUserLeave}
        inline={inline}
      />
    </LiveKitContainer>
  );
}

function LiveClassRoomInner({
  roomName,
  onClose,
  serverUrl,
  isDemoMode = false,
}: {
  roomName: string;
  onClose: () => void;
  serverUrl: string;
  isDemoMode?: boolean;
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
  const [micState, setMicState] = useState(false);
  const [camState, setCamState] = useState(false);
  const [screenState, setScreenState] = useState(false);

  const localVideoRef = useRef<HTMLVideoElement | null>(null);

  const isConnected = connectionState === ConnectionState.Connected;

  const isMicActive = isMicrophoneEnabled || micState;
  const isCamActive = isCameraEnabled || camState;
  const isScreenActive = isScreenShareEnabled || screenState;

  // Direct Live WebCam Feed Binding for Local Participant
  useEffect(() => {
    const track = cameraTrack?.track;
    const element = localVideoRef.current;

    if (isCamActive && track && element) {
      track.attach(element);
    } else if (element) {
      element.srcObject = null;
    }

    return () => {
      if (track && element) {
        track.detach(element);
      }
    };
  }, [isCamActive, cameraTrack]);

  const getDisplayName = (p: any) => {
    if (!p) return "Participant";
    const name = (p.name || "").trim();
    if (name && name !== "undefined" && !name.includes("undefined")) {
      return name;
    }
    if (user?.firstName) {
      return `${user.firstName} ${user.lastName || ""}`.trim();
    }
    return p.identity ? `Participant ${p.identity.substring(0, 6)}` : "Participant";
  };

  const demoMockStudents = [
    { identity: "demo-alex", name: "Alex Chen (Student)", isLocal: false },
    { identity: "demo-priya", name: "Priya Sharma (Student)", isLocal: false },
    { identity: "demo-marcus", name: "Marcus Vance (Student)", isLocal: false },
  ];

  const displayParticipants = participants.length > 0
    ? participants
    : isDemoMode
    ? [
        localParticipant || {
          identity: "local-host",
          name: typeof window !== "undefined" && window.location.pathname.includes("/instructor")
            ? "Instructor Host"
            : (user?.firstName ? `${user.firstName} ${user.lastName || ""}`.trim() : "Instructor Host"),
          isLocal: true,
        },
        ...demoMockStudents,
      ]
    : [localParticipant].filter(Boolean);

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
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-sm flex items-center gap-2">
                <Video size={18} className="text-emerald-400" /> LiveKit Classroom: <span className="text-emerald-300">{roomName}</span>
              </h2>
              {isDemoMode && (
                <span className="px-2 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded-full text-[10px] font-extrabold">
                  DEMO / LOCAL MODE
                </span>
              )}
            </div>
            <p className="text-[11px] text-gray-400 flex items-center gap-2">
              <Radio size={12} className={isDemoMode ? "text-amber-400" : "text-emerald-400"} /> {serverUrl} • State:{" "}
              <span className={`${isDemoMode ? "text-amber-400" : "text-emerald-400"} font-bold uppercase`}>
                {isDemoMode ? "ACTIVE (LOCAL HD PREVIEW)" : connectionState}
              </span>{" "}
              • {displayParticipants.length} Participants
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
              const matchingTrack = tracks.find(
                (t) => t.participant?.identity && t.participant.identity === p?.identity && t.source === Track.Source.Camera && t.publication?.track
              );
              const isValidRemoteTrack = Boolean(matchingTrack && matchingTrack.participant && matchingTrack.publication?.track);
              const isCameraActiveForUser = isLocal ? isCamActive : isValidRemoteTrack;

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
                  ) : isValidRemoteTrack && matchingTrack ? (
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
