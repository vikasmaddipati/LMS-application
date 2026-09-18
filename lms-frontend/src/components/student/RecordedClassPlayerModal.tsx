"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Play, Pause, Volume2, VolumeX, Maximize, RotateCcw, RotateCw,
  Clock, Download, X, Settings, Check, Tv2
} from "lucide-react";
import api from "@/lib/api";

interface RecordedClassPlayerModalProps {
  isOpen: boolean;
  onClose: () => void;
  recording: {
    id: string;
    title: string;
    recordingUrl: string;
    thumbnailUrl?: string;
    duration?: number; // duration in seconds
    size?: string;
    status?: string;
    allowDownload?: boolean;
    courseId?: string;
    moduleId?: string;
    dayId?: string;
    lastWatchedPosition?: number;
    createdAt?: string;
  } | null;
}

export default function RecordedClassPlayerModal({
  isOpen,
  onClose,
  recording,
}: RecordedClassPlayerModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [initialPositionLoaded, setInitialPositionLoaded] = useState(false);

  // Auto-save interval ref
  const progressSaveRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isOpen && recording) {
      setIsProcessing(recording.status === "PROCESSING");
      setInitialPositionLoaded(false);
      fetchRecordingDetails();
    } else {
      if (progressSaveRef.current) clearInterval(progressSaveRef.current);
    }
  }, [isOpen, recording]);

  const fetchRecordingDetails = async () => {
    if (!recording) return;
    try {
      const res = await api.get(`/live-class/recordings/${recording.id}`);
      const data = res.data;
      if (data?.lastWatchedPosition && videoRef.current) {
        videoRef.current.currentTime = data.lastWatchedPosition;
        setCurrentTime(data.lastWatchedPosition);
      }
    } catch (_) {}
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration || recording?.duration || 0);
      const startPos = recording?.lastWatchedPosition || 0;
      if (startPos > 0 && !initialPositionLoaded) {
        videoRef.current.currentTime = startPos;
        setCurrentTime(startPos);
        setInitialPositionLoaded(true);
      }
    }
  };

  // Periodic auto-save timestamp to backend (every 5 seconds while playing)
  useEffect(() => {
    if (isPlaying && recording) {
      progressSaveRef.current = setInterval(() => {
        if (videoRef.current) {
          const sec = videoRef.current.currentTime;
          api.patch(`/live-class/recordings/${recording.id}/progress`, { positionSec: sec }).catch(() => null);
        }
      }, 5000);
    } else {
      if (progressSaveRef.current) clearInterval(progressSaveRef.current);
    }
    return () => {
      if (progressSaveRef.current) clearInterval(progressSaveRef.current);
    };
  }, [isPlaying, recording]);

  const saveCurrentProgress = () => {
    if (videoRef.current && recording) {
      const sec = videoRef.current.currentTime;
      api.patch(`/live-class/recordings/${recording.id}/progress`, { positionSec: sec }).catch(() => null);
    }
  };

  const handleClose = () => {
    saveCurrentProgress();
    if (videoRef.current) videoRef.current.pause();
    setIsPlaying(false);
    onClose();
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
        saveCurrentProgress();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleSkip = (seconds: number) => {
    if (videoRef.current) {
      const newTime = Math.min(Math.max(0, videoRef.current.currentTime + seconds), duration || 9999);
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
    setShowSpeedMenu(false);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      setIsMuted(val === 0);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setCurrentTime(val);
    if (videoRef.current) {
      videoRef.current.currentTime = val;
    }
  };

  const toggleFullscreen = () => {
    if (videoRef.current) {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => null);
      } else {
        videoRef.current.requestFullscreen().catch(() => null);
      }
    }
  };

  const togglePictureInPicture = async () => {
    if (videoRef.current && document.pictureInPictureEnabled) {
      try {
        if (document.pictureInPictureElement) {
          await document.exitPictureInPicture();
        } else {
          await videoRef.current.requestPictureInPicture();
        }
      } catch (_) {}
    }
  };

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins < 10 ? "0" : ""}${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  if (!isOpen || !recording) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 font-sans text-white">
      <div className="bg-gray-900 border border-gray-800 rounded-3xl max-w-4xl w-full flex flex-col shadow-2xl overflow-hidden relative">
        
        {/* Header */}
        <div className="p-4 bg-gray-950/80 border-b border-gray-800 flex justify-between items-center z-10">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">
              Recorded Live Class
            </span>
            <h2 className="text-base font-extrabold text-white truncate max-w-md">
              {recording.title}
            </h2>
          </div>
          <div className="flex items-center gap-3">
            {recording.allowDownload !== false && (
              <a
                href={recording.recordingUrl}
                download
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border border-indigo-500/30"
              >
                <Download size={14} /> Download
              </a>
            )}
            <button
              onClick={handleClose}
              className="p-1.5 bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white rounded-xl transition-all cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Video Canvas Container */}
        <div className="relative w-full aspect-video bg-black flex items-center justify-center group overflow-hidden">
          {isProcessing ? (
            <div className="flex flex-col items-center justify-center text-center p-6 space-y-3">
              <div className="w-12 h-12 rounded-full border-4 border-amber-500 border-t-transparent animate-spin" />
              <p className="text-sm font-bold text-amber-400">Recording is being processed.</p>
              <p className="text-xs text-gray-500">Please check back in a few minutes once video encoding completes.</p>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                src={recording.recordingUrl}
                poster={recording.thumbnailUrl}
                onLoadedMetadata={handleLoadedMetadata}
                onTimeUpdate={() => {
                  if (videoRef.current) setCurrentTime(videoRef.current.currentTime);
                }}
                onEnded={() => {
                  setIsPlaying(false);
                  saveCurrentProgress();
                }}
                onClick={togglePlay}
                className="w-full h-full object-contain cursor-pointer"
              />

              {/* Controls Bar */}
              <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent p-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                {/* Progress Bar */}
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  value={currentTime}
                  onChange={handleSeek}
                  className="w-full accent-indigo-500 cursor-pointer h-1.5 rounded-lg bg-gray-700"
                />

                <div className="flex justify-between items-center text-xs">
                  {/* Left Controls: Play, Rewind 10s, Skip 10s, Time */}
                  <div className="flex items-center gap-3">
                    <button onClick={togglePlay} className="p-1 hover:text-indigo-400 cursor-pointer">
                      {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                    </button>
                    <button onClick={() => handleSkip(-10)} className="p-1 hover:text-indigo-400 cursor-pointer" title="Rewind 10 seconds">
                      <RotateCcw size={16} />
                    </button>
                    <button onClick={() => handleSkip(10)} className="p-1 hover:text-indigo-400 cursor-pointer" title="Skip 10 seconds">
                      <RotateCw size={16} />
                    </button>

                    <span className="font-mono text-gray-300">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>

                  {/* Right Controls: Speed, Volume, PiP, Fullscreen */}
                  <div className="flex items-center gap-3 relative">
                    {/* Playback Speed Menu */}
                    <div className="relative">
                      <button
                        onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                        className="px-2 py-1 bg-gray-800 hover:bg-gray-700 text-xs font-bold rounded-lg border border-gray-700 cursor-pointer flex items-center gap-1"
                      >
                        {playbackSpeed}x
                      </button>
                      {showSpeedMenu && (
                        <div className="absolute bottom-8 right-0 bg-gray-900 border border-gray-800 rounded-xl p-1 shadow-2xl flex flex-col gap-1 min-w-[70px] z-30">
                          {[0.5, 1, 1.25, 1.5, 2].map((s) => (
                            <button
                              key={s}
                              onClick={() => handleSpeedChange(s)}
                              className={`px-3 py-1 text-xs text-left rounded-lg hover:bg-indigo-600 transition-colors cursor-pointer flex items-center justify-between ${
                                playbackSpeed === s ? "font-bold text-indigo-400" : "text-gray-300"
                              }`}
                            >
                              {s}x {playbackSpeed === s && <Check size={12} />}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Volume */}
                    <div className="flex items-center gap-1">
                      <button onClick={toggleMute} className="hover:text-indigo-400 cursor-pointer">
                        {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.1}
                        value={isMuted ? 0 : volume}
                        onChange={handleVolumeChange}
                        className="w-16 accent-indigo-500 cursor-pointer h-1 rounded-lg bg-gray-700"
                      />
                    </div>

                    {/* PiP */}
                    <button onClick={togglePictureInPicture} className="hover:text-indigo-400 cursor-pointer" title="Picture in Picture">
                      <Tv2 size={18} />
                    </button>

                    {/* Fullscreen */}
                    <button onClick={toggleFullscreen} className="hover:text-indigo-400 cursor-pointer" title="Fullscreen">
                      <Maximize size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer info */}
        <div className="p-4 bg-gray-950/60 border-t border-gray-800 flex justify-between items-center text-xs text-gray-400">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1"><Clock size={14} /> Duration: {formatTime(recording.duration || duration)}</span>
            <span>Size: {recording.size || "120 MB"}</span>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-bold border border-emerald-500/20">
            {recording.status || "Recording Available"}
          </span>
        </div>

      </div>
    </div>
  );
}
