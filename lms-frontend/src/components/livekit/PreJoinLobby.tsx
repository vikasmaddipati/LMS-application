"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Video, VideoOff, Mic, MicOff, Volume2, Wifi, Settings, Sparkles,
  AlertCircle, Play, CheckCircle2, ShieldCheck, RefreshCw, User
} from "lucide-react";

interface PreJoinLobbyProps {
  roomName: string;
  defaultUserName: string;
  isHost: boolean;
  onJoin: (settings: {
    userName: string;
    micEnabled: boolean;
    camEnabled: boolean;
    audioDeviceId?: string;
    videoDeviceId?: string;
  }) => void;
  onCancel: () => void;
  inline?: boolean;
}

export default function PreJoinLobby({
  roomName,
  defaultUserName,
  isHost,
  onJoin,
  onCancel,
  inline = false,
}: PreJoinLobbyProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [userName, setUserName] = useState(defaultUserName || "Participant");
  const [micEnabled, setMicEnabled] = useState(true);
  const [camEnabled, setCamEnabled] = useState(true);

  // Devices
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedMicId, setSelectedMicId] = useState("");
  const [selectedCamId, setSelectedCamId] = useState("");

  // Permissions & Audio Level
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [isPlayingTestTone, setIsPlayingTestTone] = useState(false);

  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const animFrameRef = useRef<number | null>(null);

  useEffect(() => {
    initLobbyMedia();

    return () => {
      stopLobbyMedia();
    };
  }, []);

  const stopLobbyMedia = () => {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        track.stop();
      });
      streamRef.current = null;
    }
  };

  const initLobbyMedia = async (micId?: string, camId?: string) => {
    stopLobbyMedia();
    setPermissionError(null);

    try {
      if (typeof navigator === "undefined" || !navigator.mediaDevices) {
        setPermissionError("Browser mediaDevices API unavailable. Please use HTTPS or localhost.");
        return;
      }

      // Enumerate devices
      const devices = await navigator.mediaDevices.enumerateDevices();
      const mics = devices.filter((d) => d.kind === "audioinput");
      const cams = devices.filter((d) => d.kind === "videoinput");
      setAudioDevices(mics);
      setVideoDevices(cams);

      const targetMicId = micId || selectedMicId || (mics.length > 0 ? mics[0].deviceId : undefined);
      const targetCamId = camId || selectedCamId || (cams.length > 0 ? cams[0].deviceId : undefined);

      if (mics.length > 0 && !selectedMicId) setSelectedMicId(mics[0].deviceId);
      if (cams.length > 0 && !selectedCamId) setSelectedCamId(cams[0].deviceId);

      const combinedStream = new MediaStream();
      let audioSuccess = false;
      let videoSuccess = false;
      let lastErrMessage = "";

      // 1. Acquire Audio Stream separately
      try {
        const audioConstraints: MediaStreamConstraints = {
          audio: targetMicId ? { deviceId: { ideal: targetMicId } } : true,
        };
        const audioStream = await navigator.mediaDevices.getUserMedia(audioConstraints);
        audioStream.getAudioTracks().forEach((track) => combinedStream.addTrack(track));
        audioSuccess = true;
      } catch (audioErr: any) {
        console.warn("[PreJoinLobby Audio Error]:", audioErr);
        lastErrMessage = audioErr?.message || "Microphone error";
      }

      // 2. Acquire Video Stream separately
      try {
        const videoConstraints: MediaStreamConstraints = {
          video: targetCamId ? { deviceId: { ideal: targetCamId } } : true,
        };
        const videoStream = await navigator.mediaDevices.getUserMedia(videoConstraints);
        videoStream.getVideoTracks().forEach((track) => combinedStream.addTrack(track));
        videoSuccess = true;
      } catch (videoErr: any) {
        console.warn("[PreJoinLobby Video Error]:", videoErr);
        if (!lastErrMessage) lastErrMessage = videoErr?.message || "Video source busy";
      }

      streamRef.current = combinedStream;

      if (videoSuccess && videoRef.current) {
        videoRef.current.srcObject = combinedStream;
      }

      if (audioSuccess) {
        setupAudioMeter(combinedStream);
      }

      if (!audioSuccess && !videoSuccess) {
        if (lastErrMessage.includes("NotAllowed") || lastErrMessage.includes("Permission")) {
          setPermissionError("Camera and Microphone access denied. Please grant permissions in your browser.");
        } else {
          setPermissionError(`Media Device Error: ${lastErrMessage}. Check if another application (Zoom, Teams, Chrome) is using your camera.`);
        }
      } else if (!videoSuccess) {
        console.warn("Camera could not be started (busy or unavailable). Operating in microphone-only mode.");
      }
    } catch (err: any) {
      console.error("[PreJoinLobby Media Error]:", err);
      setPermissionError(`Media Error: ${err?.message || "Could not start media devices."}`);
    }
  };

  // Re-attach video stream to preview element whenever render finishes or stream updates
  useEffect(() => {
    if (videoRef.current && streamRef.current) {
      if (videoRef.current.srcObject !== streamRef.current) {
        videoRef.current.srcObject = streamRef.current;
      }
      videoRef.current.play().catch(() => {});
    }
  });

  const setupAudioMeter = (stream: MediaStream) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      source.connect(analyser);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const updateMeter = () => {
        analyser.getByteFrequencyData(dataArray);
        let sum = 0;
        for (let i = 0; i < dataArray.length; i++) {
          sum += dataArray[i];
        }
        const average = sum / dataArray.length;
        setAudioLevel(Math.min(100, Math.round((average / 128) * 100)));
        animFrameRef.current = requestAnimationFrame(updateMeter);
      };

      updateMeter();
    } catch (_) {}
  };

  const handleMicChange = (deviceId: string) => {
    setSelectedMicId(deviceId);
    initLobbyMedia(deviceId, selectedCamId);
  };

  const handleCamChange = (deviceId: string) => {
    setSelectedCamId(deviceId);
    initLobbyMedia(selectedMicId, deviceId);
  };

  const handleTestSpeaker = () => {
    setIsPlayingTestTone(true);
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(440, ctx.currentTime); // 440Hz A tone
      gain.gain.setValueAtTime(0.1, ctx.currentTime);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      setTimeout(() => {
        osc.stop();
        ctx.close();
        setIsPlayingTestTone(false);
      }, 1000);
    } catch {
      setIsPlayingTestTone(false);
    }
  };

  const verifyBrowserPermissions = async (): Promise<boolean> => {
    console.log("[Browser Permissions Verification] 1. Checking navigator.permissions API...");
    let camPermissionState = "unknown";
    let micPermissionState = "unknown";

    if (typeof navigator !== "undefined" && navigator.permissions) {
      try {
        const camQuery = await navigator.permissions.query({ name: "camera" as any });
        camPermissionState = camQuery.state;
        console.log(`[Browser Permissions Verification] 2. Camera Permission: ${camPermissionState}`);
      } catch (e) {
        console.log(`[Browser Permissions Verification] 2. Camera Permission Query: Not directly supported by browser (${e})`);
      }

      try {
        const micQuery = await navigator.permissions.query({ name: "microphone" as any });
        micPermissionState = micQuery.state;
        console.log(`[Browser Permissions Verification] 3. Microphone Permission: ${micPermissionState}`);
      } catch (e) {
        console.log(`[Browser Permissions Verification] 3. Microphone Permission Query: Not directly supported by browser (${e})`);
      }
    }

    if (camPermissionState === "denied" || micPermissionState === "denied") {
      console.error("[Browser Permissions REJECT] Join rejected: Camera or Microphone permission explicitly denied by user/browser.");
      setPermissionError("Camera or Microphone permission explicitly denied. Please allow access in browser settings to join.");
      return false;
    }

    if (typeof navigator !== "undefined" && navigator.mediaDevices) {
      const devices = await navigator.mediaDevices.enumerateDevices();
      console.log("[Browser Permissions Verification] 4. enumerateDevices():", devices.map(d => ({ kind: d.kind, label: d.label, deviceId: d.deviceId })));
      
      const selCam = devices.find(d => d.kind === "videoinput" && (d.deviceId === selectedCamId || !selectedCamId));
      const selMic = devices.find(d => d.kind === "audioinput" && (d.deviceId === selectedMicId || !selectedMicId));

      console.log(`[Browser Permissions Verification] 5. Selected Camera: ${selCam ? `${selCam.label || 'Default Camera'} (ID: ${selCam.deviceId})` : "None found"}`);
      console.log(`[Browser Permissions Verification] 6. Selected Microphone: ${selMic ? `${selMic.label || 'Default Microphone'} (ID: ${selMic.deviceId})` : "None found"}`);
    }

    return true;
  };

  const handleJoinClick = async () => {
    const isAllowed = await verifyBrowserPermissions();
    if (!isAllowed) {
      console.warn("[PreJoinLobby Join Rejected] Unable to proceed: Permission check failed.");
      alert("Cannot join room: Camera or Microphone permission is denied.");
      return;
    }

    // Thoroughly release all media device hardware locks before LiveKit SDK acquires them
    if (streamRef.current) {
      const tracks = streamRef.current.getTracks();
      for (const track of tracks) {
        track.stop();
        streamRef.current.removeTrack(track);
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    // Allow browser 500ms to completely unbind and release OS hardware camera/microphone devices
    // (150ms was insufficient on localhost when two tabs share the same physical device)
    await new Promise((res) => setTimeout(res, 500));
    onJoin({
      userName: userName.trim() || defaultUserName || "Participant",
      micEnabled,
      camEnabled,
      audioDeviceId: selectedMicId,
      videoDeviceId: selectedCamId,
    });
  };

  return (
    <div className={`${inline ? 'w-full h-full relative min-h-[500px]' : 'fixed inset-0 z-50'} bg-gray-950 text-white flex flex-col font-sans overflow-y-auto p-4 sm:p-8 justify-center items-center`}>
      <div className="max-w-4xl w-full bg-gray-900 border border-gray-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-gray-800">
          <div>
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles size={16} /> Pre-Join Classroom Check
            </div>
            <h2 className="text-2xl font-black tracking-tight">Ready to join <span className="text-emerald-400">{roomName}</span>?</h2>
            <p className="text-xs text-gray-400">Configure your camera, microphone, and display name before entering.</p>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`px-3.5 py-1 rounded-full text-xs font-black border flex items-center gap-1.5 shadow-md ${
                isHost
                  ? "bg-amber-950/90 border-amber-500/60 text-amber-300"
                  : "bg-indigo-950/90 border-indigo-500/60 text-indigo-300"
              }`}
            >
              {isHost ? "👑 Role: Host (Instructor)" : "🎓 Role: Student Participant"}
            </span>
          </div>
        </div>

        {/* Permission Warning Banner */}
        {permissionError && (
          <div className="p-4 bg-amber-950/90 border border-amber-500/50 rounded-2xl text-xs font-bold text-amber-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertCircle size={20} className="text-amber-400 animate-pulse flex-shrink-0" />
              <p>{permissionError}</p>
            </div>
            <button
              onClick={() => initLobbyMedia()}
              className="px-4 py-2 bg-amber-500 text-gray-950 rounded-xl font-extrabold uppercase text-[10px] hover:bg-amber-400 transition-colors flex items-center gap-1.5"
            >
              <RefreshCw size={12} /> Retry Permissions
            </button>
          </div>
        )}

        {/* Workspace: Video Preview & Audio Check */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left: Video Preview Canvas */}
          <div className="bg-gray-950 border border-gray-800 rounded-3xl overflow-hidden relative shadow-xl min-h-[260px] flex flex-col justify-between p-4">
            {/* Top Tile Overlay */}
            <div className="flex justify-between items-center z-10">
              <span className="px-3 py-1 bg-black/70 backdrop-blur-md rounded-full text-[11px] font-bold text-white">
                {userName || "Your Preview"}
              </span>
              <span className={`text-[10px] px-2.5 py-0.5 rounded font-bold ${camEnabled && !permissionError ? "bg-emerald-600 text-white" : "bg-red-600 text-white"}`}>
                {camEnabled && !permissionError ? "Camera Active" : "Camera Muted"}
              </span>
            </div>

            {/* Video Element (Keep continuously mounted so videoRef srcObject is never lost) */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`absolute inset-0 w-full h-full object-cover transform -scale-x-100 ${
                camEnabled && !permissionError ? "block z-0" : "hidden"
              }`}
            />
            {(!camEnabled || permissionError) && (
              <div className="absolute inset-0 z-0 bg-gradient-to-b from-gray-900 to-gray-950 flex flex-col items-center justify-center space-y-3">
                <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center font-black text-3xl text-white shadow-xl border-4 border-indigo-400/40">
                  {(userName[0] || "U").toUpperCase()}
                </div>
                <p className="text-xs text-gray-400 font-bold">{permissionError ? "Camera unavailable" : "Camera is turned off"}</p>
              </div>
            )}

            {/* Bottom Overlay Controls */}
            <div className="relative z-10 flex justify-between items-center pt-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setMicEnabled(!micEnabled)}
                  className={`p-2.5 rounded-xl font-bold transition-all cursor-pointer ${
                    micEnabled ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
                  }`}
                  title={micEnabled ? "Mute Mic" : "Unmute Mic"}
                >
                  {micEnabled ? <Mic size={16} /> : <MicOff size={16} />}
                </button>
                <button
                  type="button"
                  onClick={() => setCamEnabled(!camEnabled)}
                  className={`p-2.5 rounded-xl font-bold transition-all cursor-pointer ${
                    camEnabled ? "bg-emerald-600 text-white" : "bg-red-600 text-white"
                  }`}
                  title={camEnabled ? "Turn Off Camera" : "Turn On Camera"}
                >
                  {camEnabled ? <Video size={16} /> : <VideoOff size={16} />}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Device Selection & Microphone Test */}
          <div className="space-y-4 flex flex-col justify-between">
            {/* Display Name Input */}
            <div>
              <label className="block text-xs font-bold text-gray-300 mb-1">Your Display Name</label>
              <div className="relative">
                <User size={14} className="absolute left-3 top-3 text-gray-400" />
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Enter your name..."
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl pl-9 pr-3 py-2.5 text-xs font-bold text-white focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>
            </div>

            {/* Camera Selector */}
            <div>
              <label className="block text-xs font-bold text-gray-300 mb-1">Camera Input</label>
              <select
                value={selectedCamId}
                onChange={(e) => handleCamChange(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2.5 text-xs font-bold text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              >
                {videoDevices.map((d) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label || `Camera ${d.deviceId.substring(0, 5)}`}
                  </option>
                ))}
                {videoDevices.length === 0 && <option>Default Camera</option>}
              </select>
            </div>

            {/* Microphone Selector */}
            <div>
              <label className="block text-xs font-bold text-gray-300 mb-1">Microphone Input</label>
              <select
                value={selectedMicId}
                onChange={(e) => handleMicChange(e.target.value)}
                className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3 py-2.5 text-xs font-bold text-white focus:ring-2 focus:ring-emerald-500 outline-none"
              >
                {audioDevices.map((d) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label || `Microphone ${d.deviceId.substring(0, 5)}`}
                  </option>
                ))}
                {audioDevices.length === 0 && <option>Default Microphone</option>}
              </select>
            </div>

            {/* Live Audio Level Meter & Speaker Test */}
            <div className="bg-gray-950 border border-gray-800 rounded-2xl p-3 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-gray-300 flex items-center gap-1.5">
                  <Volume2 size={14} className="text-emerald-400" /> Microphone Input Level
                </span>
                <button
                  type="button"
                  onClick={handleTestSpeaker}
                  disabled={isPlayingTestTone}
                  className="text-[11px] text-emerald-400 hover:text-emerald-300 font-bold underline cursor-pointer"
                >
                  {isPlayingTestTone ? "Playing Tone..." : "Test Speaker"}
                </button>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-gray-900 h-2.5 rounded-full overflow-hidden border border-gray-800">
                <div
                  className="bg-emerald-500 h-full transition-all duration-75"
                  style={{ width: `${micEnabled ? audioLevel : 0}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-between items-center pt-4 border-t border-gray-800">
          <button
            type="button"
            onClick={onCancel}
            className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold text-xs transition-colors cursor-pointer"
          >
            Cancel & Exit
          </button>

          <button
            type="button"
            onClick={handleJoinClick}
            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs shadow-xl transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Video size={18} /> Join Virtual Classroom Now
          </button>
        </div>
      </div>
    </div>
  );
}
