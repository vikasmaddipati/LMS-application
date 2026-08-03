"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Video, Mic, MicOff, VideoOff, MonitorUp, MessageSquare, Hand,
  X, Sparkles, Send, CheckCircle2, ShieldCheck, Users, Radio,
  RefreshCw, FileText, PhoneOff, AlertCircle, Volume2, Wifi, Activity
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
import { Room, RoomEvent, Track, ConnectionState, DisconnectReason, createLocalTracks } from "livekit-client";

import PreJoinLobby from "./PreJoinLobby";
import ZoomMeetingLayout from "./ZoomMeetingLayout";

// ─── TrackPublisher ────────────────────────────────────────────────────────────
// Renders as null inside LiveKitContainer. Uses the official React hooks to
// detect when the room is Connected, then publishes camera and mic tracks.
// This is the CORRECT place to enable tracks — inside the LiveKit React context.
// ────────────────────────────────────────────────────────────────────────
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
          console.warn('[TrackPublisher] Mic enable warning:', err?.message || err);
        }
      }

      // 2. Camera second (wait 200ms to allow WebRTC SDP offer/answer negotiation to settle)
      if (camEnabled) {
        try {
          await new Promise((res) => setTimeout(res, 200));
          await localParticipant.setCameraEnabled(true, camOpts);
          console.log('[TrackPublisher] ✅ Camera enabled successfully');
        } catch (err: any) {
          console.warn('[TrackPublisher] Camera enable warning:', err?.message || err);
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
  roomName: string;
  onClose: () => void;
  isHost?: boolean;
  token?: string;
  serverUrl?: string;
  userName?: string;
}

const formatLiveKitUrl = (url?: string) => {
  const base = url || process.env.NEXT_PUBLIC_LIVEKIT_URL || "wss://webrtc.hacksinfo.org:15001";
  return base.trim().replace(/\/+$/, "").replace(/\/rtc\/?$/, "");
};

export default function LiveKitRoom({
  roomName,
  onClose,
  isHost: isHostProp,
  token: tokenProp,
  serverUrl: serverUrlProp,
  userName: userNameProp,
}: LiveKitRoomProps) {
  const { user } = useAuth();
  const [token, setToken] = useState<string>(tokenProp || "");
  const [serverUrl, setServerUrl] = useState<string>(
    formatLiveKitUrl(serverUrlProp || process.env.NEXT_PUBLIC_LIVEKIT_URL)
  );
  const [loading, setLoading] = useState<boolean>(!tokenProp);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const userRoleUpper = (user?.role || "").toUpperCase();
  const isInstructorUser =
    isHostProp === true ||
    userRoleUpper === "INSTRUCTOR" ||
    userRoleUpper === "TEACHER" ||
    userRoleUpper === "ADMIN";

  const [isHost, setIsHost] = useState<boolean>(isInstructorUser);

  useEffect(() => {
    if (isHostProp !== undefined) {
      setIsHost(isHostProp);
    } else if (user?.role) {
      const roleUpper = user.role.toUpperCase();
      setIsHost(roleUpper === "INSTRUCTOR" || roleUpper === "TEACHER" || roleUpper === "ADMIN");
    }
  }, [isHostProp, user?.role]);

  // Pre-join lobby state
  const [hasCompletedLobby, setHasCompletedLobby] = useState(false);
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

  useEffect(() => {
    if (tokenProp) {
      setToken(tokenProp);
      setLoading(false);
    }
    if (serverUrlProp) {
      setServerUrl(formatLiveKitUrl(serverUrlProp));
    }
    if (!tokenProp) {
      fetchLiveKitToken();
    }
  }, [roomName, tokenProp, serverUrlProp]);

  // Build the real display name from user profile — never show generic fallback labels
  const formatUserName = () => {
    // Priority: lobby override > user profile firstName+lastName > email prefix > role-based label
    if (lobbySettings.userName) return lobbySettings.userName;
    if (!user) return isInstructorUser ? "Instructor" : "Student";
    const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();
    if (fullName) return fullName;
    if (user.name) return user.name.trim();
    if (user.email) return user.email.split('@')[0];
    return isInstructorUser ? "Instructor" : "Student";
  };

  const fetchLiveKitToken = async () => {
    setLoading(true);
    setConnectionError(null);
    const displayName = formatUserName();
    try {
      let res: any;

      if (isInstructorUser) {
        // Instructors/Admins use the /token endpoint — does NOT record attendance
        // This ensures instructor identity prefix is 'inst-' and isHost=true is returned
        try {
          res = await api.post('/live-class/token', {
            roomName,
            userName: displayName,
          });
        } catch (e: any) {
          // Fallback: try join endpoint in case token endpoint fails
          res = await api.post(`/live-class/${roomName}/join`);
        }
      } else {
        // Students use the /join endpoint — records attendance
        try {
          res = await api.post(`/live-class/${roomName}/join`);
        } catch (e: any) {
          try {
            res = await api.post('/live-class/token', {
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
        if (res.data.serverUrl) setServerUrl(formatLiveKitUrl(res.data.serverUrl));
        // Always trust the backend isHost flag — it's based on the role in the JWT
        const backendIsHost = res.data.isHost ?? isInstructorUser;
        setIsHost(backendIsHost);
        console.log(`[LiveKit Token] Obtained token for "${displayName}", isHost=${backendIsHost}, room=${roomName}`);
      } else {
        setConnectionError("Failed to obtain valid LiveKit token from server.");
      }
    } catch (err: any) {
      console.error("[LiveKit Token Auth Error]:", err);
      setConnectionError(err?.response?.data?.message || "Could not authenticate LiveKit session.");
    } finally {
      setLoading(false);
    }
  };

  const isExplicitLeavingRef = useRef(false);

  const handleUserLeave = () => {
    console.log("[LiveKit Trace] User requested clean room leave.");
    isExplicitLeavingRef.current = true;
    onClose();
  };

  if (!hasCompletedLobby) {
    return (
      <PreJoinLobby
        roomName={roomName}
        defaultUserName={formatUserName()}
        isHost={isHost}
        onJoin={(settings) => {
          console.log(`[LiveKit Trace] PreJoinLobby completed for room: ${roomName}. Transitioning to active classroom...`);
          setLobbySettings(settings);
          setHasCompletedLobby(true);
        }}
        onCancel={handleUserLeave}
      />
    );
  }

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-gray-950 text-white flex flex-col items-center justify-center space-y-4 font-sans">
        <RefreshCw className="animate-spin text-emerald-400" size={44} />
        <h3 className="font-extrabold text-base tracking-wide text-gray-100">Authenticating LiveKit Classroom...</h3>
        <p className="text-xs text-gray-400 font-mono">Room: <span className="text-emerald-400">{roomName}</span></p>
      </div>
    );
  }

  if (connectionError && !token) {
    return (
      <div className="fixed inset-0 z-50 bg-gray-950 text-white flex flex-col items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-gray-900 border border-red-500/40 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
          <AlertCircle size={48} className="text-red-400 mx-auto animate-pulse" />
          <h3 className="font-extrabold text-lg text-red-200">LiveKit Connection Error</h3>
          <p className="text-xs text-gray-300 leading-relaxed">{connectionError}</p>
          <div className="flex gap-3 justify-center pt-2">
            <button
              onClick={fetchLiveKitToken}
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
      serverUrl={serverUrl}
      token={token}
      connect={true}
      audio={false}
      video={false}
      options={{
        adaptiveStream: true,
        dynacast: true,
      }}
      onDisconnected={(reason) => {
        console.log(`[LiveKit Container Trace] onDisconnected emitted: ${reason}. explicit=${isExplicitLeavingRef.current}`);
        if (isExplicitLeavingRef.current) {
          handleUserLeave();
        }
      }}
      className="fixed inset-0 z-50 bg-gray-950 text-white flex flex-col font-sans"
    >
      <RoomAudioRenderer />
      <TrackPublisher
        camEnabled={lobbySettings.camEnabled}
        micEnabled={lobbySettings.micEnabled}
        audioDeviceId={lobbySettings.audioDeviceId}
        videoDeviceId={lobbySettings.videoDeviceId}
      />
      <ZoomMeetingLayout
        roomName={roomName}
        isHost={isHost}
        userName={formatUserName()}
        onClose={handleUserLeave}
      />
    </LiveKitContainer>
  );
}

function LiveClassRoomInner({
  room,
  roomName,
  onClose,
  serverUrl,
  isHost,
}: {
  room: Room;
  roomName: string;
  onClose: () => void;
  serverUrl: string;
  isHost: boolean;
}) {
  const { user } = useAuth();
  const connectionState = useConnectionState();
  const { localParticipant, isMicrophoneEnabled, isCameraEnabled, isScreenShareEnabled } = useLocalParticipant();
  const participants = useParticipants();
  const tracks = useTracks([Track.Source.Camera, Track.Source.ScreenShare, Track.Source.Microphone], { onlySubscribed: false });
  const { chatMessages, send: sendChatMessage } = useChat();

  const [activeTab, setActiveTab] = useState<"chat" | "participants" | "notes" | "ai" | null>("chat");
  const [chatInput, setChatInput] = useState("");
  const [handRaised, setHandRaised] = useState(false);
  const [mediaPermissionDenied, setMediaPermissionDenied] = useState(false);
  const [postSummary, setPostSummary] = useState<string | null>(null);

  const hasAutoPublishedRef = useRef(false);

  const isConnected = connectionState === ConnectionState.Connected;
  const isReconnecting = connectionState === ConnectionState.Reconnecting;
  const isConnecting = connectionState === ConnectionState.Connecting;

  // STEP 5: Complete Room Event Tracing
  useEffect(() => {
    if (!room) return;

    // Track last event before offline state
    let lastEventName = "None";

    const logRoomEvent = (eventName: string, details?: any) => {
      const ts = new Date().toISOString();
      lastEventName = `${eventName} at ${ts}`;
      console.log(`[LiveKit RoomEvent Log] ${ts} -> Event: ${eventName}`, details ? details : "");
    };

    const handleConnected = () => logRoomEvent("Connected", `Local Participant SID: ${room.localParticipant?.sid}`);
    const handleDisconnected = (reason?: DisconnectReason) => {
      const reasonStr = reason !== undefined ? DisconnectReason[reason] || String(reason) : "UNKNOWN";
      console.warn(`[LiveKit RoomEvent Log & FINAL EVENT BEFORE OFFLINE] Event: Disconnected at ${new Date().toISOString()}. Reason: ${reasonStr} (Code ${reason}). LAST EVENT BEFORE DISCONNECT WAS: ${lastEventName}`);
    };

    const handleParticipantConnected = (participant: any) => logRoomEvent("ParticipantConnected", `Identity: ${participant.identity}`);
    const handleParticipantDisconnected = (participant: any) => logRoomEvent("ParticipantDisconnected", `Identity: ${participant.identity}`);
    const handleTrackPublished = (pub: any) => logRoomEvent("TrackPublished", `Track SID: ${pub.trackSid}, Source: ${pub.source}`);
    const handleTrackSubscribed = (track: any, pub: any, participant: any) => logRoomEvent("TrackSubscribed", `Track SID: ${track.sid}, Participant: ${participant.identity}`);
    const handleTrackMuted = (pub: any) => logRoomEvent("TrackMuted", `Track SID: ${pub.trackSid}`);
    const handleTrackUnmuted = (pub: any) => logRoomEvent("TrackUnmuted", `Track SID: ${pub.trackSid}`);
    const handleSignalConnected = () => logRoomEvent("SignalConnected", `Server: ${serverUrl}`);
    const handleSignalReconnecting = () => logRoomEvent("SignalReconnecting");
    const handleSignalReconnected = () => logRoomEvent("SignalReconnected");
    const handleMediaDevicesError = (e: any) => {
      console.error(`[LiveKit MediaDevicesError Failure] MediaDevicesError event emitted:`, e);
      logRoomEvent("MediaDevicesError", e?.message || e);
    };

    room.on(RoomEvent.Connected, handleConnected);
    room.on(RoomEvent.Disconnected, handleDisconnected);
    room.on(RoomEvent.ParticipantConnected, handleParticipantConnected);
    room.on(RoomEvent.ParticipantDisconnected, handleParticipantDisconnected);
    room.on(RoomEvent.LocalTrackPublished, handleTrackPublished);
    room.on(RoomEvent.TrackSubscribed, handleTrackSubscribed);
    room.on(RoomEvent.TrackMuted, handleTrackMuted);
    room.on(RoomEvent.TrackUnmuted, handleTrackUnmuted);
    room.on(RoomEvent.SignalConnected, handleSignalConnected);
    room.on(RoomEvent.Reconnecting, handleSignalReconnecting);
    room.on(RoomEvent.Reconnected, handleSignalReconnected);
    room.on(RoomEvent.MediaDevicesError, handleMediaDevicesError);

    return () => {
      room.off(RoomEvent.Connected, handleConnected);
      room.off(RoomEvent.Disconnected, handleDisconnected);
      room.off(RoomEvent.ParticipantConnected, handleParticipantConnected);
      room.off(RoomEvent.ParticipantDisconnected, handleParticipantDisconnected);
      room.off(RoomEvent.LocalTrackPublished, handleTrackPublished);
      room.off(RoomEvent.TrackSubscribed, handleTrackSubscribed);
      room.off(RoomEvent.TrackMuted, handleTrackMuted);
      room.off(RoomEvent.TrackUnmuted, handleTrackUnmuted);
      room.off(RoomEvent.SignalConnected, handleSignalConnected);
      room.off(RoomEvent.Reconnecting, handleSignalReconnecting);
      room.off(RoomEvent.Reconnected, handleSignalReconnected);
      room.off(RoomEvent.MediaDevicesError, handleMediaDevicesError);
    };
  }, [room, serverUrl]);

  // STEP 4, STEP 8, STEP 9: Media Initialization & Track Publication
  useEffect(() => {
    if (isConnected && room.state === ConnectionState.Connected && !hasAutoPublishedRef.current) {
      hasAutoPublishedRef.current = true;
      const initMedia = async () => {
        console.log("[LiveKit Media Audit] Room connected! Performing 6-stage media API verification...");

        // Stage 1: Check navigator.mediaDevices
        const hasMediaDevices = typeof navigator !== "undefined" && Boolean(navigator.mediaDevices);
        console.log(`[LiveKit Media Audit] 1. navigator.mediaDevices exists: ${hasMediaDevices}`);
        if (!hasMediaDevices) {
          console.error("[LiveKit Media Audit Failure] API FAILING: navigator.mediaDevices is undefined! Ensure HTTPS connection or localhost context.");
        }

        // Stage 2: Check Permissions API
        try {
          if (typeof navigator !== "undefined" && navigator.permissions?.query) {
            const camPerm = await navigator.permissions.query({ name: "camera" as any }).catch(() => null);
            const micPerm = await navigator.permissions.query({ name: "microphone" as any }).catch(() => null);
            console.log(`[LiveKit Media Audit] 2. Permissions API -> Camera Permission State: ${camPerm?.state || "unknown"}, Mic Permission State: ${micPerm?.state || "unknown"}`);
          }
        } catch (e: any) {
          console.warn("[LiveKit Media Audit Notice] Permissions API query notice:", e?.message || e);
        }

        // Stage 3: Enumerate Devices
        try {
          if (hasMediaDevices && navigator.mediaDevices.enumerateDevices) {
            const devices = await navigator.mediaDevices.enumerateDevices();
            const videoInputs = devices.filter((d) => d.kind === "videoinput");
            const audioInputs = devices.filter((d) => d.kind === "audioinput");
            console.log(`[LiveKit Media Audit] 3. enumerateDevices() -> Total Devices: ${devices.length}, VideoInputs (Cameras): ${videoInputs.length}, AudioInputs (Mics): ${audioInputs.length}`);
            
            // Stage 5 & 6: Camera & Mic Availability
            if (videoInputs.length === 0) {
              console.warn("[LiveKit Media Audit Warning] Stage 5: No camera devices detected (videoinput = 0).");
            }
            if (audioInputs.length === 0) {
              console.warn("[LiveKit Media Audit Warning] Stage 6: No microphone devices detected (audioinput = 0).");
            }
          }
        } catch (e: any) {
          console.error("[LiveKit Media Audit Failure] API FAILING: navigator.mediaDevices.enumerateDevices() failed with error:", e?.message || e);
        }

        // Stage 4: Call getUserMedia()
        try {
          if (hasMediaDevices && navigator.mediaDevices.getUserMedia) {
            console.log(`[LiveKit Media Audit] 4. Calling getUserMedia({ video: true, audio: true })...`);
            const tempStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            console.log(`[LiveKit Media Audit] 4. getUserMedia() SUCCESS! Tracks obtained: ${tempStream.getTracks().length}`);
            tempStream.getTracks().forEach((t) => t.stop());
          }
          setMediaPermissionDenied(false);

          if (isHost && localParticipant && room.state === ConnectionState.Connected) {
            console.log(`[LiveKit STEP 9] Instructor creating & publishing camera track...`);
            await localParticipant.setCameraEnabled(true);
            console.log(`[LiveKit STEP 9] Camera track created & published successfully!`);

            console.log(`[LiveKit STEP 9] Instructor creating & publishing microphone track...`);
            await localParticipant.setMicrophoneEnabled(true);
            console.log(`[LiveKit STEP 9] Microphone track created & published successfully!`);
          }
        } catch (err: any) {
          console.error("[LiveKit Media Audit Failure] API FAILING: navigator.mediaDevices.getUserMedia() threw error:", err?.name || "Exception", err?.message || err);
          setMediaPermissionDenied(true);
        }
      };
      initMedia();
    }
  }, [isConnected, room.state, isHost, localParticipant]);

  const getDisplayName = (p: any) => {
    if (!p) return "Participant";
    const name = (p.name || "").trim();
    if (name && name !== "undefined" && !name.includes("undefined")) {
      return name;
    }
    if (user?.firstName) {
      return `${user.firstName} ${user.lastName || ""}`.trim();
    }
    return p.identity ? `Participant ${p.identity.substring(0, 8)}` : "Participant";
  };

  const displayParticipants = participants.length > 0 ? participants : [localParticipant].filter(Boolean);
  const screenShareTrack = tracks.find((t) => t.source === Track.Source.ScreenShare);

  // Manual Media Toggle Controls
  const handleToggleMic = async () => {
    if (!isConnected || room.state !== ConnectionState.Connected || !localParticipant) {
      console.warn("[LiveKit Controls] Cannot toggle mic while room state is:", room.state);
      return;
    }
    try {
      await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
      setMediaPermissionDenied(false);
    } catch (err: any) {
      console.warn("[LiveKit Controls] Microphone toggle notice:", err?.message || err);
      setMediaPermissionDenied(true);
    }
  };

  const handleToggleCam = async () => {
    if (!isConnected || room.state !== ConnectionState.Connected || !localParticipant) {
      console.warn("[LiveKit Controls] Cannot toggle cam while room state is:", room.state);
      return;
    }
    try {
      await localParticipant.setCameraEnabled(!isCameraEnabled);
      setMediaPermissionDenied(false);
    } catch (err: any) {
      console.warn("[LiveKit Controls] Camera toggle notice:", err?.message || err);
      setMediaPermissionDenied(true);
    }
  };

  const handleToggleScreenShare = async () => {
    if (!isConnected || room.state !== ConnectionState.Connected || !localParticipant) {
      console.warn("[LiveKit Controls] Cannot toggle screen share while room state is:", room.state);
      return;
    }
    try {
      await localParticipant.setScreenShareEnabled(!isScreenShareEnabled);
    } catch (err: any) {
      console.warn("[LiveKit Controls] Screen share notice:", err?.message || err);
    }
  };

  // Socket.IO Chat Fallback Sync
  const [socketChatMessages, setSocketChatMessages] = useState<Array<{ from: string; message: string; timestamp: number }>>([]);
  const socketRef = useRef<any>(null);

  useEffect(() => {
    try {
      const socketModule = "socket.io-client";
      import(/* webpackIgnore: true */ socketModule)
        .then((mod: any) => {
          const io = mod?.io || mod?.default || mod;
          if (typeof io === "function") {
            const socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000/live-broadcast", {
              transports: ["websocket"],
            });
            socketRef.current = socket;
            socket.emit("join-course-room", { courseId: roomName });
            socket.emit("join-user-room", { userId: roomName });

            socket.on("room-chat-message", (data: any) => {
              setSocketChatMessages((prev) => [...prev, data]);
            });
            socket.on("live-chat-message", (data: any) => {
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
    const text = chatInput.trim();

    if (isConnected && room.state === ConnectionState.Connected) {
      try {
        sendChatMessage(text);
      } catch (_) {}
    }

    if (socketRef.current) {
      socketRef.current.emit("room-chat-send", {
        roomName,
        senderName,
        message: text,
      });
    }

    setSocketChatMessages((prev) => [...prev, { from: senderName, message: text, timestamp: Date.now() }]);
    setChatInput("");
  };

  // State-Guarded Leave & Teardown
  const handleLeaveClass = async () => {
    try {
      if (isConnected && room.state === ConnectionState.Connected && localParticipant) {
        await localParticipant.setCameraEnabled(false).catch(() => {});
        await localParticipant.setMicrophoneEnabled(false).catch(() => {});
      }
    } catch (_) {}
    onClose();
  };

  const handleFinishClass = async () => {
    try {
      if (isConnected && room.state === ConnectionState.Connected && localParticipant) {
        await localParticipant.setCameraEnabled(false).catch(() => {});
        await localParticipant.setMicrophoneEnabled(false).catch(() => {});
      }
      const res = await api.post("/live-class/end-room", { roomName }).catch(() => null);
      setPostSummary(res?.data?.summary || "LiveKit classroom session completed cleanly. Media feeds closed.");
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch {
      onClose();
    }
  };

  return (
    <div className="flex-1 flex flex-col font-sans overflow-hidden bg-gray-950 text-white">
      {/* Top Header Bar with Dynamic Connection Status & Media Status Badges */}
      <div className="h-16 bg-gray-900/90 border-b border-gray-800 px-6 flex justify-between items-center z-20 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            {isConnected ? (
              <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-950/80 border border-emerald-500/50 text-emerald-400 font-extrabold text-xs rounded-full">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                🟢 Connected
              </span>
            ) : isReconnecting ? (
              <span className="flex items-center gap-1.5 px-3 py-1 bg-amber-950/80 border border-amber-500/50 text-amber-400 font-extrabold text-xs rounded-full">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping" />
                🟡 Reconnecting...
              </span>
            ) : isConnecting ? (
              <span className="flex items-center gap-1.5 px-3 py-1 bg-indigo-950/80 border border-indigo-500/50 text-indigo-400 font-extrabold text-xs rounded-full">
                <RefreshCw size={12} className="animate-spin text-indigo-400" />
                🔵 Connecting...
              </span>
            ) : (
              <span className="flex items-center gap-1.5 px-3 py-1 bg-red-950/80 border border-red-500/50 text-red-400 font-extrabold text-xs rounded-full">
                🔴 Offline
              </span>
            )}

            {/* Clear Media Status Badges */}
            <span className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold border ${isCameraEnabled ? "bg-emerald-950/80 text-emerald-300 border-emerald-500/40" : "bg-gray-800 text-gray-400 border-gray-700"}`}>
              {isCameraEnabled ? "📷 Camera Connected" : "📷 Camera Disabled"}
            </span>

            <span className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold border ${isMicrophoneEnabled ? "bg-emerald-950/80 text-emerald-300 border-emerald-500/40" : "bg-amber-950/80 text-amber-300 border-amber-500/40"}`}>
              {isMicrophoneEnabled ? "🎙️ Microphone Connected" : "🎙️ Microphone Muted"}
            </span>
          </div>

          <div>
            <h2 className="font-black text-sm flex items-center gap-2">
              <Video size={18} className="text-emerald-400" /> Room: <span className="text-emerald-300 font-mono">{roomName}</span>
            </h2>
            <p className="text-[10px] text-gray-400 flex items-center gap-3 font-mono">
              <span>Role: {isHost ? "Host (Instructor)" : "Student"}</span> • 
              <span className="flex items-center gap-1"><Wifi size={10} className="text-emerald-400" /> WebRTC SFU HD</span> • 
              <span className="text-emerald-400 font-bold">{displayParticipants.length} Active Roster</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {isHost ? (
            <button
              onClick={handleFinishClass}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-xl shadow-lg flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <PhoneOff size={14} /> End Class for All
            </button>
          ) : (
            <button
              onClick={handleLeaveClass}
              className="px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
            >
              <PhoneOff size={14} /> Leave Room
            </button>
          )}
        </div>
      </div>

      {/* Permission Denied Modal Banner */}
      {mediaPermissionDenied && (
        <div className="bg-amber-900/90 border-b border-amber-500 px-6 py-3 flex items-center justify-between text-xs font-bold text-amber-200 z-30 shadow-xl">
          <div className="flex items-center gap-3">
            <AlertCircle size={20} className="text-amber-400 animate-pulse flex-shrink-0" />
            <div>
              <p className="font-extrabold text-amber-100">Camera & Microphone Access Blocked</p>
              <p className="text-[11px] text-amber-200/90 font-normal">Click the lock icon 🔒 next to the browser URL bar, enable Camera and Microphone, then click Retry.</p>
            </div>
          </div>
          <button
            onClick={async () => {
              if (localParticipant && isConnected) {
                try {
                  await localParticipant.setCameraEnabled(true);
                  await localParticipant.setMicrophoneEnabled(true);
                  setMediaPermissionDenied(false);
                } catch (_) {}
              }
            }}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-gray-950 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer transition-all shadow-md"
          >
            Retry Permissions
          </button>
        </div>
      )}

      {/* Main Video Layout & Sidebar */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Post-Class Summary Alert Overlay */}
        {postSummary && (
          <div className="absolute inset-x-8 top-8 z-40 p-5 bg-emerald-950/95 border-2 border-emerald-500 rounded-3xl backdrop-blur-xl text-emerald-200 text-xs font-bold space-y-2 shadow-2xl">
            <div className="flex items-center gap-2 text-emerald-400 font-extrabold text-sm">
              <CheckCircle2 size={20} /> Live Classroom Session Concluded
            </div>
            <p>{postSummary}</p>
          </div>
        )}

        {/* Video Canvas Container */}
        <div className="flex-1 bg-gray-950 p-4 flex flex-col gap-4 overflow-y-auto relative">
          {/* Prominent Screen Share Canvas */}
          {screenShareTrack && (
            <div className="bg-gray-900 border-2 border-indigo-500/60 rounded-3xl overflow-hidden relative shadow-2xl min-h-[360px] flex flex-col justify-between p-4">
              <div className="flex justify-between items-center z-10">
                <span className="px-3 py-1 bg-indigo-600 text-white rounded-full text-xs font-black flex items-center gap-1.5 shadow-md">
                  <MonitorUp size={14} /> Screen Share Broadcast
                </span>
                <span className="text-[10px] bg-black/70 px-2.5 py-1 rounded text-gray-300 font-bold">
                  {screenShareTrack.participant?.name || "Presenter"}
                </span>
              </div>
              <div className="absolute inset-0 z-0 bg-black flex items-center justify-center">
                <VideoTrack trackRef={screenShareTrack} className="w-full h-full object-contain" />
              </div>
            </div>
          )}

          {/* Participant Camera Video Canvas Grid */}
          <div className={`flex-1 grid gap-4 ${screenShareTrack ? "grid-cols-2 sm:grid-cols-3 max-h-[220px]" : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 min-h-[300px]"}`}>
            {displayParticipants.map((p: any) => {
              const isLocal = p?.isLocal || p?.identity === localParticipant?.identity;
              const matchingCamTrack = tracks.find((t) => t.participant?.identity === p?.identity && t.source === Track.Source.Camera);
              const isCameraActive = isLocal ? isCameraEnabled : Boolean(matchingCamTrack);
              const isMicActive = isLocal ? isMicrophoneEnabled : p?.isMicrophoneEnabled;

              return (
                <div
                  key={p?.identity || "local-tile"}
                  className={`bg-gray-900 border ${p?.isSpeaking ? "border-emerald-400 ring-2 ring-emerald-500/40" : "border-gray-800"} rounded-3xl overflow-hidden relative shadow-2xl flex flex-col justify-between p-4 min-h-[220px] transition-all`}
                >
                  {/* Top Tile Badge */}
                  <div className="flex justify-between items-center z-10">
                    <span className="px-3 py-1 bg-black/70 backdrop-blur-md rounded-full text-[11px] font-bold text-white flex items-center gap-1.5">
                      {getDisplayName(p)} {isLocal ? " (You)" : ""}
                      {p?.isSpeaking && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />}
                    </span>
                    <span className={`text-[10px] px-2.5 py-0.5 rounded font-bold ${isCameraActive ? "bg-emerald-600 text-white" : "bg-gray-800 text-gray-400"}`}>
                      {isCameraActive ? "Camera Connected" : "Camera Disabled"}
                    </span>
                  </div>

                  {/* Stable Video Render Layer */}
                  {matchingCamTrack && isCameraActive ? (
                    <div className="absolute inset-0 z-0 bg-black flex items-center justify-center">
                      <VideoTrack trackRef={matchingCamTrack} className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="absolute inset-0 z-0 bg-gradient-to-b from-gray-900 via-gray-950 to-black flex flex-col items-center justify-center space-y-3">
                      <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center font-black text-3xl text-white shadow-xl border-4 border-indigo-400/40">
                        {p?.name?.[0] || user?.firstName?.[0] || "U"}
                      </div>
                      <p className="text-xs text-gray-400 font-bold">{isLocal ? "Camera Disabled (Turn on below)" : "WebRTC SFU Stream Ready"}</p>
                    </div>
                  )}

                  {/* Bottom Tile Controls */}
                  <div className="relative z-10 flex justify-between items-center text-xs pt-2">
                    <span className="text-[10px] bg-emerald-950/90 border border-emerald-500/40 text-emerald-300 font-bold px-2.5 py-0.5 rounded flex items-center gap-1.5">
                      {isMicActive ? (
                        <>
                          <Volume2 size={12} className="text-emerald-400 animate-pulse" /> 🎙️ Transmitting Audio
                        </>
                      ) : (
                        "🔇 Audio Muted"
                      )}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Bottom Toolbar Controls */}
          <div className="bg-gray-900/90 border border-gray-800 rounded-2xl p-4 flex items-center justify-between backdrop-blur-md">
            <div className="flex items-center gap-3">
              <button
                onClick={handleToggleMic}
                disabled={!isConnected}
                className={`p-3.5 rounded-xl font-bold transition-all cursor-pointer disabled:opacity-50 ${
                  isMicrophoneEnabled ? "bg-emerald-600 text-white hover:bg-emerald-500" : "bg-red-600 text-white"
                }`}
                title={isMicrophoneEnabled ? "Mute Microphone" : "Unmute Microphone"}
              >
                {isMicrophoneEnabled ? <Mic size={20} /> : <MicOff size={20} />}
              </button>

              <button
                onClick={handleToggleCam}
                disabled={!isConnected}
                className={`p-3.5 rounded-xl font-bold transition-all cursor-pointer disabled:opacity-50 ${
                  isCameraEnabled ? "bg-emerald-600 text-white hover:bg-emerald-500" : "bg-red-600 text-white"
                }`}
                title={isCameraEnabled ? "Turn Off Camera" : "Turn On Camera"}
              >
                {isCameraEnabled ? <Video size={20} /> : <VideoOff size={20} />}
              </button>

              <button
                onClick={handleToggleScreenShare}
                disabled={!isConnected}
                className={`p-3.5 rounded-xl font-bold transition-all cursor-pointer disabled:opacity-50 ${
                  isScreenShareEnabled ? "bg-indigo-600 text-white" : "bg-gray-800 text-gray-300 hover:bg-gray-700"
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

            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab(activeTab === "participants" ? null : "participants")}
                className={`px-4 py-2 font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer transition-all ${
                  activeTab === "participants" ? "bg-emerald-600 text-white" : "bg-gray-800 hover:bg-gray-700 text-gray-200"
                }`}
              >
                <Users size={16} /> Roster ({displayParticipants.length})
              </button>
              <button
                onClick={() => setActiveTab(activeTab === "chat" ? null : "chat")}
                className={`px-4 py-2 font-bold text-xs rounded-xl flex items-center gap-2 cursor-pointer transition-all ${
                  activeTab === "chat" ? "bg-emerald-600 text-white" : "bg-gray-800 hover:bg-gray-700 text-gray-200"
                }`}
              >
                <MessageSquare size={16} /> Chat
              </button>
            </div>
          </div>
        </div>

        {/* Right Side Tabbed Panel */}
        {activeTab && (
          <div className="w-80 bg-gray-900 border-l border-gray-800 flex flex-col">
            <div className="flex border-b border-gray-800">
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
              <button
                onClick={() => setActiveTab(null)}
                className="px-3 text-gray-500 hover:text-white text-xs font-bold"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              {/* Chat Tab */}
              {activeTab === "chat" && (
                <div className="flex flex-col h-full justify-between space-y-3 text-xs">
                  <div className="space-y-2 flex-1 overflow-y-auto max-h-[420px] pr-1">
                    {[
                      ...chatMessages.map((m) => ({ from: getDisplayName(m.from), message: m.message, timestamp: m.timestamp })),
                      ...socketChatMessages,
                    ]
                      .sort((a, b) => a.timestamp - b.timestamp)
                      .map((msg, idx) => (
                        <div key={idx} className="p-3 bg-gray-950 rounded-xl border border-gray-800 space-y-1">
                          <div className="flex justify-between items-center font-bold text-[10px]">
                            <span className="text-emerald-400">{msg.from}</span>
                            <span className="text-gray-500">{new Date(msg.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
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
                      placeholder="Send instant message to room..."
                      className="flex-1 px-3 py-2 bg-gray-950 border border-gray-800 rounded-xl text-xs font-medium text-white focus:outline-none focus:border-emerald-500"
                    />
                    <button type="submit" className="p-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl cursor-pointer">
                      <Send size={14} />
                    </button>
                  </form>
                </div>
              )}

              {/* Roster Tab */}
              {activeTab === "participants" && (
                <div className="space-y-2 text-xs">
                  {displayParticipants.map((p: any) => (
                    <div key={p?.identity || "p-item"} className="p-3 bg-gray-950 rounded-xl border border-gray-800 flex items-center justify-between">
                      <div>
                        <p className="font-extrabold text-gray-200">{getDisplayName(p)} {p?.isLocal ? "(You)" : ""}</p>
                        <p className="text-[10px] text-gray-500 font-mono">Identity: {p?.identity ? p.identity.substring(0, 14) : "local"}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {p?.isMicrophoneEnabled ? <Mic size={14} className="text-emerald-400" /> : <MicOff size={14} className="text-red-400" />}
                        {p?.isCameraEnabled ? <Video size={14} className="text-emerald-400" /> : <VideoOff size={14} className="text-red-400" />}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
