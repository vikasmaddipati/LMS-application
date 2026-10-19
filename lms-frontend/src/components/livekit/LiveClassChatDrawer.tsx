"use client";

import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Sparkles, User } from "lucide-react";

export interface ChatMessage {
  id: string;
  from: string;
  role?: string;
  text: string;
  time: string;
  isSelf?: boolean;
}

interface LiveClassChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  roomName: string;
  userName: string;
  isHost: boolean;
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
}

export default function LiveClassChatDrawer({
  isOpen,
  onClose,
  userName,
  isHost,
  messages,
  onSendMessage,
}: LiveClassChatDrawerProps) {
  const [inputText, setInputText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText("");
  };

  return (
    <div className="absolute top-0 right-0 bottom-0 w-72 sm:w-80 bg-gray-900/95 border-l border-gray-800 backdrop-blur-xl z-50 flex flex-col shadow-2xl transition-all">
      {/* Header */}
      <div className="h-12 border-b border-gray-800 px-4 flex justify-between items-center bg-gray-900/80">
        <div className="flex items-center gap-2">
          <MessageSquare size={16} className="text-emerald-400" />
          <h3 className="font-bold text-xs sm:text-sm text-gray-200">Class Chat</h3>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors cursor-pointer"
        >
          <X size={16} />
        </button>
      </div>

      {/* Message List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4 text-gray-500 space-y-2">
            <MessageSquare size={28} className="opacity-40" />
            <p className="text-xs">No messages yet.</p>
            <p className="text-[10px] text-gray-600">Send a message or greeting to start the conversation!</p>
          </div>
        ) : (
          messages.map((m) => {
            const isMsgHost = m.role === "host" || m.from?.toLowerCase().includes("teacher") || m.from?.toLowerCase().includes("instructor");

            return (
              <div
                key={m.id}
                className={`flex flex-col ${m.isSelf ? "items-end" : "items-start"}`}
              >
                <div className="flex items-center gap-1.5 mb-1 px-1">
                  <span className="text-[10px] font-bold text-gray-300">
                    {m.isSelf ? "You" : m.from}
                  </span>
                  <span
                    className={`text-[8px] px-1 py-0.2 rounded font-black ${
                      isMsgHost
                        ? "bg-amber-950 text-amber-300 border border-amber-600/40"
                        : "bg-indigo-950 text-indigo-300 border border-indigo-600/40"
                    }`}
                  >
                    {isMsgHost ? "Host" : "Student"}
                  </span>
                  <span className="text-[9px] text-gray-500 font-mono">{m.time}</span>
                </div>

                <div
                  className={`px-3 py-2 rounded-2xl text-xs max-w-[85%] break-words shadow-sm ${
                    m.isSelf
                      ? "bg-emerald-600 text-white rounded-br-none"
                      : "bg-gray-800 text-gray-100 border border-gray-700/60 rounded-bl-none"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSubmit} className="p-2.5 border-t border-gray-800 bg-gray-900/90 flex gap-2">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Type message..."
          className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-emerald-500 transition-colors"
        />
        <button
          type="submit"
          disabled={!inputText.trim()}
          className="p-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white rounded-xl transition-all cursor-pointer disabled:cursor-not-allowed shadow-md"
        >
          <Send size={15} />
        </button>
      </form>
    </div>
  );
}
