"use client";

import React, { useState } from "react";
import {
  X, Users, Mic, MicOff, Video, VideoOff, ShieldCheck, UserX,
  Volume2, Wifi, Search, MoreVertical, Crown
} from "lucide-react";
import { Room, LocalParticipant, RemoteParticipant } from "livekit-client";

interface ParticipantManagementDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  room: Room;
  isHost: boolean;
  participants: (LocalParticipant | RemoteParticipant)[];
}

export default function ParticipantManagementDrawer({
  isOpen,
  onClose,
  room,
  isHost,
  participants,
}: ParticipantManagementDrawerProps) {
  const [searchQuery, setSearchQuery] = useState("");

  if (!isOpen) return null;

  const filtered = participants.filter((p) => {
    const name = p.name || p.identity || "";
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const getDisplayName = (p: any) => {
    if (!p) return "Participant";
    const name = (p.name || "").trim();
    if (name && name !== "undefined" && !name.includes("undefined")) return name;
    return p.identity ? `User ${p.identity.substring(0, 8)}` : "Participant";
  };

  const handleMuteParticipant = (p: any) => {
    if (!isHost) return;
    try {
      // Send data channel mute signal or use LiveKit Server SDK API
      const payload = new TextEncoder().encode(
        JSON.stringify({ type: "HOST_MUTE_PARTICIPANT", targetIdentity: p.identity })
      );
      room.localParticipant?.publishData(payload, { reliable: true });
    } catch (_) {}
  };

  const handleKickParticipant = (p: any) => {
    if (!isHost) return;
    if (confirm(`Remove ${getDisplayName(p)} from the meeting?`)) {
      try {
        const payload = new TextEncoder().encode(
          JSON.stringify({ type: "HOST_KICK_PARTICIPANT", targetIdentity: p.identity })
        );
        room.localParticipant?.publishData(payload, { reliable: true });
      } catch (_) {}
    }
  };

  return (
    <div className="w-80 bg-gray-900 border-l border-gray-800 flex flex-col h-full z-30 font-sans text-white">
      {/* Drawer Header */}
      <div className="h-14 px-4 border-b border-gray-800 flex justify-between items-center">
        <div className="flex items-center gap-2 font-black text-sm">
          <Users size={18} className="text-emerald-400" />
          <span>Participants ({participants.length})</span>
        </div>
        <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:text-white">
          <X size={18} />
        </button>
      </div>

      {/* Search Bar */}
      <div className="p-3 border-b border-gray-800">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-3 text-gray-400" />
          <input
            type="text"
            placeholder="Search participant..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-800 border border-gray-700 rounded-xl pl-9 pr-3 py-2 text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>
      </div>

      {/* Participant List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filtered.map((p) => {
          const isLocal = p.isLocal;
          const isMicEnabled = p.isMicrophoneEnabled;
          const isCamEnabled = p.isCameraEnabled;
          const isSpeaking = p.isSpeaking;

          return (
            <div
              key={p.identity}
              className={`p-3 bg-gray-950/60 border ${
                isSpeaking ? "border-emerald-500/70 shadow-md" : "border-gray-800"
              } rounded-2xl flex items-center justify-between gap-3`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center font-bold text-xs flex-shrink-0 relative">
                  {getDisplayName(p)[0]}
                  {isSpeaking && (
                    <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-gray-900 animate-ping" />
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p className="font-bold text-xs truncate">{getDisplayName(p)}</p>
                    {isLocal && <span className="text-[10px] text-emerald-400 font-extrabold">(You)</span>}
                  </div>

                  <div className="flex items-center gap-2 text-[10px] text-gray-400 pt-0.5">
                    <span className="flex items-center gap-1">
                      <Wifi size={10} className="text-emerald-400" /> HD
                    </span>
                    {p.identity.startsWith("inst") && (
                      <span className="px-1.5 py-0.2 bg-amber-500/20 text-amber-300 font-extrabold rounded flex items-center gap-0.5">
                        <Crown size={10} /> Host
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Status Icons & Host Actions */}
              <div className="flex items-center gap-2">
                <span className={`p-1.5 rounded-lg ${isMicEnabled ? "text-emerald-400 bg-emerald-950/60" : "text-red-400 bg-red-950/60"}`}>
                  {isMicEnabled ? <Mic size={14} /> : <MicOff size={14} />}
                </span>

                <span className={`p-1.5 rounded-lg ${isCamEnabled ? "text-emerald-400 bg-emerald-950/60" : "text-gray-500 bg-gray-800"}`}>
                  {isCamEnabled ? <Video size={14} /> : <VideoOff size={14} />}
                </span>

                {isHost && !isLocal && (
                  <div className="flex items-center gap-1 pl-1 border-l border-gray-800">
                    <button
                      onClick={() => handleMuteParticipant(p)}
                      className="p-1.5 rounded-lg text-amber-400 hover:bg-amber-950/40"
                      title="Mute Participant"
                    >
                      <MicOff size={14} />
                    </button>
                    <button
                      onClick={() => handleKickParticipant(p)}
                      className="p-1.5 rounded-lg text-red-400 hover:bg-red-950/40"
                      title="Remove Participant"
                    >
                      <UserX size={14} />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
