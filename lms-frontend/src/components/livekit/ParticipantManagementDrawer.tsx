"use client";

import React from "react";
import { Users, X, Mic, MicOff, Video, VideoOff, ShieldCheck, User } from "lucide-react";

interface Participant {
  identity: string;
  name: string;
  isLocal: boolean;
  isHost?: boolean;
  isCameraEnabled: boolean;
  isMicrophoneEnabled: boolean;
  isSpeaking?: boolean;
  handRaised?: boolean;
}

interface ParticipantManagementDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  isHost: boolean;
  participants: Participant[];
  onMuteParticipant?: (identity: string) => void;
}

export default function ParticipantManagementDrawer({
  isOpen,
  onClose,
  isHost,
  participants,
  onMuteParticipant,
}: ParticipantManagementDrawerProps) {
  if (!isOpen) return null;

  return (
    <div className="absolute top-0 right-0 bottom-0 w-72 sm:w-80 bg-gray-900/95 border-l border-gray-800 backdrop-blur-xl z-50 flex flex-col shadow-2xl transition-all">
      {/* Header */}
      <div className="h-12 border-b border-gray-800 px-4 flex justify-between items-center bg-gray-900/80">
        <div className="flex items-center gap-2">
          <Users size={16} className="text-emerald-400" />
          <h3 className="font-bold text-xs sm:text-sm text-gray-200">
            Participants ({participants.length})
          </h3>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors cursor-pointer"
        >
          <X size={16} />
        </button>
      </div>

      {/* Participant List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {participants.map((p) => {
          const isParticipantHost = p.isHost || p.identity?.startsWith("inst-");
          const avatarInitial = (p.name?.[0] || (isParticipantHost ? "T" : "S")).toUpperCase();

          return (
            <div
              key={p.identity}
              className="bg-gray-800/80 border border-gray-700/60 rounded-xl p-2.5 flex items-center justify-between gap-2 shadow-sm"
            >
              <div className="flex items-center gap-2.5 truncate">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-white shrink-0 ${
                    isParticipantHost
                      ? "bg-gradient-to-tr from-amber-600 to-orange-500"
                      : "bg-gradient-to-tr from-indigo-600 to-purple-600"
                  }`}
                >
                  {avatarInitial}
                </div>
                <div className="truncate">
                  <div className="flex items-center gap-1.5 truncate">
                    <span className="text-xs font-semibold text-gray-100 truncate">
                      {p.name || "Participant"}
                    </span>
                    {p.isLocal && (
                      <span className="text-[10px] text-emerald-400 font-bold">(You)</span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span
                      className={`text-[9px] px-1.5 py-0.2 rounded font-black ${
                        isParticipantHost
                          ? "bg-amber-950 text-amber-300 border border-amber-600/40"
                          : "bg-indigo-950 text-indigo-300 border border-indigo-600/40"
                      }`}
                    >
                      {isParticipantHost ? "Host" : "Student"}
                    </span>
                    {p.handRaised && (
                      <span className="text-[9px] bg-yellow-950 text-yellow-300 border border-yellow-500/40 px-1 rounded font-bold animate-pulse">
                        ✋ Raised
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Status Icons */}
              <div className="flex items-center gap-1.5 shrink-0">
                <span
                  className={`p-1 rounded-md ${
                    p.isMicrophoneEnabled
                      ? "bg-emerald-950 text-emerald-400"
                      : "bg-red-950 text-red-400"
                  }`}
                  title={p.isMicrophoneEnabled ? "Microphone Active" : "Muted"}
                >
                  {p.isMicrophoneEnabled ? <Mic size={13} /> : <MicOff size={13} />}
                </span>
                <span
                  className={`p-1 rounded-md ${
                    p.isCameraEnabled
                      ? "bg-emerald-950 text-emerald-400"
                      : "bg-gray-800 text-gray-500"
                  }`}
                  title={p.isCameraEnabled ? "Camera Active" : "Camera Off"}
                >
                  {p.isCameraEnabled ? <Video size={13} /> : <VideoOff size={13} />}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
