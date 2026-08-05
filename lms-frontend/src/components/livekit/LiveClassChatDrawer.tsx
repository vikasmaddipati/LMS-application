"use client";

import React, { useState, useEffect, useRef } from "react";
import { X, MessageSquare, Send, Sparkles, Megaphone, ShieldCheck } from "lucide-react";
import { Room, RoomEvent } from "livekit-client";

interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: string;
  isHost?: boolean;
}

interface LiveClassChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  room: Room;
  isHost: boolean;
  userName: string;
}

export default function LiveClassChatDrawer({
  isOpen,
  onClose,
  room,
  isHost,
  userName,
}: LiveClassChatDrawerProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init-1",
      sender: "System",
      text: "Welcome to the Live Class session! Keep discussions respectful.",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      isHost: true,
    },
  ]);

  const [input, setInput] = useState("");
  const [isAnnouncement, setIsAnnouncement] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  useEffect(() => {
    if (!room) return;

    const handleDataReceived = (payload: Uint8Array, participant?: any) => {
      try {
        const text = new TextDecoder().decode(payload);
        const data = JSON.parse(text);
        if (data.type === "CHAT_MESSAGE") {
          const newMsg: ChatMessage = {
            id: data.id || `msg-${Date.now()}-${Math.random()}`,
            sender: data.sender || "Participant",
            text: data.text,
            timestamp: data.timestamp || new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            isHost: data.isHost,
          };

          setMessages((prev) => {
            // Deduplication by message ID
            if (prev.some((m) => m.id === newMsg.id)) return prev;
            return [...prev, newMsg];
          });
        }
      } catch (_) {}
    };

    room.on(RoomEvent.DataReceived, handleDataReceived);
    return () => {
      room.off(RoomEvent.DataReceived, handleDataReceived);
    };
  }, [room]);

  if (!isOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const msgId = `msg-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const timestampStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const textToSend = isAnnouncement ? `📢 ANNOUNCEMENT: ${input.trim()}` : input.trim();

    const newMsg: ChatMessage = {
      id: msgId,
      sender: userName || (isHost ? "Instructor Host" : "Student Participant"),
      text: textToSend,
      timestamp: timestampStr,
      isHost,
    };

    setMessages((prev) => [...prev, newMsg]);

    try {
      const payload = new TextEncoder().encode(
        JSON.stringify({
          type: "CHAT_MESSAGE",
          id: msgId,
          sender: newMsg.sender,
          text: textToSend,
          timestamp: timestampStr,
          isHost,
        })
      );
      room.localParticipant?.publishData(payload, { reliable: true });
    } catch (_) {}

    setInput("");
    setIsAnnouncement(false);
  };

  return (
    <div className="w-80 bg-gray-900 border-l border-gray-800 flex flex-col h-full z-30 font-sans text-white">
      {/* Header */}
      <div className="h-14 px-4 border-b border-gray-800 flex justify-between items-center">
        <div className="flex items-center gap-2 font-black text-sm">
          <MessageSquare size={18} className="text-emerald-400" />
          <span>Live Class Chat</span>
        </div>
        <button onClick={onClose} className="p-1.5 rounded-lg text-gray-400 hover:text-white">
          <X size={18} />
        </button>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`p-3 rounded-2xl text-xs space-y-1 ${
              msg.text.startsWith("📢 ANNOUNCEMENT")
                ? "bg-amber-950/80 border border-amber-500/50 text-amber-200"
                : msg.isHost
                ? "bg-indigo-950/80 border border-indigo-500/40 text-indigo-100"
                : "bg-gray-800 text-gray-200"
            }`}
          >
            <div className="flex justify-between items-center text-[10px] text-gray-400">
              <span className="font-bold flex items-center gap-1 text-emerald-400">
                {msg.sender} {msg.isHost && <ShieldCheck size={12} className="text-amber-400" />}
              </span>
              <span>{msg.timestamp}</span>
            </div>
            <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
          </div>
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* Input Footer */}
      <form onSubmit={handleSend} className="p-3 border-t border-gray-800 space-y-2">
        {isHost && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsAnnouncement(!isAnnouncement)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all ${
                isAnnouncement ? "bg-amber-500 text-gray-950 font-black" : "bg-gray-800 text-gray-400"
              }`}
            >
              <Megaphone size={12} /> {isAnnouncement ? "Announcement Mode ON" : "Make Announcement"}
            </button>
          </div>
        )}

        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Type a message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-emerald-500 outline-none"
          />
          <button
            type="submit"
            className="p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition-all cursor-pointer shadow-md flex items-center justify-center"
          >
            <Send size={16} />
          </button>
        </div>
      </form>
    </div>
  );
}
