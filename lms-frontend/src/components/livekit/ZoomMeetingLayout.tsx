"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Video, Mic, MicOff, VideoOff, MonitorUp, MessageSquare, Hand,
  X, Sparkles, Send, CheckCircle2, ShieldCheck, Users, Radio,
  RefreshCw, FileText, PhoneOff, AlertCircle, Volume2, VolumeX, Wifi, Activity,
  ChevronUp, Smile, Disc, PenTool, Settings, HelpCircle, Layers, Clock
} from "lucide-react";
import api from "@/lib/api";
import { io, Socket } from "socket.io-client";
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
import LiveClassChatDrawer, { ChatMessage } from "./LiveClassChatDrawer";

// Direct Video Stream Renderer Component
function MediaStreamVideo({
  stream,
  muted = true,
  className,
}: {
  stream: MediaStream | null;
  muted?: boolean;
  className?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !stream) return;

    if (el.srcObject !== stream) {
      el.srcObject = stream;
    }

    const tryPlay = () => {
      el.play().catch((err) => {
        console.warn("[MediaStreamVideo Play Notice]", err?.message || err);
      });
    };

    tryPlay();

    const handleLoadedMetadata = () => {
      tryPlay();
    };

    el.addEventListener("loadedmetadata", handleLoadedMetadata);
    stream.addEventListener?.("addtrack", tryPlay);

    return () => {
      el.removeEventListener("loadedmetadata", handleLoadedMetadata);
      stream.removeEventListener?.("addtrack", tryPlay);
    };
  }, [stream]);

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted={muted}
      className={className}
    />
  );
}

interface ZoomMeetingLayoutProps {
  roomName: string;
  isHost: boolean;
  userName: string;
  onClose: () => void;
  inline?: boolean;
}

export default function ZoomMeetingLayout({
  roomName,
  isHost,
  userName,
  onClose,
  inline = false,
}: ZoomMeetingLayoutProps) {
  const room = useRoomContext();
  const { localParticipant, isScreenShareEnabled } = useLocalParticipant();
  const participants = useParticipants();
  const cameraTracks = useTracks(
    [{ source: Track.Source.Camera, withPlaceholder: true }],
    { onlySubscribed: false }
  );
  const connState = useConnectionState();

  // In-flight media toggle guard
  const isTogglingMediaRef = useRef(false);

  // Audio output / Speaker state
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);
  const [localMicEnabled, setLocalMicEnabled] = useState(false);
  const [localCamEnabled, setLocalCamEnabled] = useState(false);
  const localCamEnabledRef = useRef(false);
  const localMicEnabledRef = useRef(false);

  const [mediaErrorMessage, setMediaErrorMessage] = useState<string | null>(null);

  // Local & Remote MediaStreams for real-time WebRTC audio/video
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const remoteStreamRef = useRef<MediaStream | null>(null);

  // Screen Sharing
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [remoteScreenSharing, setRemoteScreenSharing] = useState(false);
  const [remoteScreenSharer, setRemoteScreenSharer] = useState<string>("");
  const localScreenStreamRef = useRef<MediaStream | null>(null);

  // WebRTC Peer-to-Peer & Socket.IO Signaling References
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const signalingSocketRef = useRef<Socket | null>(null);
  const targetSocketIdRef = useRef<string | null>(null);
  const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);
  const videoTransceiverRef = useRef<RTCRtpTransceiver | null>(null);
  const audioTransceiverRef = useRef<RTCRtpTransceiver | null>(null);
  const localMediaPromiseRef = useRef<Promise<MediaStream | null> | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement | null>(null);

  const [isPeerConnected, setIsPeerConnected] = useState(false);
  const [remotePeer, setRemotePeer] = useState<{
    socketId: string;
    identity: string;
    name: string;
    role: string;
    isCameraEnabled: boolean;
    isMicrophoneEnabled: boolean;
    handRaised?: boolean;
  } | null>(null);

  // Participant Identity
  const myIdentity =
    localParticipant?.identity ||
    (isHost
      ? `inst-${(userName || "Host").replace(/\s+/g, "_")}`
      : `stu-${(userName || "Student").replace(/\s+/g, "_")}`);

  const myIdentityRef = useRef(myIdentity);
  useEffect(() => { myIdentityRef.current = myIdentity; }, [myIdentity]);

  const userNameRef = useRef(userName);
  useEffect(() => { userNameRef.current = userName; }, [userName]);

  const isHostRef = useRef(isHost);
  useEffect(() => { isHostRef.current = isHost; }, [isHost]);

  // Control Drawer States
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isParticipantsOpen, setIsParticipantsOpen] = useState(false);
  const [isWhiteboardOpen, setIsWhiteboardOpen] = useState(false);
  const [isReactionsOpen, setIsReactionsOpen] = useState(false);
  const [isDeviceMenuOpen, setIsDeviceMenuOpen] = useState<"mic" | "cam" | null>(null);

  // Floating Reactions
  const [reactions, setReactions] = useState<{ id: string; emoji: string; sender: string; left: number }[]>([]);

  // Status & Timers
  const [handRaised, setHandRaised] = useState(false);
  const [handRaiseNotice, setHandRaiseNotice] = useState<string | null>(null);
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

  // Sync state to refs immediately
  useEffect(() => {
    localCamEnabledRef.current = localCamEnabled;
  }, [localCamEnabled]);

  useEffect(() => {
    localMicEnabledRef.current = localMicEnabled;
  }, [localMicEnabled]);

  // Meeting Duration Timer
  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsElapsed((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Media Devices Enumeration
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

  // Trigger floating reaction
  const spawnReaction = useCallback((emoji: string, sender: string) => {
    const newRx = {
      id: `rx-${Date.now()}-${Math.random()}`,
      emoji,
      sender,
      left: Math.floor(15 + Math.random() * 70),
    };
    setReactions((prev) => [...prev.slice(-8), newRx]);
    setTimeout(() => {
      setReactions((prev) => prev.filter((r) => r.id !== newRx.id));
    }, 3200);
  }, []);

  const spawnReactionRef = useRef(spawnReaction);
  useEffect(() => {
    spawnReactionRef.current = spawnReaction;
  }, [spawnReaction]);

  const isChatOpenRef = useRef(isChatOpen);
  useEffect(() => {
    isChatOpenRef.current = isChatOpen;
  }, [isChatOpen]);

  // Helper to add/replace tracks on RTCPeerConnection
  const updateSenders = useCallback(async (stream: MediaStream) => {
    try {
      const pc = peerConnectionRef.current;
      if (!pc) return;
      const vt = stream.getVideoTracks()[0];
      const at = stream.getAudioTracks()[0];

      const senders = pc.getSenders();
      const videoSender = senders.find((s) => s.track && s.track.kind === "video");
      if (videoSender && vt) {
        await videoSender.replaceTrack(vt);
      } else if (!videoSender && vt) {
        try { pc.addTrack(vt, stream); } catch (_) {}
      }

      const audioSender = senders.find((s) => s.track && s.track.kind === "audio");
      if (audioSender && at) {
        await audioSender.replaceTrack(at);
      } else if (!audioSender && at) {
        try { pc.addTrack(at, stream); } catch (_) {}
      }
    } catch (err) {
      console.warn("[WebRTC Update Senders Notice]:", err);
    }
  }, []);

  // Helper to create and configure RTCPeerConnection
  const createPeerConnection = useCallback((targetSocketId: string) => {
    if (peerConnectionRef.current) {
      const pc = peerConnectionRef.current;
      if (targetSocketIdRef.current === targetSocketId && pc.signalingState !== "closed") {
        console.log(`[WebRTC P2P] Reusing active peer connection for ${targetSocketId} (signalingState: ${pc.signalingState})`);
        return pc;
      }
      console.log("[WebRTC P2P] Resetting peer connection for target:", targetSocketId);
      try {
        pc.close();
      } catch (_) {}
    }

    targetSocketIdRef.current = targetSocketId;
    pendingCandidatesRef.current = [];

    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: "stun:stun.l.google.com:19302" },
        { urls: "stun:stun1.l.google.com:19302" },
        { urls: "stun:stun2.l.google.com:19302" },
        { urls: "stun:global.stun.twilio.com:3478" },
      ],
    });
    peerConnectionRef.current = pc;

    // Attach existing local tracks to peer connection
    const currentStream = localStreamRef.current;
    if (currentStream) {
      currentStream.getTracks().forEach((track) => {
        try {
          pc.addTrack(track, currentStream);
        } catch (_) {}
      });
    }

    pc.onicecandidate = (event) => {
      if (event.candidate && signalingSocketRef.current) {
        signalingSocketRef.current.emit("webrtc-signal", {
          roomName,
          targetSocketId,
          signal: { candidate: event.candidate },
        });
      }
    };

    pc.ontrack = (event) => {
      console.log("[WebRTC P2P] ontrack received:", event.track.kind, event.streams);
      let stream = remoteStreamRef.current;
      if (!stream) {
        stream = (event.streams && event.streams[0]) ? event.streams[0] : new MediaStream();
        remoteStreamRef.current = stream;
      }
      if (!stream.getTracks().includes(event.track)) {
        stream.addTrack(event.track);
      }
      setRemoteStream(new MediaStream(stream.getTracks()));

      event.track.onmute = () => {
        console.log(`[WebRTC P2P] Remote track muted: ${event.track.kind}`);
        if (event.track.kind === "video") {
          setRemotePeer((prev) => prev ? { ...prev, isCameraEnabled: false } : prev);
        } else if (event.track.kind === "audio") {
          setRemotePeer((prev) => prev ? { ...prev, isMicrophoneEnabled: false } : prev);
        }
      };

      event.track.onunmute = () => {
        console.log(`[WebRTC P2P] Remote track unmuted: ${event.track.kind}`);
        if (event.track.kind === "video") {
          setRemotePeer((prev) => prev ? { ...prev, isCameraEnabled: true } : prev);
        } else if (event.track.kind === "audio") {
          setRemotePeer((prev) => prev ? { ...prev, isMicrophoneEnabled: true } : prev);
        }
      };

      setRemotePeer((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          isCameraEnabled: event.track.kind === "video" ? true : prev.isCameraEnabled,
          isMicrophoneEnabled: event.track.kind === "audio" ? true : prev.isMicrophoneEnabled,
        };
      });
    };

    pc.onconnectionstatechange = () => {
      console.log("[WebRTC P2P] ConnectionState:", pc.connectionState);
      if (pc.connectionState === "connected") {
        setIsPeerConnected(true);
      } else if (pc.connectionState === "disconnected" || pc.connectionState === "failed") {
        setIsPeerConnected(false);
      }
    };

    return pc;
  }, [roomName]);

  // Auto-initialize camera and microphone upon entering classroom
  const initUserMedia = useCallback(async () => {
    if (localStreamRef.current && localStreamRef.current.getTracks().some((t) => t.readyState === "live")) {
      return localStreamRef.current;
    }
    console.log("[LiveClass] Requesting local camera & microphone streams...");
    try {
      if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: selectedCamId ? { deviceId: { exact: selectedCamId } } : true,
          audio: selectedMicId ? { deviceId: { exact: selectedMicId } } : true,
        });
        localStreamRef.current = stream;
        setLocalStream(stream);
        setLocalCamEnabled(true);
        setLocalMicEnabled(true);
        localCamEnabledRef.current = true;
        localMicEnabledRef.current = true;
        console.log("[LiveClass] ✅ Local camera and microphone streams active!");

        const pc = peerConnectionRef.current;
        if (pc) {
          stream.getTracks().forEach((track) => {
            const senders = pc.getSenders();
            const existingSender = senders.find((s) => s.track?.kind === track.kind);
            if (existingSender) {
              existingSender.replaceTrack(track).catch(console.warn);
            } else {
              try { pc.addTrack(track, stream); } catch (_) {}
            }
          });
        }

        if (signalingSocketRef.current?.connected) {
          signalingSocketRef.current.emit("webrtc-track-state", {
            roomName,
            identity: myIdentityRef.current,
            isCameraEnabled: true,
            isMicrophoneEnabled: true,
          });
        }
        return stream;
      }
      return null;
    } catch (err: any) {
      console.warn("[LiveClass Media Init Notice]:", err?.message || err);
      try {
        if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
          const micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          localStreamRef.current = micStream;
          setLocalStream(micStream);
          setLocalMicEnabled(true);
          localMicEnabledRef.current = true;

          const pc = peerConnectionRef.current;
          if (pc) {
            micStream.getAudioTracks().forEach((track) => {
              const senders = pc.getSenders();
              const existingSender = senders.find((s) => s.track?.kind === "audio");
              if (existingSender) {
                existingSender.replaceTrack(track).catch(console.warn);
              } else {
                try { pc.addTrack(track, micStream); } catch (_) {}
              }
            });
          }
          return micStream;
        }
      } catch (_) {}
      return null;
    }
  }, [roomName, selectedCamId, selectedMicId]);

  const createPeerConnectionRef = useRef(createPeerConnection);
  useEffect(() => {
    createPeerConnectionRef.current = createPeerConnection;
  }, [createPeerConnection]);

  const initUserMediaRef = useRef(initUserMedia);
  useEffect(() => {
    initUserMediaRef.current = initUserMedia;
  }, [initUserMedia]);

  // Synchronize remote audio stream with dedicated audio element
  useEffect(() => {
    const audioEl = remoteAudioRef.current;
    if (!audioEl) return;
    if (remoteStream && remoteStream.getAudioTracks().length > 0) {
      if (audioEl.srcObject !== remoteStream) {
        audioEl.srcObject = remoteStream;
      }
      audioEl.muted = isSpeakerMuted;
      audioEl.play().catch((err) => {
        console.warn("[Remote Audio Play Notice]:", err?.message || err);
      });
    } else {
      audioEl.srcObject = null;
    }
  }, [remoteStream, isSpeakerMuted]);

  // WebRTC Peer-to-Peer Signaling Connection via Socket.IO
  useEffect(() => {
    let isMounted = true;

    // Start local media acquisition
    localMediaPromiseRef.current = initUserMediaRef.current();

    const rawSocketUrl =
      process.env.NEXT_PUBLIC_SOCKET_URL ||
      (typeof window !== "undefined" && window.location.hostname.endsWith("zerosyntax.in")
        ? "https://api.lms.zerosyntax.in"
        : "http://localhost:5000");
    const cleanSocketUrl = rawSocketUrl.replace(/\/+$/, "").replace(/\/live-broadcast$/, "");

    console.log(`[WebRTC Signaling] Connecting to ${cleanSocketUrl}/live-broadcast for room: ${roomName}...`);
    const socket = io(`${cleanSocketUrl}/live-broadcast`, {
      transports: ["websocket", "polling"],
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });
    signalingSocketRef.current = socket;

    socket.on("connect", async () => {
      if (!isMounted) return;
      console.log("[WebRTC Signaling] Connected with socket ID:", socket.id);
      socket.emit("webrtc-join-room", {
        roomName,
        identity: myIdentityRef.current,
        name: userNameRef.current,
        role: isHostRef.current ? "host" : "student",
      });

      if (localMediaPromiseRef.current) {
        await localMediaPromiseRef.current;
      }
      if (isMounted) {
        socket.emit("webrtc-track-state", {
          roomName,
          identity: myIdentityRef.current,
          isCameraEnabled: localCamEnabledRef.current,
          isMicrophoneEnabled: localMicEnabledRef.current,
        });
      }
    });

    // When another peer joins the room: initiate offer
    socket.on("webrtc-peer-joined", async (data: { socketId: string; identity: string; name?: string; role?: string }) => {
      if (!isMounted) return;
      console.log("[WebRTC Signaling] webrtc-peer-joined received:", data);

      setRemotePeer((prev) => ({
        socketId: data.socketId,
        identity: data.identity,
        name: data.name || (data.role === "host" ? "Instructor" : "Student"),
        role: data.role || "student",
        isCameraEnabled: true,
        isMicrophoneEnabled: true,
      }));

      // Wait for local media to be ready so tracks are present in offer
      if (!localStreamRef.current && localMediaPromiseRef.current) {
        await localMediaPromiseRef.current;
      }
      if (!isMounted) return;

      const pc = createPeerConnectionRef.current(data.socketId);

      // Make sure all local tracks are attached before creating offer
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          const senders = pc.getSenders();
          if (!senders.some((s) => s.track === track)) {
            try { pc.addTrack(track, localStreamRef.current!); } catch (_) {}
          }
        });
      }

      try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);

        socket.emit("webrtc-signal", {
          roomName,
          targetSocketId: data.socketId,
          senderIdentity: myIdentityRef.current,
          senderName: userNameRef.current,
          senderRole: isHostRef.current ? "host" : "student",
          isCameraEnabled: localCamEnabledRef.current,
          isMicrophoneEnabled: localMicEnabledRef.current,
          signal: { type: "offer", sdp: offer.sdp },
        });

        socket.emit("webrtc-track-state", {
          roomName,
          identity: myIdentityRef.current,
          isCameraEnabled: localCamEnabledRef.current,
          isMicrophoneEnabled: localMicEnabledRef.current,
        });
      } catch (err) {
        console.error("[WebRTC Signaling Offer Error]:", err);
      }
    });

    // Signaling messages (Offer / Answer / Candidate / Custom Signals)
    socket.on("webrtc-signal", async (data: any) => {
      if (!isMounted) return;
      const { senderSocketId, signal, senderIdentity, senderName, senderRole } = data;
      if (!signal) return;

      try {
        // 1. Reactions (Emojis)
        if (signal.type === "REACTION") {
          spawnReactionRef.current(signal.emoji, signal.senderName || "Peer");
          return;
        }

        // 2. Hand Raise
        if (signal.type === "HAND_RAISE") {
          setRemotePeer((prev) => (prev ? { ...prev, handRaised: signal.handRaised } : prev));
          if (signal.handRaised) {
            setHandRaiseNotice(`${signal.senderName || "A student"} raised their hand! ✋`);
            setTimeout(() => setHandRaiseNotice(null), 4000);
          }
          return;
        }

        // 3. Screen Share State
        if (signal.type === "SCREEN_SHARE_STATE") {
          setRemoteScreenSharing(signal.isSharing);
          setRemoteScreenSharer(signal.senderName || "Participant");
          return;
        }

        // 4. Chat Message Fallback
        if (signal.type === "CHAT_MESSAGE") {
          const newMsg: ChatMessage = {
            id: `msg-${Date.now()}-${Math.random()}`,
            from: signal.senderName || "Participant",
            role: signal.senderRole,
            text: signal.text,
            time: signal.time || new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            isSelf: false,
          };
          setChatMessages((prev) => [...prev, newMsg]);
          if (!isChatOpenRef.current) {
            setUnreadChatCount((c) => c + 1);
          }
          return;
        }

        // 5. WebRTC Offer
        if (signal.type === "offer") {
          console.log("[WebRTC Signaling] Received offer from:", senderSocketId);

          setRemotePeer((prev) => ({
            socketId: senderSocketId,
            identity: senderIdentity || "remote-peer",
            name: senderName || (senderRole === "host" ? "Instructor" : "Student"),
            role: senderRole || "peer",
            isCameraEnabled: data.isCameraEnabled ?? prev?.isCameraEnabled ?? true,
            isMicrophoneEnabled: data.isMicrophoneEnabled ?? prev?.isMicrophoneEnabled ?? true,
          }));

          // Wait for local media before answering
          if (!localStreamRef.current && localMediaPromiseRef.current) {
            await localMediaPromiseRef.current;
          }
          if (!isMounted) return;

          const pc = createPeerConnectionRef.current(senderSocketId);

          // Attach local tracks before creating answer
          if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach((track) => {
              const senders = pc.getSenders();
              if (!senders.some((s) => s.track === track)) {
                try { pc.addTrack(track, localStreamRef.current!); } catch (_) {}
              }
            });
          }

          await pc.setRemoteDescription(new RTCSessionDescription(signal));

          // Drain queued ICE candidates
          while (pendingCandidatesRef.current.length > 0) {
            const cand = pendingCandidatesRef.current.shift();
            if (cand) {
              try { await pc.addIceCandidate(new RTCIceCandidate(cand)); } catch (_) {}
            }
          }

          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);

          socket.emit("webrtc-signal", {
            roomName,
            targetSocketId: senderSocketId,
            senderIdentity: myIdentityRef.current,
            senderName: userNameRef.current,
            senderRole: isHostRef.current ? "host" : "student",
            isCameraEnabled: localCamEnabledRef.current,
            isMicrophoneEnabled: localMicEnabledRef.current,
            signal: { type: "answer", sdp: answer.sdp },
          });

          socket.emit("webrtc-track-state", {
            roomName,
            identity: myIdentityRef.current,
            isCameraEnabled: localCamEnabledRef.current,
            isMicrophoneEnabled: localMicEnabledRef.current,
          });
        }
        // 6. WebRTC Answer
        else if (signal.type === "answer") {
          console.log("[WebRTC Signaling] Received answer from:", senderSocketId);
          const pc = peerConnectionRef.current;
          if (pc && pc.signalingState === "have-local-offer") {
            await pc.setRemoteDescription(new RTCSessionDescription(signal));
            while (pendingCandidatesRef.current.length > 0) {
              const cand = pendingCandidatesRef.current.shift();
              if (cand) {
                try { await pc.addIceCandidate(new RTCIceCandidate(cand)); } catch (_) {}
              }
            }
          }
        }
        // 7. ICE Candidate
        else if (signal.candidate) {
          const pc = peerConnectionRef.current;
          if (pc && pc.remoteDescription && pc.remoteDescription.type) {
            try { await pc.addIceCandidate(new RTCIceCandidate(signal.candidate)); } catch (_) {}
          } else {
            pendingCandidatesRef.current.push(signal.candidate);
          }
        }
      } catch (err) {
        console.error("[WebRTC Signal Processing Error]:", err);
      }
    });

    // Chat Message from Gateway
    socket.on("room-chat-message", (data: any) => {
      if (!data?.message) return;
      const newMsg: ChatMessage = {
        id: `msg-${Date.now()}-${Math.random()}`,
        from: data.from || "Participant",
        role: data.role,
        text: data.message,
        time: new Date(data.timestamp || Date.now()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        isSelf: data.from === userNameRef.current,
      };
      setChatMessages((prev) => {
        if (newMsg.isSelf && prev.some((m) => m.text === newMsg.text && Math.abs(Date.now() - (data.timestamp || 0)) < 2000)) {
          return prev;
        }
        return [...prev, newMsg];
      });
      if (!isChatOpenRef.current && !newMsg.isSelf) {
        setUnreadChatCount((c) => c + 1);
      }
    });

    socket.on("webrtc-track-state", (data: any) => {
      console.log("[WebRTC Signaling] Track state update:", data);
      setRemotePeer((prev) => {
        if (!prev) {
          return {
            socketId: "",
            identity: data.identity,
            name: data.identity?.startsWith("inst-") ? "Instructor" : "Student",
            role: data.identity?.startsWith("inst-") ? "host" : "student",
            isCameraEnabled: data.isCameraEnabled,
            isMicrophoneEnabled: data.isMicrophoneEnabled,
          };
        }
        return {
          ...prev,
          isCameraEnabled: data.isCameraEnabled,
          isMicrophoneEnabled: data.isMicrophoneEnabled,
        };
      });
    });

    socket.on("webrtc-peer-left", (data: any) => {
      console.log("[WebRTC Signaling] Peer left:", data);
      setRemotePeer(null);
      setRemoteStream(null);
      if (remoteStreamRef.current) {
        remoteStreamRef.current.getTracks().forEach((t) => t.stop());
        remoteStreamRef.current = null;
      }
      setIsPeerConnected(false);
      setRemoteScreenSharing(false);
    });

    return () => {
      isMounted = false;
      if (socket) {
        socket.emit("webrtc-leave-room", { roomName, identity: myIdentityRef.current });
        socket.disconnect();
      }
      if (peerConnectionRef.current) {
        try { peerConnectionRef.current.close(); } catch (_) {}
        peerConnectionRef.current = null;
      }
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
        localStreamRef.current = null;
      }
      if (remoteStreamRef.current) {
        remoteStreamRef.current.getTracks().forEach((t) => t.stop());
        remoteStreamRef.current = null;
      }
      localMediaPromiseRef.current = null;
    };
  }, [roomName]);

  // Safe Camera Toggle
  const handleToggleCam = async () => {
    if (isTogglingMediaRef.current) return;
    isTogglingMediaRef.current = true;
    setMediaErrorMessage(null);

    try {
      const targetState = !localCamEnabled;
      console.log(`[Camera Toggle] Setting camera enabled: ${targetState}`);

      let stream = localStreamRef.current;
      if (targetState) {
        if (!stream || stream.getVideoTracks().length === 0) {
          console.log("[Camera Toggle] Acquiring video track...");
          const newStream = await navigator.mediaDevices.getUserMedia({
            video: selectedCamId ? { deviceId: { exact: selectedCamId } } : true,
            audio: false,
          });
          if (stream) {
            newStream.getVideoTracks().forEach((vt) => stream!.addTrack(vt));
          } else {
            stream = newStream;
          }
        } else {
          stream.getVideoTracks().forEach((vt) => {
            vt.enabled = true;
          });
        }

        localStreamRef.current = stream;
        setLocalStream(new MediaStream(stream.getTracks()));
        setLocalCamEnabled(true);
        localCamEnabledRef.current = true;

        updateSenders(stream);

        if (signalingSocketRef.current?.connected) {
          signalingSocketRef.current.emit("webrtc-track-state", {
            roomName,
            identity: myIdentityRef.current,
            isCameraEnabled: true,
            isMicrophoneEnabled: localMicEnabledRef.current,
          });
        }

        if (room?.localParticipant && isConnected) {
          try {
            await room.localParticipant.setCameraEnabled(true);
          } catch (_) {}
        }
      } else {
        if (localStreamRef.current) {
          localStreamRef.current.getVideoTracks().forEach((vt) => {
            vt.enabled = false;
          });
        }
        setLocalStream(stream ? new MediaStream(stream.getTracks()) : null);
        setLocalCamEnabled(false);
        localCamEnabledRef.current = false;

        if (signalingSocketRef.current?.connected) {
          signalingSocketRef.current.emit("webrtc-track-state", {
            roomName,
            identity: myIdentityRef.current,
            isCameraEnabled: false,
            isMicrophoneEnabled: localMicEnabledRef.current,
          });
        }

        if (room?.localParticipant && isConnected) {
          try {
            await room.localParticipant.setCameraEnabled(false);
          } catch (_) {}
        }
      }
    } catch (err: any) {
      const msg = err?.message || String(err || "");
      console.error("[Camera Toggle Error]:", err);
      if (err?.name === "NotAllowedError" || msg.toLowerCase().includes("permission") || msg.toLowerCase().includes("denied")) {
        setMediaErrorMessage("Camera permission denied. Please allow camera access in browser address bar (lock icon).");
      } else if (err?.name === "NotFoundError" || msg.toLowerCase().includes("not found")) {
        setMediaErrorMessage("No camera detected. Please connect a webcam.");
      } else {
        setMediaErrorMessage("Unable to access camera: " + msg);
      }
    } finally {
      isTogglingMediaRef.current = false;
    }
  };

  // Safe Microphone Toggle
  const handleToggleMic = async () => {
    if (isTogglingMediaRef.current) return;
    isTogglingMediaRef.current = true;
    setMediaErrorMessage(null);

    try {
      const targetState = !localMicEnabled;
      console.log(`[Microphone Toggle] Setting microphone enabled: ${targetState}`);

      let stream = localStreamRef.current;
      if (targetState) {
        if (!stream || stream.getAudioTracks().length === 0) {
          console.log("[Microphone Toggle] Acquiring audio track...");
          const newStream = await navigator.mediaDevices.getUserMedia({
            audio: selectedMicId ? { deviceId: { exact: selectedMicId } } : true,
            video: false,
          });
          if (stream) {
            newStream.getAudioTracks().forEach((at) => stream!.addTrack(at));
          } else {
            stream = newStream;
          }
        } else {
          stream.getAudioTracks().forEach((at) => {
            at.enabled = true;
          });
        }

        localStreamRef.current = stream;
        setLocalStream(new MediaStream(stream.getTracks()));
        setLocalMicEnabled(true);
        localMicEnabledRef.current = true;

        updateSenders(stream);

        if (signalingSocketRef.current?.connected) {
          signalingSocketRef.current.emit("webrtc-track-state", {
            roomName,
            identity: myIdentityRef.current,
            isCameraEnabled: localCamEnabledRef.current,
            isMicrophoneEnabled: true,
          });
        }

        if (room?.localParticipant && isConnected) {
          try {
            await room.localParticipant.setMicrophoneEnabled(true);
          } catch (_) {}
        }
      } else {
        if (localStreamRef.current) {
          localStreamRef.current.getAudioTracks().forEach((at) => {
            at.enabled = false;
          });
        }
        setLocalStream(stream ? new MediaStream(stream.getTracks()) : null);
        setLocalMicEnabled(false);
        localMicEnabledRef.current = false;

        if (signalingSocketRef.current?.connected) {
          signalingSocketRef.current.emit("webrtc-track-state", {
            roomName,
            identity: myIdentityRef.current,
            isCameraEnabled: localCamEnabledRef.current,
            isMicrophoneEnabled: false,
          });
        }

        if (room?.localParticipant && isConnected) {
          try {
            await room.localParticipant.setMicrophoneEnabled(false);
          } catch (_) {}
        }
      }
    } catch (err: any) {
      const msg = err?.message || String(err || "");
      console.error("[Microphone Toggle Error]:", err);
      if (err?.name === "NotAllowedError" || msg.toLowerCase().includes("permission") || msg.toLowerCase().includes("denied")) {
        setMediaErrorMessage("Microphone permission denied. Please allow microphone access in browser address bar (lock icon).");
      } else if (err?.name === "NotFoundError" || msg.toLowerCase().includes("not found")) {
        setMediaErrorMessage("No microphone detected.");
      } else {
        setMediaErrorMessage("Unable to access microphone: " + msg);
      }
    } finally {
      isTogglingMediaRef.current = false;
    }
  };

  const handleToggleSpeaker = () => {
    const nextMuted = !isSpeakerMuted;
    setIsSpeakerMuted(nextMuted);
    console.log(`[Speaker Output Toggle] Setting incoming audio muted: ${nextMuted}`);
    if (typeof document !== "undefined") {
      const audioElements = document.querySelectorAll("audio");
      audioElements.forEach((el) => {
        el.muted = nextMuted;
      });
    }
  };

  // Screen Share Toggle
  const stopScreenShare = () => {
    if (localScreenStreamRef.current) {
      localScreenStreamRef.current.getTracks().forEach((t) => t.stop());
      localScreenStreamRef.current = null;
    }
    setIsScreenSharing(false);

    // Revert video sender back to local camera track
    if (localStreamRef.current) {
      updateSenders(localStreamRef.current);
    }

    if (signalingSocketRef.current) {
      signalingSocketRef.current.emit("webrtc-signal", {
        roomName,
        signal: {
          type: "SCREEN_SHARE_STATE",
          isSharing: false,
          senderName: userName,
        },
      });
    }
  };

  const handleToggleScreenShare = async () => {
    if (isTogglingMediaRef.current) return;
    isTogglingMediaRef.current = true;

    try {
      if (isScreenSharing) {
        stopScreenShare();
      } else {
        if (typeof navigator !== "undefined" && navigator.mediaDevices?.getDisplayMedia) {
          const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
          localScreenStreamRef.current = screenStream;
          setIsScreenSharing(true);

          const screenTrack = screenStream.getVideoTracks()[0];
          if (videoTransceiverRef.current?.sender && screenTrack) {
            await videoTransceiverRef.current.sender.replaceTrack(screenTrack);
          }

          if (signalingSocketRef.current) {
            signalingSocketRef.current.emit("webrtc-signal", {
              roomName,
              signal: {
                type: "SCREEN_SHARE_STATE",
                isSharing: true,
                senderName: userName,
              },
            });
          }

          screenTrack.onended = () => {
            stopScreenShare();
          };
        }
      }
    } catch (err: any) {
      console.warn("[ScreenShare Notice]:", err);
    } finally {
      isTogglingMediaRef.current = false;
    }
  };

  // Send Reaction (Emoji)
  const sendReaction = (emoji: string) => {
    setIsReactionsOpen(false);
    spawnReaction(emoji, "You");

    if (signalingSocketRef.current) {
      signalingSocketRef.current.emit("webrtc-signal", {
        roomName,
        signal: {
          type: "REACTION",
          emoji,
          senderName: userName,
        },
      });
    }
  };

  // Send Chat Message
  const handleSendMessage = (text: string) => {
    const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random()}`,
      from: userName,
      role: isHost ? "host" : "student",
      text,
      time: timeStr,
      isSelf: true,
    };
    setChatMessages((prev) => [...prev, newMsg]);

    if (signalingSocketRef.current) {
      signalingSocketRef.current.emit("room-chat-send", {
        roomName,
        senderName: userName,
        senderRole: isHost ? "host" : "student",
        message: text,
      });

      signalingSocketRef.current.emit("webrtc-signal", {
        roomName,
        signal: {
          type: "CHAT_MESSAGE",
          text,
          senderName: userName,
          senderRole: isHost ? "host" : "student",
          time: timeStr,
        },
      });
    }
  };

  // Raise Hand Toggle
  const handleToggleHandRaise = () => {
    const nextHand = !handRaised;
    setHandRaised(nextHand);

    if (signalingSocketRef.current) {
      signalingSocketRef.current.emit("webrtc-signal", {
        roomName,
        signal: {
          type: "HAND_RAISE",
          identity: myIdentity,
          senderName: userName,
          handRaised: nextHand,
        },
      });
    }
  };

  const handleSwitchMic = async (deviceId: string) => {
    setSelectedMicId(deviceId);
    setIsDeviceMenuOpen(null);
    try {
      const newStream = await navigator.mediaDevices.getUserMedia({
        audio: { deviceId: { exact: deviceId } },
      });
      const newTrack = newStream.getAudioTracks()[0];
      if (newTrack && localStreamRef.current) {
        localStreamRef.current.getAudioTracks().forEach((t) => t.stop());
        const oldTrack = localStreamRef.current.getAudioTracks()[0];
        if (oldTrack) localStreamRef.current.removeTrack(oldTrack);
        localStreamRef.current.addTrack(newTrack);
        updateSenders(localStreamRef.current);
      }
    } catch (err) {
      console.warn("Failed to switch microphone:", err);
    }
  };

  const handleSwitchCam = async (deviceId: string) => {
    setSelectedCamId(deviceId);
    setIsDeviceMenuOpen(null);
    try {
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { deviceId: { exact: deviceId } },
      });
      const newTrack = newStream.getVideoTracks()[0];
      if (newTrack && localStreamRef.current) {
        localStreamRef.current.getVideoTracks().forEach((t) => t.stop());
        const oldTrack = localStreamRef.current.getVideoTracks()[0];
        if (oldTrack) localStreamRef.current.removeTrack(oldTrack);
        localStreamRef.current.addTrack(newTrack);
        setLocalStream(new MediaStream(localStreamRef.current.getTracks()));
        updateSenders(localStreamRef.current);
      }
    } catch (err) {
      console.warn("Failed to switch camera:", err);
    }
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

  const formatTimer = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    if (hrs > 0) {
      return `${hrs.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Participant List Resolution
  const localParticipantItem = {
    identity: myIdentity,
    name: userName || (isHost ? "Teacher One" : "Student One"),
    isLocal: true,
    isCameraEnabled: localCamEnabled,
    isMicrophoneEnabled: localMicEnabled,
    isHost: isHost,
    isSpeaking: false,
    handRaised: handRaised,
    sid: "local",
    stream: localStream,
  };

  const remoteParticipantsList: any[] = [];

  // Check LiveKit remote participants first
  if (participants && participants.length > 0) {
    participants.forEach((p: any) => {
      if (p.isLocal || p.identity === localParticipant?.identity) return;
      remoteParticipantsList.push({
        identity: p.identity,
        name: p.name,
        isLocal: false,
        isCameraEnabled: Boolean(p.isCameraEnabled) || Boolean(remotePeer?.isCameraEnabled),
        isMicrophoneEnabled: Boolean(p.isMicrophoneEnabled) || Boolean(remotePeer?.isMicrophoneEnabled),
        isHost: Boolean(p.identity?.startsWith("inst-")),
        isSpeaking: Boolean(p.isSpeaking),
        sid: p.sid || p.identity,
        isLiveKit: true,
        stream: remoteStream,
      });
    });
  }

  // If no LiveKit remote participants, use WebRTC peer if connected
  if (remoteParticipantsList.length === 0 && remotePeer) {
    remoteParticipantsList.push({
      identity: remotePeer.identity,
      name: remotePeer.name,
      isLocal: false,
      isCameraEnabled: remotePeer.isCameraEnabled,
      isMicrophoneEnabled: remotePeer.isMicrophoneEnabled,
      isHost: remotePeer.role === "host" || remotePeer.identity?.startsWith("inst-"),
      isSpeaking: false,
      handRaised: remotePeer.handRaised,
      sid: remotePeer.socketId || "peer-socket",
      stream: remoteStream,
      isWebRtc: true,
    });
  }

  // If still no remote participant, show waiting tile
  if (remoteParticipantsList.length === 0) {
    remoteParticipantsList.push({
      identity: isHost ? "waiting-student" : "waiting-teacher",
      name: isHost ? "Waiting for Student..." : "Connecting to Teacher...",
      isLocal: false,
      isCameraEnabled: false,
      isMicrophoneEnabled: false,
      isHost: !isHost,
      isSpeaking: false,
      sid: "waiting",
      isWaiting: true,
    });
  }

  const allDisplayParticipants = [localParticipantItem, ...remoteParticipantsList].sort((a, b) => {
    if (a.isHost && !b.isHost) return -1;
    if (!a.isHost && b.isHost) return 1;
    return 0;
  });

  const isAnyConnected = isConnected || isPeerConnected || Boolean(remotePeer) || Boolean(localStream);
  const showScreenShareStage = isScreenSharing || remoteScreenSharing;
  const activeScreenStream = isScreenSharing ? localScreenStreamRef.current : remoteStream;

  return (
    <div
      onClick={() => {
        if (remoteAudioRef.current && remoteAudioRef.current.paused) {
          remoteAudioRef.current.play().catch(() => {});
        }
      }}
      className={`${inline ? "w-full h-full relative rounded-2xl overflow-hidden min-h-[380px]" : "fixed inset-0 z-50"} bg-gray-950 text-white flex flex-col font-sans overflow-hidden select-none`}
    >
      {/* Background Remote Audio Player */}
      <audio
        ref={remoteAudioRef}
        autoPlay
        playsInline
        className="hidden"
      />

      {/* Floating Emojis Overlay */}
      <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden">
        {reactions.map((r) => (
          <div
            key={r.id}
            style={{ left: `${r.left}%` }}
            className="absolute bottom-20 animate-bounce text-4xl drop-shadow-2xl transition-all duration-1000 transform -translate-y-20 opacity-90 flex flex-col items-center"
          >
            <span>{r.emoji}</span>
            <span className="text-[10px] font-bold text-white bg-black/70 px-2 py-0.5 rounded-full mt-1 border border-white/20">
              {r.sender}
            </span>
          </div>
        ))}
      </div>

      {/* Hand Raise Toast Alert */}
      {handRaiseNotice && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-50 bg-yellow-500 text-gray-950 font-black px-4 py-2 rounded-2xl shadow-2xl flex items-center gap-2 animate-bounce border-2 border-yellow-300 text-xs">
          <Hand size={16} />
          <span>{handRaiseNotice}</span>
        </div>
      )}

      {/* Media Error Message Banner */}
      {mediaErrorMessage && (
        <div className="bg-red-950/95 border-b border-red-500/50 px-4 py-2 flex items-center justify-between text-xs text-red-200 z-30 shadow-lg">
          <div className="flex items-center gap-2">
            <AlertCircle size={15} className="text-red-400 shrink-0 animate-pulse" />
            <span>{mediaErrorMessage}</span>
          </div>
          <button
            onClick={() => setMediaErrorMessage(null)}
            className="text-red-400 hover:text-white p-1 rounded-lg hover:bg-red-900/50 cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* Top Meeting Header Bar */}
      <div className="h-11 bg-gray-900 border-b border-gray-800 px-4 flex justify-between items-center z-20 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${isAnyConnected ? "bg-emerald-500 animate-pulse" : "bg-amber-500 animate-ping"}`} />
            <h2 className="font-extrabold text-xs sm:text-sm flex items-center gap-1.5 truncate max-w-[200px] sm:max-w-none">
              <Video size={16} className="text-emerald-400 shrink-0" /> <span className="text-white truncate">{roomName}</span>
            </h2>
          </div>

          <div className="h-3.5 w-px bg-gray-700 hidden sm:block" />

          <div className="flex items-center gap-2 text-[11px] font-mono text-gray-300">
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-gray-800 text-gray-300">
              ⏱️ {formatTimer(secondsElapsed)}
            </span>
            <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full font-bold ${
              isAnyConnected
                ? "bg-emerald-950 border border-emerald-500/40 text-emerald-400"
                : "bg-amber-950 border border-amber-500/40 text-amber-400 animate-pulse"
            }`}>
              <Wifi size={11} /> {isAnyConnected ? "HD Active" : "Connecting..."}
            </span>
            {isRecording && (
              <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-950 border border-red-500/50 text-red-400 font-bold animate-pulse">
                <Disc size={11} className="animate-spin" /> REC
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isHost && (
            <>
              <button
                onClick={handleExtendSession}
                disabled={extending}
                className="px-2.5 py-1 bg-amber-600/90 hover:bg-amber-600 text-white rounded-lg text-xs font-bold transition-all shadow flex items-center gap-1 cursor-pointer disabled:opacity-50"
                title="Extend live class duration by 15 minutes"
              >
                <Clock size={13} /> {extending ? "..." : "+15m"}
              </button>
              <button
                onClick={handleEndClass}
                disabled={ending}
                className="px-2.5 py-1 bg-red-700 hover:bg-red-800 text-white rounded-lg text-xs font-black transition-all shadow flex items-center gap-1 cursor-pointer disabled:opacity-50"
                title="End live class for all participants"
              >
                <PhoneOff size={13} /> {ending ? "Ending..." : "End for All"}
              </button>
            </>
          )}
          <button
            onClick={() => setIsWhiteboardOpen(true)}
            className="px-2.5 py-1 bg-indigo-600/90 hover:bg-indigo-600 text-white rounded-lg text-xs font-bold transition-all shadow flex items-center gap-1 cursor-pointer"
          >
            <PenTool size={13} /> Whiteboard
          </button>
          <button
            onClick={onClose}
            className="px-3 py-1 bg-gray-800 hover:bg-gray-700 text-white font-bold text-xs rounded-lg shadow transition-all cursor-pointer flex items-center gap-1 border border-gray-700"
          >
            <PhoneOff size={13} /> Leave
          </button>
        </div>
      </div>

      {/* Main Video Workspace & Side Drawers */}
      <div className="flex-1 flex overflow-hidden relative min-h-0">
        {/* Main Video Stage */}
        <div className="flex-1 bg-gray-950 p-2.5 sm:p-3 flex flex-col gap-2.5 overflow-y-auto relative min-h-0">
          {/* Prominent Screen Share Canvas */}
          {showScreenShareStage && (
            <div className="bg-gray-900 border-2 border-indigo-500/60 rounded-2xl overflow-hidden relative shadow-xl min-h-[200px] flex-1 flex flex-col justify-between p-3">
              <div className="flex justify-between items-center z-10">
                <span className="px-2.5 py-0.5 bg-indigo-600 text-white rounded-full text-[11px] font-black flex items-center gap-1 shadow-md">
                  <MonitorUp size={12} /> {isScreenSharing ? "Your Screen Share" : `${remoteScreenSharer || "Participant"}'s Screen`}
                </span>
                {isScreenSharing && (
                  <button
                    onClick={stopScreenShare}
                    className="px-2 py-0.5 bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold rounded-lg cursor-pointer transition-colors shadow"
                  >
                    Stop Sharing
                  </button>
                )}
              </div>
              <div className="absolute inset-0 z-0 bg-black flex items-center justify-center">
                <MediaStreamVideo stream={activeScreenStream} muted={isScreenSharing} className="w-full h-full object-contain" />
              </div>
            </div>
          )}

          {/* Participant Camera Video Canvas Grid */}
          <div className={`flex-1 grid gap-2.5 min-h-0 ${showScreenShareStage ? "grid-cols-2 sm:grid-cols-3 max-h-[140px]" : "grid-cols-1 sm:grid-cols-2"}`}>
            {allDisplayParticipants.map((p: any) => {
              if (!p || !p.identity) return null;

              const isLocal = p.isLocal;
              const hasRemoteVideo = !isLocal && Boolean(
                remoteStream &&
                remoteStream.getVideoTracks().length > 0 &&
                remoteStream.getVideoTracks().some((t) => t.readyState === "live" && t.enabled !== false)
              );
              const isParticipantCameraOn = isLocal
                ? localCamEnabled
                : (p.isCameraEnabled === false ? false : (Boolean(p.isCameraEnabled) || hasRemoteVideo));

              const hasRemoteAudio = !isLocal && Boolean(
                remoteStream &&
                remoteStream.getAudioTracks().length > 0 &&
                remoteStream.getAudioTracks().some((t) => t.readyState === "live" && t.enabled !== false)
              );
              const isParticipantMicOn = isLocal
                ? localMicEnabled
                : (p.isMicrophoneEnabled === false ? false : (Boolean(p.isMicrophoneEnabled) || hasRemoteAudio));

              const participantIdentity: string = p.identity || "";
              const isParticipantHost = isLocal ? isHost : (p.isHost || participantIdentity.startsWith("inst-"));
              const roleLabel = isParticipantHost ? "Instructor" : "Student";
              const roleBadgeClass = isParticipantHost
                ? "bg-amber-950/90 border border-amber-500/50 text-amber-300"
                : "bg-indigo-950/90 border border-indigo-500/40 text-indigo-300";

              let displayName = p.name;
              if (!displayName || displayName === "Participant" || displayName === "Guest" || displayName === "Unknown") {
                if (isParticipantHost) {
                  displayName = "Teacher One";
                } else {
                  displayName = "Student One";
                }
              }
              const avatarInitial = (displayName?.[0] || (isParticipantHost ? "T" : "S")).toUpperCase();
              const participantSid: string = p.sid || "local";
              const tileKey = `${participantIdentity}_${participantSid}`;

              const trackRef = cameraTracks.find((t: any) => t.participant?.identity === participantIdentity);

              return (
                <div
                  key={tileKey}
                  className={`bg-gray-900 border-2 ${
                    p.handRaised
                      ? "border-yellow-400 ring-2 ring-yellow-400/40"
                      : p.isSpeaking
                      ? "border-emerald-400 ring-2 ring-emerald-500/30"
                      : isParticipantHost
                      ? "border-amber-500/40"
                      : "border-gray-800"
                  } rounded-2xl overflow-hidden relative shadow-lg flex flex-col justify-between p-3 min-h-[140px] transition-all`}
                >
                  {/* Top Tile Badge: Name + Role + Hand Raised */}
                  <div className="flex justify-between items-center z-10 gap-2">
                    <span className="px-2.5 py-0.5 bg-black/70 backdrop-blur-md rounded-full text-[10px] font-bold text-white flex items-center gap-1 truncate max-w-[65%]">
                      {displayName}
                      {isLocal && <span className="text-emerald-400 font-black"> (You)</span>}
                      {p.isSpeaking && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping flex-shrink-0" />}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {p.handRaised && (
                        <span className="text-[9px] px-2 py-0.5 rounded-full font-black bg-yellow-500 text-gray-950 border border-yellow-300 animate-pulse flex items-center gap-1">
                          ✋ Hand Raised
                        </span>
                      )}
                      {!p.isWaiting && (
                        <span className={`text-[9px] px-2 py-0.5 rounded-full font-black flex items-center gap-1 ${roleBadgeClass}`}>
                          {roleLabel}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Video Track or Initial Avatar */}
                  {(() => {
                    if (p.isWaiting) {
                      return (
                        <div className="absolute inset-0 z-0 bg-gradient-to-b from-gray-900 via-gray-950 to-black flex flex-col items-center justify-center space-y-2 p-4 text-center">
                          <Clock size={30} className="text-amber-400 animate-pulse" />
                          <p className="text-xs font-bold text-gray-200">{p.name}</p>
                          <p className="text-[10px] text-gray-400 leading-tight">Session is live. Participant stream will appear here upon joining.</p>
                        </div>
                      );
                    }

                    if (isParticipantCameraOn) {
                      // 1. Local participant webcam feed
                      if (isLocal && localStream && localStream.getVideoTracks().some((t) => t.enabled)) {
                        return (
                          <div className="absolute inset-0 z-0 bg-black flex items-center justify-center">
                            <MediaStreamVideo stream={localStream} muted={true} className="w-full h-full object-cover" />
                          </div>
                        );
                      }

                      // 2. Remote WebRTC peer webcam feed
                      if (!isLocal && remoteStream && remoteStream.getVideoTracks().length > 0) {
                        return (
                          <div className="absolute inset-0 z-0 bg-black flex items-center justify-center">
                            <MediaStreamVideo stream={remoteStream} muted={true} className="w-full h-full object-cover" />
                          </div>
                        );
                      }

                      // 3. LiveKit track if available
                      if (trackRef) {
                        return (
                          <div className="absolute inset-0 z-0 bg-black flex items-center justify-center">
                            <VideoTrack trackRef={trackRef as any} className="w-full h-full object-cover" />
                          </div>
                        );
                      }
                    }

                    return (
                      <div className="absolute inset-0 z-0 bg-gradient-to-b from-gray-900 via-gray-950 to-black flex flex-col items-center justify-center space-y-1.5">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-black text-xl text-white shadow-md border-2 ${
                          isParticipantHost
                            ? "bg-gradient-to-tr from-amber-600 to-orange-500 border-amber-400/40"
                            : "bg-gradient-to-tr from-indigo-600 to-purple-600 border-indigo-400/40"
                        }`}>
                          {avatarInitial}
                        </div>
                        <span className="text-[10px] text-gray-400 font-semibold">{isParticipantCameraOn ? "Starting camera..." : "Camera off"}</span>
                      </div>
                    );
                  })()}

                  {/* Bottom Tile Controls: Mic + Camera status */}
                  {!p.isWaiting && (
                    <div className="relative z-10 flex justify-between items-center text-[10px] pt-1">
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded flex items-center gap-1 ${
                        isParticipantMicOn
                          ? "bg-emerald-950/90 border border-emerald-500/40 text-emerald-300"
                          : "bg-red-950/80 border border-red-500/30 text-red-400"
                      }`}>
                        {isParticipantMicOn ? (
                          <><Mic size={10} className="text-emerald-400 animate-pulse" /> Mic Active</>
                        ) : (
                          <><MicOff size={10} className="text-red-400" /> Muted</>
                        )}
                      </span>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded flex items-center gap-1 ${
                        isParticipantCameraOn 
                          ? "bg-emerald-950/90 border border-emerald-500/40 text-emerald-300" 
                          : "bg-gray-800 border border-gray-700 text-gray-400"
                      }`}>
                        {isParticipantCameraOn ? (
                          <><Video size={10} className="text-emerald-400" /> Cam ON</>
                        ) : (
                          <><VideoOff size={10} className="text-gray-400" /> Cam OFF</>
                        )}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Drawers */}
        <ParticipantManagementDrawer
          isOpen={isParticipantsOpen}
          onClose={() => setIsParticipantsOpen(false)}
          isHost={isHost}
          participants={allDisplayParticipants as any}
        />

        <LiveClassChatDrawer
          isOpen={isChatOpen}
          onClose={() => setIsChatOpen(false)}
          roomName={roomName}
          userName={userName}
          isHost={isHost}
          messages={chatMessages}
          onSendMessage={handleSendMessage}
        />
      </div>

      {/* Bottom Zoom Control Toolbar */}
      {(() => {
        const isMicActiveNow = localMicEnabled;
        const isCamActiveNow = localCamEnabled;
        const isScreenActiveNow = isScreenSharing;

        return (
          <div className="h-14 bg-gray-900/95 border-t border-gray-800 px-4 flex items-center justify-between z-40 backdrop-blur-lg flex-shrink-0">
            {/* Left Toolbar Controls (Mic / Cam with selector menus) */}
            <div className="flex items-center gap-2">
              {/* Mic */}
              <div className="relative">
                <div className="flex items-center bg-gray-800 rounded-xl overflow-hidden border border-gray-700">
                  <button
                    onClick={handleToggleMic}
                    className={`p-2 font-bold transition-all cursor-pointer ${
                      isMicActiveNow ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
                    }`}
                    title={isMicActiveNow ? "Mute Mic" : "Unmute Mic"}
                  >
                    {isMicActiveNow ? <Mic size={16} /> : <MicOff size={16} />}
                  </button>
                  <button
                    onClick={() => setIsDeviceMenuOpen(isDeviceMenuOpen === "mic" ? null : "mic")}
                    className="p-2 text-gray-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <ChevronUp size={12} />
                  </button>
                </div>

                {/* Mic Device Selector Dropdown */}
                {isDeviceMenuOpen === "mic" && (
                  <div className="absolute bottom-14 left-0 bg-gray-900 border border-gray-700 rounded-xl p-2 w-60 shadow-2xl space-y-1 text-xs z-50">
                    <p className="px-2 py-1 font-bold text-gray-400 text-[10px] uppercase">Select Microphone</p>
                    {audioDevices.map((d) => (
                      <button
                        key={d.deviceId}
                        onClick={() => handleSwitchMic(d.deviceId)}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-gray-800 text-gray-200 truncate text-xs cursor-pointer"
                      >
                        {d.label || `Microphone (${d.deviceId.substring(0, 5)})`}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Cam */}
              <div className="relative">
                <div className="flex items-center bg-gray-800 rounded-xl overflow-hidden border border-gray-700">
                  <button
                    onClick={handleToggleCam}
                    className={`p-2 font-bold transition-all cursor-pointer ${
                      isCamActiveNow ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
                    }`}
                    title={isCamActiveNow ? "Turn Off Camera" : "Turn On Camera"}
                  >
                    {isCamActiveNow ? <Video size={16} /> : <VideoOff size={16} />}
                  </button>
                  <button
                    onClick={() => setIsDeviceMenuOpen(isDeviceMenuOpen === "cam" ? null : "cam")}
                    className="p-2 text-gray-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <ChevronUp size={12} />
                  </button>
                </div>

                {/* Cam Device Selector Dropdown */}
                {isDeviceMenuOpen === "cam" && (
                  <div className="absolute bottom-14 left-0 bg-gray-900 border border-gray-700 rounded-xl p-2 w-60 shadow-2xl space-y-1 text-xs z-50">
                    <p className="px-2 py-1 font-bold text-gray-400 text-[10px] uppercase">Select Camera</p>
                    {videoDevices.map((d) => (
                      <button
                        key={d.deviceId}
                        onClick={() => handleSwitchCam(d.deviceId)}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-gray-800 text-gray-200 truncate text-xs cursor-pointer"
                      >
                        {d.label || `Camera (${d.deviceId.substring(0, 5)})`}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Speaker / Received Audio Control */}
              <div className="relative">
                <button
                  onClick={handleToggleSpeaker}
                  className={`p-2 rounded-xl border font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    !isSpeakerMuted
                      ? "bg-gray-800 text-gray-200 border-gray-700 hover:bg-gray-700 hover:text-white"
                      : "bg-amber-950/90 text-amber-300 border-amber-600/70 hover:bg-amber-900"
                  }`}
                  title={!isSpeakerMuted ? "Speaker Active: Click to mute incoming audio" : "Speaker Muted: Click to unmute incoming audio"}
                >
                  {!isSpeakerMuted ? <Volume2 size={16} className="text-emerald-400" /> : <VolumeX size={16} className="text-amber-400" />}
                </button>
              </div>
            </div>

            {/* Center Control Group */}
            <div className="flex items-center gap-2">
              <button
                onClick={handleToggleScreenShare}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                  isScreenActiveNow ? "bg-indigo-600 text-white border-indigo-400" : "bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700"
                }`}
                title="Share your screen with the class"
              >
                <MonitorUp size={15} /> <span className="hidden sm:inline">{isScreenActiveNow ? "Stop Sharing" : "Screen Share"}</span>
              </button>

              <button
                onClick={handleToggleHandRaise}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border ${
                  handRaised ? "bg-yellow-500 text-gray-950 font-black border-yellow-300 animate-pulse" : "bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700"
                }`}
                title={handRaised ? "Lower Hand" : "Raise Hand"}
              >
                <Hand size={15} /> <span className="hidden sm:inline">{handRaised ? "Hand Raised" : "Raise Hand"}</span>
              </button>

              {/* Reactions Popover */}
              <div className="relative">
                <button
                  onClick={() => setIsReactionsOpen(!isReactionsOpen)}
                  className="p-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-xl text-gray-300 transition-all cursor-pointer"
                  title="Reactions (Emojis)"
                >
                  <Smile size={16} />
                </button>
                {isReactionsOpen && (
                  <div className="absolute bottom-14 left-1/2 -translate-x-1/2 bg-gray-900 border border-gray-700 rounded-xl p-1.5 flex gap-1.5 shadow-2xl z-50">
                    {["👏", "👍", "❤️", "🎉", "🙋‍♂️", "🔥", "💡"].map((emoji) => (
                      <button
                        key={emoji}
                        onClick={() => sendReaction(emoji)}
                        className="p-1.5 hover:bg-gray-800 rounded-lg text-lg transition-transform hover:scale-125 cursor-pointer"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Control Group (Participants, Chat) */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsParticipantsOpen(!isParticipantsOpen)}
                className={`p-2 rounded-xl text-xs font-bold transition-all border cursor-pointer relative ${
                  isParticipantsOpen ? "bg-emerald-600 text-white border-emerald-400" : "bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700"
                }`}
                title="Participants"
              >
                <Users size={16} />
                <span className="absolute -top-1 -right-1 bg-emerald-500 text-gray-950 font-black text-[9px] w-4 h-4 rounded-full flex items-center justify-center">
                  {allDisplayParticipants.filter((p) => !p.isWaiting).length}
                </span>
              </button>

              <button
                onClick={() => {
                  setIsChatOpen(!isChatOpen);
                  if (!isChatOpen) setUnreadChatCount(0);
                }}
                className={`p-2 rounded-xl text-xs font-bold transition-all border cursor-pointer relative ${
                  isChatOpen ? "bg-emerald-600 text-white border-emerald-400" : "bg-gray-800 text-gray-300 border-gray-700 hover:bg-gray-700"
                }`}
                title="Class Chat"
              >
                <MessageSquare size={16} />
                {unreadChatCount > 0 && !isChatOpen && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white font-black text-[9px] w-4 h-4 rounded-full flex items-center justify-center animate-pulse">
                    {unreadChatCount}
                  </span>
                )}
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
