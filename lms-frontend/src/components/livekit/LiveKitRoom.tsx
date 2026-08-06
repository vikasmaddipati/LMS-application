"use client";

import React, { useState, useEffect, useRef } from "react";
import { RefreshCw, AlertCircle } from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import {
  LiveKitRoom as LiveKitContainer,
  RoomAudioRenderer,
  useLocalParticipant,
  useConnectionState,
} from "@livekit/components-react";
import "@livekit/components-styles";
import { ConnectionState } from "livekit-client";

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
            activeSocket = io(
              process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:5000/live-broadcast",
              { transports: ["websocket"] }
            );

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
    onClose();
  };

  if (!hasCompletedLobby) {
    return (
      <PreJoinLobby
        roomName={roomName}
        defaultUserName={formatUserName()}
        isHost={isHost}
        onJoin={(settings) => {
          console.log(`[LiveKit Trace] PreJoinLobby completed for room: ${roomName}. Transitioning to classroom...`);
          setLobbySettings(settings);
          setHasCompletedLobby(true);
        }}
        onCancel={handleUserLeave}
      />
    );
  }

  if (loading && !token) {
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
      audio={lobbySettings.micEnabled}
      video={lobbySettings.camEnabled}
      options={{
        adaptiveStream: true,
        dynacast: true,
      }}
      onDisconnected={(reason) => {
        console.log(`[LiveKit Container Trace] onDisconnected emitted: ${reason}. explicit=${isExplicitLeavingRef.current}`);
        if (isExplicitLeavingRef.current) {
          handleUserLeave();
        } else {
          hasFetchedTokenRef.current = false;
          setToken("");
          setConnectionError("Session disconnected. Click reconnect to re-enter.");
        }
      }}
      className="fixed inset-0 z-50 bg-gray-950 text-white flex flex-col font-sans"
    >
      <RoomAudioRenderer />
      <ZoomMeetingLayout
        key="zoom-meeting-layout"
        roomName={roomName}
        isHost={isHost}
        userName={formatUserName()}
        onClose={handleUserLeave}
      />
    </LiveKitContainer>
  );
}
