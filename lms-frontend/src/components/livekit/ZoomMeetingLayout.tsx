"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Video, Mic, MicOff, VideoOff, MonitorUp, MessageSquare, Hand,
  X, Sparkles, Send, CheckCircle2, ShieldCheck, Users, Radio,
  RefreshCw, FileText, PhoneOff, AlertCircle, Volume2, Wifi, Activity,
  ChevronUp, Smile, Disc, PenTool, Settings, HelpCircle, Layers
} from "lucide-react";
import { Room, RoomEvent, Track, ConnectionState, DisconnectReason } from "livekit-client";
import {
  VideoTrack,
  useTracks,
  useParticipants,
  useLocalParticipant,
  useConnectionState,
  useRoomContext,
} from "@livekit/components-react";

import CollaborativeWhiteboardModal from "./CollaborativeWhiteboardModal";
import ParticipantManagementDrawer from "./ParticipantManagementDrawer";
import LiveClassChatDrawer from "./LiveClassChatDrawer";

interface ZoomMeetingLayoutProps {
  roomName: string;
  isHost: boolean;
  userName: string;
  onClose: () => void;
}

export default function ZoomMeetingLayout({
  roomName,
  isHost,
  userName,
  onClose,
}: ZoomMeetingLayoutProps) {
  const room = useRoomContext();
  const connectionState = useConnectionState();
  const { localParticipant, isMicrophoneEnabled, isCameraEnabled, isScreenShareEnabled } = useLocalParticipant();
  const participants = useParticipants();
  const tracks = useTracks([Track.Source.Camera, Track.Source.ScreenShare, Track.Source.Microphone], { onlySubscribed: false });

  // Control Drawer States
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isParticipantsOpen, setIsParticipantsOpen] = useState(false);
  const [isWhiteboardOpen, setIsWhiteboardOpen] = useState(false);
  const [isReactionsOpen, setIsReactionsOpen] = useState(false);
  const [isDeviceMenuOpen, setIsDeviceMenuOpen] = useState<"mic" | "cam" | null>(null);

  // Status & Timers
  const [handRaised, setHandRaised] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [allowStudentWhiteboard, setAllowStudentWhiteboard] = useState(false);
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  // Available Devices
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedMicId, setSelectedMicId] = useState("");
  const [selectedCamId, setSelectedCamId] = useState("");

  const isConnected = connectionState === ConnectionState.Connected;

  // Meeting Duration Timer
  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTimer = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Enumerate Media Devices (Phase 10)
  useEffect(() => {
    const loadDevices = async () => {
      try {
        if (typeof navigator !== "undefined" && navigator.mediaDevices?.enumerateDevices) {
          let devices = await navigator.mediaDevices.enumerateDevices();
          const hasLabels = devices.some((d) => Boolean(d.label));
          if (!hasLabels && navigator.mediaDevices.getUserMedia) {
            try {
              const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
              stream.getTracks().forEach((t) => t.stop());
              devices = await navigator.mediaDevices.enumerateDevices();
            } catch (_) {}
          }
          setAudioDevices(devices.filter((d) => d.kind === "audioinput"));
          setVideoDevices(devices.filter((d) => d.kind === "videoinput"));
        }
      } catch (_) {}
    };
    loadDevices();
  }, []);

  // Listen for Host Mute / Kick Data Signals
  useEffect(() => {
    if (!room) return;
    const handleData = (payload: Uint8Array) => {
      try {
        const text = new TextDecoder().decode(payload);
        const data = JSON.parse(text);
        if (data.type === "HOST_MUTE_PARTICIPANT" && data.targetIdentity === localParticipant?.identity) {
          localParticipant.setMicrophoneEnabled(false);
          alert("The host has muted your microphone.");
        } else if (data.type === "HOST_KICK_PARTICIPANT" && data.targetIdentity === localParticipant?.identity) {
          alert("You have been removed from the session by the host.");
          onClose();
        }
      } catch (_) {}
    };
    room.on("dataReceived", handleData);
    return () => {
      room.off("dataReceived", handleData);
    };
  }, [room, localParticipant, onClose]);

  const displayParticipants = participants.length > 0 ? participants : [localParticipant].filter(Boolean);
  const screenShareTrack = tracks.find((t) => t.source === Track.Source.ScreenShare);

  // Control Handlers
  const handleToggleMic = async () => {
    if (!localParticipant || !isConnected) return;
    try {
      await localParticipant.setMicrophoneEnabled(!isMicrophoneEnabled);
    } catch (_) {}
  };

  const handleToggleCam = async () => {
    if (!localParticipant || !isConnected) return;
    try {
      await localParticipant.setCameraEnabled(!isCameraEnabled);
    } catch (_) {}
  };

  const handleToggleScreenShare = async () => {
    if (!localParticipant || !isConnected) return;
    try {
      await localParticipant.setScreenShareEnabled(!isScreenShareEnabled);
    } catch (_) {}
  };

  const handleSwitchMic = async (deviceId: string) => {
    setSelectedMicId(deviceId);
    setIsDeviceMenuOpen(null);
    if (localParticipant) {
      try {
        await localParticipant.setMicrophoneEnabled(false);
        await room.switchActiveDevice("audioinput", deviceId);
        await localParticipant.setMicrophoneEnabled(true);
      } catch (_) {}
    }
  };

  const handleSwitchCam = async (deviceId: string) => {
    setSelectedCamId(deviceId);
    setIsDeviceMenuOpen(null);
    if (localParticipant) {
      try {
        await localParticipant.setCameraEnabled(false);
        await room.switchActiveDevice("videoinput", deviceId);
        await localParticipant.setCameraEnabled(true);
      } catch (_) {}
    }
  };

  const sendReaction = (emoji: string) => {
    setIsReactionsOpen(false);
    try {
      const payload = new TextEncoder().encode(
        JSON.stringify({
          type: "CHAT_MESSAGE",
          id: `reaction-${Date.now()}`,
          sender: userName || "Participant",
          text: `Reacted ${emoji}`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        })
      );
      room.localParticipant?.publishData(payload, { reliable: true });
    } catch (_) {}
  };

  return (
    <div className="fixed inset-0 z-50 bg-gray-950 text-white flex flex-col font-sans overflow-hidden">
      {/* Top Meeting Header Bar */}
      <div className="h-14 bg-gray-900 border-b border-gray-800 px-6 flex justify-between items-center z-20 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
            <h2 className="font-extrabold text-sm flex items-center gap-2">
              <Video size={18} className="text-emerald-400" /> <span className="text-white">{roomName}</span>
            </h2>
          </div>

          <div className="h-4 w-px bg-gray-700 hidden sm:block" />

          <div className="flex items-center gap-3 text-xs font-mono text-gray-300">
            <span className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-gray-800 text-gray-300">
              ⏱️ {formatTimer(secondsElapsed)}
            </span>
            <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-950 border border-emerald-500/40 text-emerald-400 font-bold">
              <Wifi size={12} /> HD WebRTC
            </span>
            {isRecording && (
              <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-red-950 border border-red-500/50 text-red-400 font-bold animate-pulse">
                <Disc size={12} className="animate-spin" /> REC
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsWhiteboardOpen(true)}
            className="px-3.5 py-1.5 bg-indigo-600/90 hover:bg-indigo-600 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
          >
            <PenTool size={14} /> Whiteboard
          </button>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-red-600 hover:bg-red-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
          >
            <PhoneOff size={14} /> Leave
          </button>
        </div>
      </div>

      {/* Main Video Workspace & Side Drawers */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Main Video Stage */}
        <div className="flex-1 bg-gray-950 p-4 flex flex-col gap-4 overflow-y-auto relative">
          {/* Prominent Screen Share Canvas (Phase 11) */}
          {screenShareTrack && (
            <div className="bg-gray-900 border-2 border-indigo-500/60 rounded-3xl overflow-hidden relative shadow-2xl min-h-[360px] flex flex-col justify-between p-4">
              <div className="flex justify-between items-center z-10">
                <span className="px-3 py-1 bg-indigo-600 text-white rounded-full text-xs font-black flex items-center gap-1.5 shadow-md">
                  <MonitorUp size={14} /> Screen Share Broadcast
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
              const matchingCamTrack = tracks.find((t) => (t.participant?.identity === p?.identity || (isLocal && t.participant?.isLocal)) && t.source === Track.Source.Camera);
              const isCameraActive = isLocal ? isCameraEnabled : Boolean(matchingCamTrack);
              const isMicActive = isLocal ? isMicrophoneEnabled : (p?.isMicrophoneEnabled ?? Boolean(tracks.find((t) => (t.participant?.identity === p?.identity || (isLocal && t.participant?.isLocal)) && t.source === Track.Source.Microphone)));

              // Determine role from LiveKit identity prefix (set by backend generateRoomToken)
              // inst-{userId} = instructor/host, stu-{userId} = student
              const participantIdentity: string = p?.identity || "";
              const isParticipantHost = isLocal ? isHost : participantIdentity.startsWith("inst-");
              const roleLabel = isParticipantHost ? "👑 Host" : "🎓 Student";
              const roleBadgeClass = isParticipantHost
                ? "bg-amber-950/90 border border-amber-500/50 text-amber-300"
                : "bg-indigo-950/90 border border-indigo-500/40 text-indigo-300";

              // Real display name from LiveKit participant metadata (set from JWT name claim)
              const displayName = p?.name || (isLocal ? userName : "Participant");
              const avatarInitial = (displayName?.[0] || "P").toUpperCase();

              return (
                <div
                  key={p?.identity || "local-tile"}
                  className={`bg-gray-900 border-2 ${
                    p?.isSpeaking
                      ? "border-emerald-400 ring-4 ring-emerald-500/30"
                      : isParticipantHost
                      ? "border-amber-500/40"
                      : "border-gray-800"
                  } rounded-3xl overflow-hidden relative shadow-2xl flex flex-col justify-between p-4 min-h-[220px] transition-all`}
                >
                  {/* Top Tile Badge: Name + Role */}
                  <div className="flex justify-between items-center z-10 gap-2">
                    <span className="px-3 py-1 bg-black/70 backdrop-blur-md rounded-full text-[11px] font-bold text-white flex items-center gap-1.5 truncate max-w-[55%]">
                      {displayName}
                      {isLocal && <span className="text-emerald-400 font-black"> (You)</span>}
                      {p?.isSpeaking && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping flex-shrink-0" />}
                    </span>
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-black flex items-center gap-1 ${roleBadgeClass}`}>
                      {roleLabel}
                    </span>
                  </div>

                  {/* Video Track or Initial Avatar */}
                  {matchingCamTrack && isCameraActive ? (
                    <div className="absolute inset-0 z-0 bg-black flex items-center justify-center">
                      <VideoTrack trackRef={matchingCamTrack} className="w-full h-full object-cover" />
                    </div>
                  ) : (
                    <div className="absolute inset-0 z-0 bg-gradient-to-b from-gray-900 via-gray-950 to-black flex flex-col items-center justify-center space-y-3">
                      <div className={`w-20 h-20 rounded-full flex items-center justify-center font-black text-3xl text-white shadow-xl border-4 ${
                        isParticipantHost
                          ? "bg-gradient-to-tr from-amber-600 to-orange-500 border-amber-400/40"
                          : "bg-gradient-to-tr from-indigo-600 to-purple-600 border-indigo-400/40"
                      }`}>
                        {avatarInitial}
                      </div>
                      <span className="text-[11px] text-gray-400 font-bold">{isCameraActive ? "" : "Camera off"}</span>
                    </div>
                  )}

                  {/* Bottom Tile Controls: Mic + Camera status */}
                  <div className="relative z-10 flex justify-between items-center text-xs pt-2">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded flex items-center gap-1.5 ${
                      isMicActive
                        ? "bg-emerald-950/90 border border-emerald-500/40 text-emerald-300"
                        : "bg-red-950/80 border border-red-500/30 text-red-400"
                    }`}>
                      {isMicActive ? <><Volume2 size={12} className="text-emerald-400 animate-pulse" /> Audio ON</> : <><MicOff size={12} /> Muted</>}
                    </span>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded ${
                      isCameraActive ? "bg-emerald-950/90 border border-emerald-500/40 text-emerald-300" : "bg-gray-800 text-gray-500"
                    }`}>
                      {isCameraActive ? "📷 Cam ON" : "📷 Cam OFF"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Drawers */}
        <ParticipantManagementDrawer
          isOpen={isParticipantsOpen}
          onClose={() => setIsParticipantsOpen(false)}
          room={room}
          isHost={isHost}
          participants={displayParticipants as any}
        />

        <LiveClassChatDrawer
          isOpen={isChatOpen}
          onClose={() => setIsChatOpen(false)}
          room={room}
          isHost={isHost}
          userName={userName}
        />
      </div>

      {/* Bottom Zoom Control Toolbar */}
      <div className="h-20 bg-gray-900/95 border-t border-gray-800 px-6 flex items-center justify-between z-40 backdrop-blur-lg">
        {/* Left Toolbar Controls (Mic / Cam with selector menus) */}
        <div className="flex items-center gap-3">
          {/* Mic */}
          <div className="relative">
            <div className="flex items-center bg-gray-800 rounded-2xl overflow-hidden border border-gray-700">
              <button
                onClick={handleToggleMic}
                className={`p-3 font-bold transition-all cursor-pointer ${
                  isMicrophoneEnabled ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
                }`}
                title={isMicrophoneEnabled ? "Mute Mic" : "Unmute Mic"}
              >
                {isMicrophoneEnabled ? <Mic size={18} /> : <MicOff size={18} />}
              </button>
              <button
                onClick={() => setIsDeviceMenuOpen(isDeviceMenuOpen === "mic" ? null : "mic")}
                className="p-3 text-gray-400 hover:text-white transition-colors"
              >
                <ChevronUp size={14} />
              </button>
            </div>

            {/* Mic Device Selector Dropdown */}
            {isDeviceMenuOpen === "mic" && (
              <div className="absolute bottom-16 left-0 bg-gray-900 border border-gray-700 rounded-2xl p-2 w-64 shadow-2xl space-y-1 text-xs z-50">
                <p className="px-3 py-1 font-bold text-gray-400 text-[10px] uppercase">Select Microphone</p>
                {audioDevices.map((d) => (
                  <button
                    key={d.deviceId}
                    onClick={() => handleSwitchMic(d.deviceId)}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-gray-800 text-gray-200 truncate"
                  >
                    {d.label || `Microphone (${d.deviceId.substring(0, 5)})`}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Cam */}
          <div className="relative">
            <div className="flex items-center bg-gray-800 rounded-2xl overflow-hidden border border-gray-700">
              <button
                onClick={handleToggleCam}
                className={`p-3 font-bold transition-all cursor-pointer ${
                  isCameraEnabled ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
                }`}
                title={isCameraEnabled ? "Turn Off Camera" : "Turn On Camera"}
              >
                {isCameraEnabled ? <Video size={18} /> : <VideoOff size={18} />}
              </button>
              <button
                onClick={() => setIsDeviceMenuOpen(isDeviceMenuOpen === "cam" ? null : "cam")}
                className="p-3 text-gray-400 hover:text-white transition-colors"
              >
                <ChevronUp size={14} />
              </button>
            </div>

            {/* Cam Device Selector Dropdown */}
            {isDeviceMenuOpen === "cam" && (
              <div className="absolute bottom-16 left-0 bg-gray-900 border border-gray-700 rounded-2xl p-2 w-64 shadow-2xl space-y-1 text-xs z-50">
                <p className="px-3 py-1 font-bold text-gray-400 text-[10px] uppercase">Select Camera</p>
                {videoDevices.map((d) => (
                  <button
                    key={d.deviceId}
                    onClick={() => handleSwitchCam(d.deviceId)}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-gray-800 text-gray-200 truncate"
                  >
                    {d.label || `Camera (${d.deviceId.substring(0, 5)})`}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Center Control Group */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleScreenShare}
            className={`px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border ${
              isScreenShareEnabled ? "bg-indigo-600 text-white border-indigo-400" : "bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700"
            }`}
          >
            <MonitorUp size={18} /> <span className="hidden sm:inline">Screen Share</span>
          </button>

          <button
            onClick={() => setHandRaised(!handRaised)}
            className={`px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 transition-all cursor-pointer border ${
              handRaised ? "bg-yellow-500 text-gray-950 font-black border-yellow-300 animate-pulse" : "bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700"
            }`}
          >
            <Hand size={18} /> <span className="hidden sm:inline">{handRaised ? "Hand Raised" : "Raise Hand"}</span>
          </button>

          {/* Reactions Popover */}
          <div className="relative">
            <button
              onClick={() => setIsReactionsOpen(!isReactionsOpen)}
              className="p-3 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-2xl text-gray-300 transition-all"
              title="Reactions"
            >
              <Smile size={18} />
            </button>
            {isReactionsOpen && (
              <div className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-gray-900 border border-gray-700 rounded-2xl p-2 flex gap-2 shadow-2xl z-50">
                {["👏", "👍", "❤️", "🎉", "🙋‍♂️"].map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => sendReaction(emoji)}
                    className="p-2 hover:bg-gray-800 rounded-xl text-lg transition-transform hover:scale-125"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Control Group (Participants, Chat, End) */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsParticipantsOpen(!isParticipantsOpen)}
            className={`p-3 rounded-2xl text-xs font-bold transition-all border ${
              isParticipantsOpen ? "bg-emerald-600 text-white border-emerald-400" : "bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700"
            }`}
            title="Participants"
          >
            <Users size={18} />
          </button>

          <button
            onClick={() => setIsChatOpen(!isChatOpen)}
            className={`p-3 rounded-2xl text-xs font-bold transition-all border ${
              isChatOpen ? "bg-emerald-600 text-white border-emerald-400" : "bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700"
            }`}
            title="Chat"
          >
            <MessageSquare size={18} />
          </button>
        </div>
      </div>

      {/* Collaborative Whiteboard Modal Overlay */}
      <CollaborativeWhiteboardModal
        isOpen={isWhiteboardOpen}
        onClose={() => setIsWhiteboardOpen(false)}
        room={room}
        isHost={isHost}
        allowStudentWhiteboard={allowStudentWhiteboard}
        onToggleAllowStudentWhiteboard={(allow) => setAllowStudentWhiteboard(allow)}
      />
    </div>
  );
}
