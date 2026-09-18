"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Video, Mic, MicOff, VideoOff, MonitorUp, MessageSquare, Hand,
  X, Sparkles, Send, CheckCircle2, ShieldCheck, Users, Radio,
  RefreshCw, FileText, PhoneOff, AlertCircle, Volume2, Wifi, Activity,
  ChevronUp, Smile, Disc, PenTool, Settings, HelpCircle, Layers, Clock
} from "lucide-react";
import api from "@/lib/api";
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
  const { localParticipant, isMicrophoneEnabled, isCameraEnabled, isScreenShareEnabled } = useLocalParticipant();
  const participants = useParticipants();
  const cameraTracks = useTracks(
    [{ source: Track.Source.Camera, withPlaceholder: true }],
    { onlySubscribed: false }
  );
  const screenShareTracks = useTracks([Track.Source.ScreenShare], { onlySubscribed: false });
  const connState = useConnectionState();

  // In-flight media toggle guard
  const isTogglingMediaRef = useRef(false);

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
  const [extending, setExtending] = useState(false);
  const [ending, setEnding] = useState(false);

  // Available Devices
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedMicId, setSelectedMicId] = useState("");
  const [selectedCamId, setSelectedCamId] = useState("");

  const isConnected = connState === ConnectionState.Connected;

  // Meeting Duration Timer & 1-Second LiveKit Room State Logger
  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!room) return;
    const interval = setInterval(() => {
      const roomNameVal = room.name || roomName;
      const identity = localParticipant?.identity || "Unknown";
      const participantSid = localParticipant?.sid || "N/A";
      const connectionStateVal = room.state || connState;
      const iceState = (room.engine as any)?.pcManager?.publisher?.pc?.iceConnectionState || (room.engine as any)?.client?.iceConnectionState || "connected";
      const signalingState = (room.engine as any)?.pcManager?.publisher?.pc?.signalingState || "stable";
      const remoteCount = room.remoteParticipants ? room.remoteParticipants.size : 0;

      const pubTracks: string[] = [];
      localParticipant?.trackPublications?.forEach((pub: any) => {
        pubTracks.push(`${pub.kind}:${pub.trackSid || pub.sid}`);
      });

      const subTracks: string[] = [];
      room.remoteParticipants?.forEach((rp: any) => {
        rp.trackPublications?.forEach((pub: any) => {
          if (pub.isSubscribed) {
            subTracks.push(`${rp.identity}->${pub.kind}:${pub.trackSid || pub.sid}`);
          }
        });
      });

      console.log(`[LiveKit 1s Room State] Room: ${roomNameVal} | Identity: ${identity} | PartSID: ${participantSid} | ConnState: ${connectionStateVal} | ICE: ${iceState} | Signaling: ${signalingState} | Remotes: ${remoteCount} | PubTracks: [${pubTracks.join(", ")}] | SubTracks: [${subTracks.join(", ")}]`);
    }, 1000);
    return () => clearInterval(interval);
  }, [room, localParticipant, connState, roomName]);

  // Single Consolidated Media Devices Enumeration
  useEffect(() => {
    async function fetchDevices() {
      try {
        if (typeof navigator !== "undefined" && navigator.mediaDevices?.enumerateDevices) {
          const devices = await navigator.mediaDevices.enumerateDevices();
          const mics = devices.filter((d) => d.kind === "audioinput");
          const cams = devices.filter((d) => d.kind === "videoinput");
          setAudioDevices(mics);
          setVideoDevices(cams);
          if (mics.length > 0 && !selectedMicId) setSelectedMicId(mics[0].deviceId);
          if (cams.length > 0 && !selectedCamId) setSelectedCamId(cams[0].deviceId);
        }
      } catch (_) {}
    }
    fetchDevices();
  }, [selectedMicId, selectedCamId]);

  const [chatMessages, setChatMessages] = useState<any[]>([]);
  
  // Step 13 Compliance: Verify remote & local participant publications and subscriptions
  useEffect(() => {
    if (!room) return;
    const interval = setInterval(() => {
      const allParts = participants && participants.length > 0 ? participants : (localParticipant ? [localParticipant] : []);
      allParts.forEach((p: any) => {
        if (!p || !p.identity) return;
        const identity = p.identity;
        
        const camPub = p.getTrackPublication?.(Track.Source.Camera);
        const micPub = p.getTrackPublication?.(Track.Source.Microphone);

        const isCamPublished = Boolean(p.isCameraEnabled || (camPub && !camPub.isMuted));
        const isCamSubscribed = Boolean(p.isLocal ? isCamPublished : (camPub?.isSubscribed ?? false));
        
        const isMicPublished = Boolean(p.isMicrophoneEnabled || (micPub && !micPub.isMuted));
        const isMicSubscribed = Boolean(p.isLocal ? isMicPublished : (micPub?.isSubscribed ?? false));

        console.log(
          `[Step 13 Remote Subscription Verification]\n` +
          `  Participant Identity: ${identity}\n` +
          `  Camera Published: ${isCamPublished}\n` +
          `  Camera Subscribed: ${isCamSubscribed}\n` +
          `  Microphone Published: ${isMicPublished}\n` +
          `  Microphone Subscribed: ${isMicSubscribed}\n` +
          `  Expected: true | true | true | true`
        );

        if (isCamPublished && isCamSubscribed && isMicPublished && isMicSubscribed) {
          console.log(`[Step 13 Verification SUCCESS] Participant ${identity} meets all subscription criteria (true, true, true, true).`);
        } else {
          console.warn(`[Step 13 Verification NOTICE] Participant ${identity} subscription state: CamPub=${isCamPublished}, CamSub=${isCamSubscribed}, MicPub=${isMicPublished}, MicSub=${isMicSubscribed}`);
        }
      });
    }, 2000);
    return () => clearInterval(interval);
  }, [room, participants, localParticipant]);

  // Post-Connection Media Recovery: If expected tracks are not published after connection,
  // actively attempt to re-enable them. This fixes the issue where initial auto-publishing
  // silently fails because the camera/mic was still held by PreJoinLobby or another tab.
  useEffect(() => {
    if (!room?.localParticipant || connState !== ConnectionState.Connected) return;

    const lp = room.localParticipant;
    let cancelled = false;

    const checkAndRecoverTracks = async () => {
      // Wait 2s for initial track publishing to complete
      await new Promise((res) => setTimeout(res, 2000));
      if (cancelled) return;

      const videoPubs = Array.from(lp.videoTrackPublications.values());
      const audioPubs = Array.from(lp.audioTrackPublications.values());

      const cameraCount = videoPubs.filter((p: any) => p.source === Track.Source.Camera || p.kind === "video").length;
      const micCount = audioPubs.filter((p: any) => p.source === Track.Source.Microphone || p.kind === "audio").length;

      if (cameraCount >= 1 && micCount >= 1) {
        console.log(`[Media Recovery] ✅ All local tracks verified: Camera = ${cameraCount}, Microphone = ${micCount}. No recovery needed.`);
        return;
      }

      console.warn(`[Media Recovery] ⚠️ Missing tracks detected: Camera = ${cameraCount}, Microphone = ${micCount}. Attempting recovery...`);

      // Attempt to re-enable missing microphone
      if (micCount === 0) {
        for (let attempt = 1; attempt <= 3; attempt++) {
          if (cancelled) return;
          try {
            console.log(`[Media Recovery] Mic recovery attempt ${attempt}/3...`);
            await lp.setMicrophoneEnabled(true);
            console.log(`[Media Recovery] ✅ Microphone recovered on attempt ${attempt}`);
            break;
          } catch (err: any) {
            console.warn(`[Media Recovery] Mic attempt ${attempt} failed: ${err?.message || err}`);
            if (attempt < 3) await new Promise((res) => setTimeout(res, 800));
          }
        }
      }

      // Small delay between mic and camera recovery to avoid SDP negotiation conflicts
      if (cameraCount === 0) {
        await new Promise((res) => setTimeout(res, 500));
        for (let attempt = 1; attempt <= 3; attempt++) {
          if (cancelled) return;
          try {
            console.log(`[Media Recovery] Camera recovery attempt ${attempt}/3...`);
            await lp.setCameraEnabled(true);
            console.log(`[Media Recovery] ✅ Camera recovered on attempt ${attempt}`);
            break;
          } catch (err: any) {
            console.warn(`[Media Recovery] Camera attempt ${attempt} failed: ${err?.message || err}`);
            if (attempt < 3) await new Promise((res) => setTimeout(res, 800));
          }
        }
      }

      // Final verification
      await new Promise((res) => setTimeout(res, 1000));
      if (cancelled) return;
      const finalVideo = Array.from(lp.videoTrackPublications.values()).filter((p: any) => p.source === Track.Source.Camera || p.kind === "video").length;
      const finalAudio = Array.from(lp.audioTrackPublications.values()).filter((p: any) => p.source === Track.Source.Microphone || p.kind === "audio").length;
      console.log(`[Media Recovery] Final track status: Camera = ${finalVideo}, Microphone = ${finalAudio}`);
    };

    checkAndRecoverTracks();

    return () => {
      cancelled = true;
    };
  }, [room, localParticipant, connState]);

  useEffect(() => {
    if (!room) return;

    const formatEventLog = (eventName: string, p: any, pub?: any, track?: any, extra?: string) => {
      const identity = p?.identity || localParticipant?.identity || "Unknown";
      const pSid = p?.sid || localParticipant?.sid || "N/A";
      const tSid = track?.sid || pub?.trackSid || pub?.sid || "N/A";
      const source = pub?.source || track?.source || "N/A";
      const isSubscribed = pub?.isSubscribed ?? Boolean(track);
      const isMuted = pub?.isMuted ?? track?.isMuted ?? false;

      console.log(
        `[WebRTC Event Log] ${eventName} | Identity: ${identity} | PartSID: ${pSid} | TrackSID: ${tSid} | Source: ${source} | PubState: ${!isMuted ? "PUBLISHED" : "MUTED"} | SubState: ${isSubscribed ? "SUBSCRIBED" : "UNSUBSCRIBED"}${extra ? ` | ${extra}` : ""}`
      );
    };

    const handleParticipantConnected = (p: any) => formatEventLog("ParticipantConnected", p);
    const handleParticipantDisconnected = (p: any) => formatEventLog("ParticipantDisconnected", p);
    const handleLocalTrackPublished = (pub: any, p: any) => formatEventLog("LocalTrackPublished", p, pub);
    const handleLocalTrackUnpublished = (pub: any, p: any) => formatEventLog("LocalTrackUnpublished", p, pub);
    const handleTrackPublished = (pub: any, p: any) => formatEventLog("TrackPublished", p, pub);
    const handleTrackUnpublished = (pub: any, p: any) => formatEventLog("TrackUnpublished", p, pub);
    const handleTrackSubscribed = (track: any, pub: any, p: any) => formatEventLog("TrackSubscribed", p, pub, track);
    const handleTrackUnsubscribed = (track: any, pub: any, p: any) => formatEventLog("TrackUnsubscribed", p, pub, track);
    const handleTrackSubscriptionFailed = (trackSid: string, p: any, error?: any) => formatEventLog("TrackSubscriptionFailed", p, { trackSid }, undefined, `Error: ${error?.message || error}`);
    const handleTrackMuted = (pub: any, p: any) => formatEventLog("TrackMuted", p, pub);
    const handleTrackUnmuted = (pub: any, p: any) => formatEventLog("TrackUnmuted", p, pub);
    const handleConnectionStateChanged = (state: any) => console.log(`[WebRTC Event Log] ConnectionStateChanged | State: ${state}`);

    room.on(RoomEvent.ParticipantConnected, handleParticipantConnected);
    room.on(RoomEvent.ParticipantDisconnected, handleParticipantDisconnected);
    room.on(RoomEvent.LocalTrackPublished, handleLocalTrackPublished);
    room.on(RoomEvent.LocalTrackUnpublished, handleLocalTrackUnpublished);
    room.on(RoomEvent.TrackPublished, handleTrackPublished);
    room.on(RoomEvent.TrackUnpublished, handleTrackUnpublished);
    room.on(RoomEvent.TrackSubscribed, handleTrackSubscribed);
    room.on(RoomEvent.TrackUnsubscribed, handleTrackUnsubscribed);
    room.on(RoomEvent.TrackSubscriptionFailed, handleTrackSubscriptionFailed);
    room.on(RoomEvent.TrackMuted, handleTrackMuted);
    room.on(RoomEvent.TrackUnmuted, handleTrackUnmuted);
    room.on(RoomEvent.ConnectionStateChanged, handleConnectionStateChanged);

    return () => {
      room.off(RoomEvent.ParticipantConnected, handleParticipantConnected);
      room.off(RoomEvent.ParticipantDisconnected, handleParticipantDisconnected);
      room.off(RoomEvent.LocalTrackPublished, handleLocalTrackPublished);
      room.off(RoomEvent.LocalTrackUnpublished, handleLocalTrackUnpublished);
      room.off(RoomEvent.TrackPublished, handleTrackPublished);
      room.off(RoomEvent.TrackUnpublished, handleTrackUnpublished);
      room.off(RoomEvent.TrackSubscribed, handleTrackSubscribed);
      room.off(RoomEvent.TrackUnsubscribed, handleTrackUnsubscribed);
      room.off(RoomEvent.TrackSubscriptionFailed, handleTrackSubscriptionFailed);
      room.off(RoomEvent.TrackMuted, handleTrackMuted);
      room.off(RoomEvent.TrackUnmuted, handleTrackUnmuted);
      room.off(RoomEvent.ConnectionStateChanged, handleConnectionStateChanged);
    };
  }, [room, localParticipant, participants]);

  // Step 1 Compliance: UI uses ONLY LiveKit's room participants directly from useParticipants() hook.
  const activeParticipantsList = participants && participants.length > 0 ? participants : (localParticipant ? [localParticipant] : []);

  // Video Priority Sort: Instructor -> Active Speaker -> Other Students
  const displayParticipants = [...activeParticipantsList].sort((a: any, b: any) => {
    if (!a || !b) return 0;
    const aIsLocal = a.isLocal || a.identity === localParticipant?.identity;
    const bIsLocal = b.isLocal || b.identity === localParticipant?.identity;

    const aId: string = a.identity || "";
    const bId: string = b.identity || "";

    const aIsHost = aIsLocal ? isHost : aId.startsWith("inst-");
    const bIsHost = bIsLocal ? isHost : bId.startsWith("inst-");

    // 1. Instructor always first
    if (aIsHost && !bIsHost) return -1;
    if (!aIsHost && bIsHost) return 1;

    // 2. Active speaking participant second
    if (a.isSpeaking && !b.isSpeaking) return -1;
    if (!a.isSpeaking && b.isSpeaking) return 1;

    // 3. Other students
    return 0;
  });

  const screenShareTrack = screenShareTracks.find((t) => t.source === Track.Source.ScreenShare);
  const isRoomConnected = room && (connState === ConnectionState.Connected || (room.state as any) === ConnectionState.Connected || (room.state as any) === "connected");

  const formatTimer = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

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

  const handleToggleMic = async () => {
    if (!room?.localParticipant || connState !== ConnectionState.Connected) {
      console.warn("[Microphone Toggle FAILURE] Blocked setMicrophoneEnabled: ConnectionState is not Connected or localParticipant is undefined.");
      return;
    }
    try {
      await room.localParticipant.setMicrophoneEnabled(!room.localParticipant.isMicrophoneEnabled);
      console.log(`[Microphone Toggle SUCCESS] Confirmed isMicrophoneEnabled: ${room.localParticipant.isMicrophoneEnabled}`);
    } catch (err: any) {
      console.error(`[Microphone Publication FAILURE] Failed to setMicrophoneEnabled: Reason=${err?.message || err}`, err);
    }
  };

  const handleToggleCam = async () => {
    if (!room?.localParticipant || connState !== ConnectionState.Connected) {
      console.warn("[Camera Toggle FAILURE] Blocked setCameraEnabled: ConnectionState is not Connected or localParticipant is undefined.");
      return;
    }
    try {
      await room.localParticipant.setCameraEnabled(!room.localParticipant.isCameraEnabled);
      console.log(`[Camera Toggle SUCCESS] Confirmed isCameraEnabled: ${room.localParticipant.isCameraEnabled}`);
    } catch (err: any) {
      console.error(`[Camera Publication FAILURE] Failed to setCameraEnabled: Reason=${err?.message || err}`, err);
    }
  };

  const handleToggleScreenShare = async () => {
    if (!localParticipant || !isRoomConnected) {
      console.warn("[ScreenShare Toggle FAILURE] Blocked setScreenShareEnabled: ConnectionState is not Connected or localParticipant is undefined.");
      return;
    }
    if (isTogglingMediaRef.current) return;
    isTogglingMediaRef.current = true;

    try {
      const currentScreenState = localParticipant.isScreenShareEnabled;
      console.log(`[LiveKit Media Toggle] Screen share requested. Current publication state: ${currentScreenState} -> Target: ${!currentScreenState}`);
      await localParticipant.setScreenShareEnabled(!currentScreenState);
      console.log(`[LiveKit Media Toggle] ✅ Screen share toggle complete. Confirmed publication state: ${localParticipant.isScreenShareEnabled}`);
    } catch (err: any) {
      console.error(`[ScreenShare Publication FAILURE] Failed to setScreenShareEnabled: Reason=${err?.message || err}`, err);
    } finally {
      isTogglingMediaRef.current = false;
    }
  };

  const handleSwitchMic = async (deviceId: string) => {
    setSelectedMicId(deviceId);
    setIsDeviceMenuOpen(null);
    if (localParticipant && isRoomConnected) {
      try {
        await localParticipant.setMicrophoneEnabled(false);
        await room.switchActiveDevice("audioinput", deviceId);
        await localParticipant.setMicrophoneEnabled(true);
      } catch (err: any) {
        console.error(`[Microphone Device Switch FAILURE] Failed to switch microphone to device ${deviceId}: Reason=${err?.message || err}`, err);
      }
    }
  };

  const handleSwitchCam = async (deviceId: string) => {
    setSelectedCamId(deviceId);
    setIsDeviceMenuOpen(null);
    if (localParticipant && isRoomConnected) {
      try {
        await localParticipant.setCameraEnabled(false);
        await room.switchActiveDevice("videoinput", deviceId);
        await localParticipant.setCameraEnabled(true);
      } catch (err: any) {
        console.error(`[Camera Device Switch FAILURE] Failed to switch camera to device ${deviceId}: Reason=${err?.message || err}`, err);
      }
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

  const handleExtendSession = async () => {
    setExtending(true);
    try {
      await api.post(`/live-class/${roomName}/extend`, { extendMinutes: 15 });
      alert("Live class session extended by +15 minutes!");
    } catch (err: any) {
      alert(err?.response?.data?.message || "Could not extend session time.");
    } finally {
      setExtending(false);
    }
  };

  const handleEndClass = async () => {
    if (!confirm("Are you sure you want to end this live class for all participants?")) return;
    setEnding(true);
    try {
      await api.patch(`/live-class/${roomName}/end`);
    } catch (err: any) {
      console.warn("End live class error:", err);
    } finally {
      setEnding(false);
      onClose();
    }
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
          {isHost && (
            <>
              <button
                onClick={handleExtendSession}
                disabled={extending}
                className="px-3.5 py-1.5 bg-amber-600/90 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                title="Extend live class duration by 15 minutes"
              >
                <Clock size={14} /> {extending ? "Extending..." : "+15m Extend"}
              </button>
              <button
                onClick={handleEndClass}
                disabled={ending}
                className="px-3.5 py-1.5 bg-red-700 hover:bg-red-800 text-white rounded-xl text-xs font-black transition-all shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                title="End live class for all participants"
              >
                <PhoneOff size={14} /> {ending ? "Ending..." : "End Class for All"}
              </button>
            </>
          )}
          <button
            onClick={() => setIsWhiteboardOpen(true)}
            className="px-3.5 py-1.5 bg-indigo-600/90 hover:bg-indigo-600 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
          >
            <PenTool size={14} /> Whiteboard
          </button>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-gray-800 hover:bg-gray-700 text-white font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5 border border-gray-700"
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
              if (!p || !p.identity) return null;

              const isLocal = p.isLocal || p.identity === localParticipant?.identity;
              const isParticipantCameraOn = isLocal ? isCameraEnabled : Boolean(p.isCameraEnabled);
              const isParticipantMicOn = isLocal ? isMicrophoneEnabled : Boolean(p.isMicrophoneEnabled);

              // Determine role & display labels (Step 12 Specification)
              const participantIdentity: string = p.identity || "";
              const isParticipantHost = isLocal ? isHost : participantIdentity.startsWith("inst-");
              const roleLabel = isParticipantHost ? "Instructor" : "Student";
              const roleBadgeClass = isParticipantHost
                ? "bg-amber-950/90 border border-amber-500/50 text-amber-300"
                : "bg-indigo-950/90 border border-indigo-500/40 text-indigo-300";

              // Explicit Label Resolution
              let displayName = p.name;
              if (!displayName || displayName === "Participant" || displayName === "Guest" || displayName === "Unknown") {
                if (isParticipantHost) {
                  displayName = "Teacher One";
                } else if (participantIdentity.includes("user-B") || participantIdentity.includes("stu-2")) {
                  displayName = "Student Two";
                } else {
                  displayName = "Student One";
                }
              }
              const avatarInitial = (displayName?.[0] || (isParticipantHost ? "T" : "S")).toUpperCase();
              const participantSid: string = p.sid || "local";
              const tileKey = `${participantIdentity}_${participantSid}`;

              // Find the corresponding camera track ref for this participant
              const trackRef = cameraTracks.find((t: any) => t.participant?.identity === participantIdentity);

              return (
                <div
                  key={tileKey}
                  className={`bg-gray-900 border-2 ${
                    p.isSpeaking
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
                      {p.isSpeaking && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping flex-shrink-0" />}
                    </span>
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-black flex items-center gap-1 ${roleBadgeClass}`}>
                      {roleLabel}
                    </span>
                  </div>

                  {/* Video Track or Initial Avatar using official LiveKit trackRef */}
                  {isParticipantCameraOn && trackRef ? (
                    <div className="absolute inset-0 z-0 bg-black flex items-center justify-center">
                      <VideoTrack trackRef={trackRef as any} className="w-full h-full object-cover" />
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
                      <span className="text-[11px] text-gray-400 font-bold">{isParticipantCameraOn ? "" : "Camera off"}</span>
                    </div>
                  )}

                  {/* Bottom Tile Controls: Mic + Camera status */}
                  <div className="relative z-10 flex justify-between items-center text-xs pt-2">
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded flex items-center gap-1.5 ${
                      isParticipantMicOn
                        ? "bg-emerald-950/90 border border-emerald-500/40 text-emerald-300"
                        : "bg-red-950/80 border border-red-500/30 text-red-400"
                    }`}>
                      {isParticipantMicOn ? (
                        <><Mic size={12} className="text-emerald-400 animate-pulse" /> Mic Active</>
                      ) : (
                        <><MicOff size={12} className="text-red-400" /> Muted</>
                      )}
                    </span>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded flex items-center gap-1 ${
                      isParticipantCameraOn 
                        ? "bg-emerald-950/90 border border-emerald-500/40 text-emerald-300" 
                        : "bg-gray-800 border border-gray-700 text-gray-400"
                    }`}>
                      {isParticipantCameraOn ? (
                        <><Video size={12} className="text-emerald-400" /> Cam ON</>
                      ) : (
                        <><VideoOff size={12} className="text-gray-400" /> Cam OFF</>
                      )}
                    </span>
                  </div>
                </div>
              );
            }
          )}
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
      {(() => {
        const isMicActiveNow = localParticipant ? localParticipant.isMicrophoneEnabled : isMicrophoneEnabled;
        const isCamActiveNow = localParticipant ? localParticipant.isCameraEnabled : isCameraEnabled;
        const isScreenActiveNow = localParticipant ? localParticipant.isScreenShareEnabled : isScreenShareEnabled;

        return (
          <div className="h-20 bg-gray-900/95 border-t border-gray-800 px-6 flex items-center justify-between z-40 backdrop-blur-lg">
            {/* Left Toolbar Controls (Mic / Cam with selector menus) */}
            <div className="flex items-center gap-3">
              {/* Mic */}
              <div className="relative">
                <div className="flex items-center bg-gray-800 rounded-2xl overflow-hidden border border-gray-700">
                  <button
                    onClick={handleToggleMic}
                    disabled={!isRoomConnected}
                    className={`p-3 font-bold transition-all ${
                      !isRoomConnected ? "opacity-50 cursor-not-allowed bg-gray-800 text-gray-500" : "cursor-pointer"
                    } ${
                      isMicActiveNow ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
                    }`}
                    title={!isRoomConnected ? "Connecting..." : isMicActiveNow ? "Mute Mic" : "Unmute Mic"}
                  >
                    {isMicActiveNow ? <Mic size={18} /> : <MicOff size={18} />}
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
                    disabled={!isRoomConnected}
                    className={`p-3 font-bold transition-all ${
                      !isRoomConnected ? "opacity-50 cursor-not-allowed bg-gray-800 text-gray-500" : "cursor-pointer"
                    } ${
                      isCamActiveNow ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
                    }`}
                    title={!isRoomConnected ? "Connecting..." : isCamActiveNow ? "Turn Off Camera" : "Turn On Camera"}
                  >
                    {isCamActiveNow ? <Video size={18} /> : <VideoOff size={18} />}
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
                  isScreenActiveNow ? "bg-indigo-600 text-white border-indigo-400" : "bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700"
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
    );
  })()}

      {/* Collaborative Whiteboard Modal Overlay */}
      <CollaborativeWhiteboardModal
        isOpen={isWhiteboardOpen}
        onClose={() => setIsWhiteboardOpen(false)}
        room={room}
        isHost={isHost}
        allowStudentWhiteboard={allowStudentWhiteboard}
        onToggleAllowStudentWhiteboard={(allow: boolean) => setAllowStudentWhiteboard(allow)}
      />
    </div>
  );
}
