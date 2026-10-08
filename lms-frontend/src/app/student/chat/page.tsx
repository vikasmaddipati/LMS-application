"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Search,
  Paperclip,
  Send,
  MoreVertical,
  Phone,
  Video,
  FileText,
  X,
  Users,
  MessageSquare,
} from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import BackButton from "@/components/ui/BackButton";

export default function StudentChatPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<any[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [search, setSearch] = useState("");
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [attachment, setAttachment] = useState<{ url: string; name: string } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async () => {
    setLoadingConvs(true);
    try {
      const res = await api.get("/messages/conversations");
      const list = res.data?.data || res.data || [];
      if (Array.isArray(list) && list.length > 0) {
        setConversations(list);
        if (!activeConvId) {
          setActiveConvId(list[0].id || list[0].roomId || "conv-class-cs401");
        }
      } else {
        setConversations([]);
      }
    } catch (err) {
      console.error("Failed to load conversations", err);
    } finally {
      setLoadingConvs(false);
    }
  };

  useEffect(() => {
    if (activeConvId) {
      fetchMessages(activeConvId);
    }
  }, [activeConvId]);

  const fetchMessages = async (convId: string) => {
    setLoadingMessages(true);
    try {
      const res = await api.get(`/messages/${convId}`);
      const list = res.data?.data || res.data || [];
      setMessages(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Failed to load messages", err);
      setMessages([]);
    } finally {
      setLoadingMessages(false);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !attachment) return;
    if (!activeConvId) return;

    setSending(true);
    const textToSend = inputText.trim();
    const currentAttachment = attachment;

    try {
      const res = await api.post("/messages/send", {
        conversationId: activeConvId,
        content: textToSend,
        attachmentUrl: currentAttachment?.url || null,
        attachmentName: currentAttachment?.name || null,
      });

      const newMsg = res.data?.data || res.data || {
        id: `msg-${Date.now()}`,
        content: textToSend,
        senderId: user?.id,
        senderName: user?.firstName || "You",
        createdAt: new Date().toISOString(),
        attachmentUrl: currentAttachment?.url,
        attachmentName: currentAttachment?.name,
      };

      setMessages((prev) => [...prev, newMsg]);
      setInputText("");
      setAttachment(null);

      // Update last message in conversation list
      setConversations((prev) =>
        prev.map((c) =>
          c.id === activeConvId
            ? { ...c, lastMessage: textToSend, lastMessageTime: "Just now" }
            : c
        )
      );
    } catch (err) {
      console.error("Failed to send message", err);
    } finally {
      setSending(false);
    }
  };

  const handleSimulateAttachment = () => {
    const fileName = prompt("Enter attachment file name (e.g. Project_Draft.pdf):");
    if (fileName) {
      setAttachment({
        name: fileName,
        url: "https://w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
      });
    }
  };

  const activeConversation = conversations.find(
    (c) => c.id === activeConvId || c.roomId === activeConvId
  );

  const filteredConversations = conversations.filter((c) => {
    const q = search.toLowerCase();
    const nameMatch = (c.name || c.room?.name || "").toLowerCase().includes(q);
    const msgMatch = (c.lastMessage || "").toLowerCase().includes(q);
    return nameMatch || msgMatch;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-4 pb-12 font-sans">
      <BackButton label="Back to Dashboard" fallbackUrl="/student" />

      <div className="h-[calc(100vh-10rem)] min-h-[580px] flex bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-3xl shadow-sm overflow-hidden text-gray-900 dark:text-white">
        {/* Left Sidebar: Conversations */}
        <div className="w-80 flex-shrink-0 border-r border-gray-200 dark:border-gray-700 flex flex-col bg-gray-50 dark:bg-gray-900/50">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 space-y-3">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-extrabold flex items-center gap-2">
                <MessageSquare size={18} className="text-indigo-600" /> Messages
              </h2>
            </div>
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={14}
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search conversations..."
                className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
            {loadingConvs ? (
              <div className="p-8 text-center text-xs text-gray-400">
                Loading conversations...
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-400">
                No conversations found.
              </div>
            ) : (
              filteredConversations.map((contact) => {
                const convId = contact.id || contact.roomId;
                const isSelected = activeConvId === convId;
                const contactName =
                  contact.name || contact.room?.name || "Study Channel";
                const isGroup =
                  contact.type === "ENTIRE_CLASS" || contact.type === "GROUP";

                return (
                  <div
                    key={convId}
                    onClick={() => {
                      setActiveConvId(convId);
                      if (contact.unreadCount) {
                        contact.unreadCount = 0;
                      }
                    }}
                    className={`p-4 cursor-pointer transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 ${
                      isSelected
                        ? "bg-indigo-50/70 dark:bg-indigo-950/30 border-l-4 border-indigo-600"
                        : ""
                    }`}
                  >
                    <div className="flex justify-between items-start mb-1">
                      <div className="flex items-center gap-3">
                        <div className="relative shrink-0">
                          {contact.avatar && (contact.avatar.startsWith("http") || contact.avatar.startsWith("/")) ? (
                            <img
                              src={contact.avatar}
                              alt={contactName}
                              className="w-10 h-10 rounded-2xl object-cover"
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 flex items-center justify-center font-bold text-xs">
                              {isGroup ? <Users size={16} /> : contactName.charAt(0)}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <h3
                            className={`text-xs font-bold truncate max-w-[140px] ${
                              isSelected
                                ? "text-indigo-600 dark:text-indigo-400"
                                : ""
                            }`}
                          >
                            {contactName}
                          </h3>
                          <p className="text-[10px] text-gray-400 truncate">
                            {contact.type || "Direct Message"}
                          </p>
                        </div>
                      </div>
                      <span className="text-[10px] font-semibold text-gray-400 whitespace-nowrap">
                        {contact.lastMessageTime || ""}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-1 pl-12">
                      <p className="text-[11px] text-gray-500 truncate max-w-[170px]">
                        {contact.lastMessage || "No messages yet"}
                      </p>
                      {contact.unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 bg-indigo-600 text-white rounded-full text-[9px] font-black shrink-0">
                          {contact.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Area: Messages */}
        {activeConvId ? (
          <div className="flex-1 flex flex-col bg-white dark:bg-gray-900 relative">
            {/* Header */}
            <div className="h-16 border-b border-gray-200 dark:border-gray-700 px-6 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
                  {activeConversation?.name?.charAt(0) || "C"}
                </div>
                <div>
                  <h3 className="font-extrabold text-sm leading-snug">
                    {activeConversation?.name || "Active Conversation"}
                  </h3>
                  <p className="text-[10px] text-emerald-500 font-bold">
                    Connected to LMS Messaging Network
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <span className="text-[10px] bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-full font-bold">
                  {activeConversation?.type || "Channel"}
                </span>
              </div>
            </div>

            {/* Message Stream */}
            <div className="flex-1 p-6 overflow-y-auto space-y-4">
              {loadingMessages ? (
                <div className="py-12 text-center text-xs text-gray-400">
                  Loading message history...
                </div>
              ) : messages.length === 0 ? (
                <div className="py-16 text-center text-gray-400 text-xs">
                  No messages in this conversation yet. Send the first message below!
                </div>
              ) : (
                messages.map((m: any, idx: number) => {
                  const isMine =
                    m.senderId === user?.id ||
                    m.senderName === "You" ||
                    m.senderName === user?.firstName;

                  return (
                    <div
                      key={m.id || idx}
                      className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
                    >
                      <div className="flex items-baseline gap-2 mb-1">
                        <span className="text-[10px] font-bold text-gray-400">
                          {isMine ? "You" : m.senderName || m.sender?.firstName || "Participant"}
                        </span>
                        <span className="text-[9px] text-gray-400">
                          {m.createdAt
                            ? new Date(m.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : ""}
                        </span>
                      </div>

                      <div
                        className={`max-w-md p-3.5 rounded-2xl text-xs leading-relaxed shadow-sm ${
                          isMine
                            ? "bg-indigo-600 text-white rounded-tr-sm"
                            : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-tl-sm border border-gray-200 dark:border-gray-700"
                        }`}
                      >
                        <p>{m.content}</p>

                        {m.attachmentUrl && (
                          <a
                            href={m.attachmentUrl}
                            target="_blank"
                            rel="noreferrer"
                            className={`mt-2 flex items-center gap-2 p-2 rounded-xl text-[11px] font-bold ${
                              isMine
                                ? "bg-white/20 text-white hover:bg-white/30"
                                : "bg-gray-200 dark:bg-gray-700 text-indigo-600 dark:text-indigo-400"
                            }`}
                          >
                            <FileText size={14} />
                            <span className="truncate">{m.attachmentName || "Attachment"}</span>
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Attachment preview if selected */}
            {attachment && (
              <div className="px-6 py-2 bg-indigo-50 dark:bg-indigo-950/40 border-t border-indigo-200 dark:border-indigo-800 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 font-bold">
                  <FileText size={14} />
                  <span>{attachment.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setAttachment(null)}
                  className="text-gray-400 hover:text-red-500"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            {/* Message Composer */}
            <form
              onSubmit={handleSendMessage}
              className="p-4 border-t border-gray-200 dark:border-gray-700 flex items-center gap-3 bg-white dark:bg-gray-900"
            >
              <button
                type="button"
                onClick={handleSimulateAttachment}
                title="Attach file"
                className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-colors"
              >
                <Paperclip size={18} />
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 py-2 px-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />

              <button
                type="submit"
                disabled={sending || (!inputText.trim() && !attachment)}
                className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-40 transition-all shadow-md"
              >
                <Send size={16} />
              </button>
            </form>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-400 text-xs">
            Select a conversation on the left to start messaging.
          </div>
        )}
      </div>
    </div>
  );
}
