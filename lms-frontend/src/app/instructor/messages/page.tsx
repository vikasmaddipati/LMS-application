"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  MessageSquare, Search, Paperclip, Send, Users, Megaphone,
  Trash2, X, FileText, CheckCheck, User, Sparkles
} from "lucide-react";
import api from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import BackButton from "@/components/BackButton";

export default function InstructorMessagesPage() {
  const [activeTab, setActiveTab] = useState<"direct" | "groups" | "announcements">("direct");
  const [searchQuery, setSearchQuery] = useState("");
  const [conversations, setConversations] = useState<any[]>([]);
  const [selectedConv, setSelectedConv] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputText, setInputText] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState<string | null>(null);
  const [attachmentName, setAttachmentName] = useState<string | null>(null);
  const [showAnnouncementModal, setShowAnnouncementModal] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Announcement state
  const [annTitle, setAnnTitle] = useState("");
  const [annContent, setAnnContent] = useState("");
  const [annTarget, setAnnTarget] = useState("CS401: Advanced System Design (Entire Class)");

  useEffect(() => {
    fetchConversations();
  }, []);

  const fetchConversations = async () => {
    try {
      const res = await api.get('/messages/conversations');
      const list = Array.isArray(res.data?.data)
        ? res.data.data
        : (Array.isArray(res.data) ? res.data : []);
      if (list.length > 0) {
        setConversations(list);
        setSelectedConv(list[0]);
        fetchMessagesForConv(list[0].id);
        return;
      }
    } catch (_) {}

    // Fallback default conversations
    const defaults = [
      {
        id: "conv-student-alex",
        name: "Alex Rivera",
        type: "INDIVIDUAL",
        avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
        unreadCount: 1,
        lastMessage: "Professor, could you check my Red-Black tree rotation submission?",
        lastMessageTime: "2 hours ago",
        email: "alex.rivera@student.com"
      },
      {
        id: "conv-student-priya",
        name: "Priya Sharma",
        type: "INDIVIDUAL",
        avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
        unreadCount: 0,
        lastMessage: "Thank you for the feedback on Dijkstra's Algorithm!",
        lastMessageTime: "Jul 27",
        email: "priya.sharma@student.com"
      },
      {
        id: "conv-class-cs401",
        name: "CS401: Advanced System Design (Entire Class)",
        type: "ENTIRE_CLASS",
        avatar: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=150",
        unreadCount: 2,
        lastMessage: "Reminder: Chapter 4 Load Balancing assignment due Friday!",
        lastMessageTime: "10:15 AM",
        membersCount: 42
      },
      {
        id: "conv-group-react",
        name: "Group A: Frontend Architecture Team",
        type: "GROUP",
        avatar: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=150",
        unreadCount: 0,
        lastMessage: "Alex: Uploaded our React virtualized grid benchmark code.",
        lastMessageTime: "Yesterday",
        membersCount: 6
      }
    ];
    setConversations(defaults);
    setSelectedConv(defaults[0]);
    fetchMessagesForConv(defaults[0].id);
  };

  const fetchMessagesForConv = async (convId: string) => {
    try {
      const res = await api.get(`/messages/${convId}`);
      const list = Array.isArray(res.data?.data)
        ? res.data.data
        : (Array.isArray(res.data) ? res.data : []);
      if (list.length > 0) {
        setMessages(list);
        return;
      }
    } catch (_) {}

    // Fallback seed messages for demo convs
    if (convId === "conv-student-alex") {
      setMessages([
        {
          id: "msg-alex-1",
          senderName: "Alex Rivera",
          content: "Professor, could you check my Red-Black tree rotation submission?",
          createdAt: "2 hours ago",
          isInstructor: false,
          isRead: true
        }
      ]);
    } else {
      setMessages([
        {
          id: "msg-1",
          senderName: "Dr. Sarah Chen",
          content: "Welcome everyone! Today we cover Consistent Hashing and Microservices Architecture.",
          createdAt: "10:00 AM",
          isInstructor: true,
          isRead: true
        },
        {
          id: "msg-2",
          senderName: "Dr. Sarah Chen",
          content: "Reminder: Chapter 4 Load Balancing assignment due Friday!",
          createdAt: "10:15 AM",
          isInstructor: true,
          attachmentUrl: "https://w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
          attachmentName: "System_Design_Guidelines.pdf",
          isRead: true
        }
      ]);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSelectConv = (conv: any) => {
    setSelectedConv(conv);
    fetchMessagesForConv(conv.id);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !attachmentUrl) return;

    const sentText = inputText.trim();
    const currentAttachmentUrl = attachmentUrl;
    const currentAttachmentName = attachmentName;

    const newMsg = {
      id: `msg-${Date.now()}`,
      senderName: "You",
      content: sentText,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isInstructor: true,
      attachmentUrl: currentAttachmentUrl,
      attachmentName: currentAttachmentName,
      isRead: false
    };

    setMessages((prev) => [...prev, newMsg]);
    setInputText("");
    setAttachmentUrl(null);
    setAttachmentName(null);

    // Update conversation last message preview
    setConversations((prev) =>
      prev.map((c) =>
        c.id === selectedConv?.id
          ? { ...c, lastMessage: sentText || `Attachment: ${currentAttachmentName}`, lastMessageTime: "Just now" }
          : c
      )
    );

    try {
      await api.post('/messages/send', {
        conversationId: selectedConv?.id,
        content: sentText,
        attachmentUrl: currentAttachmentUrl,
        attachmentName: currentAttachmentName
      });
    } catch (_) {}
  };

  const handleDeleteMessage = async (msgId: string) => {
    setMessages((prev) => prev.filter((m) => m.id !== msgId));
    try {
      await api.delete(`/messages/${msgId}`);
    } catch (_) {}
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annContent.trim()) return;

    const annMsg = {
      id: `ann-${Date.now()}`,
      senderName: `📢 ANNOUNCEMENT: ${annTitle}`,
      content: annContent,
      createdAt: "Just now",
      isInstructor: true,
      isAnnouncement: true,
      isRead: false
    };

    setMessages((prev) => [...prev, annMsg]);
    setShowAnnouncementModal(false);
    const titleToSend = annTitle;
    const contentToSend = annContent;
    setAnnTitle("");
    setAnnContent("");

    // Update preview for class channel
    setConversations((prev) =>
      prev.map((c) =>
        c.id === "conv-class-cs401"
          ? { ...c, lastMessage: `Announcement: ${titleToSend}`, lastMessageTime: "Just now" }
          : c
      )
    );

    try {
      await api.post('/messages/announcement', {
        title: titleToSend,
        content: contentToSend,
        targetGroup: annTarget
      });
    } catch (_) {}
  };

  // Safe avatar renderer that never leaks raw URLs into the layout
  const renderAvatar = (avatar?: string, name?: string) => {
    const isUrl = avatar && (avatar.startsWith("http://") || avatar.startsWith("https://") || avatar.startsWith("/"));
    const initials = (name || "Chat")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0])
      .join("")
      .toUpperCase() || "CH";

    if (isUrl) {
      return (
        <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 bg-gray-200 dark:bg-gray-700 shadow-xs border border-gray-100 dark:border-gray-800 flex items-center justify-center">
          <img
            src={avatar}
            alt={name || "Avatar"}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>
      );
    }

    return (
      <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-xs">
        {avatar && avatar.length <= 3 ? avatar : initials}
      </div>
    );
  };

  const filteredConversations = conversations.filter((c) => {
    const type = (c.type || "").toUpperCase();
    let matchesTab = false;
    if (activeTab === "announcements") {
      matchesTab = type === "ANNOUNCEMENT" || type === "ENTIRE_CLASS" || c.isAnnouncement;
    } else if (activeTab === "groups") {
      matchesTab = type === "GROUP" || type === "GROUPS" || type === "ENTIRE_CLASS";
    } else if (activeTab === "direct") {
      matchesTab = type === "INDIVIDUAL" || type === "DIRECT" || (!type.includes("GROUP") && !type.includes("CLASS") && !type.includes("ANNOUNCE"));
    }
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      searchQuery === "" ||
      (c.name || "").toLowerCase().includes(q) ||
      (c.lastMessage || "").toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-4 pb-12 h-[calc(100vh-8rem)] font-sans">
      <BackButton href="/instructor" />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="text-indigo-600 dark:text-indigo-400" size={28} /> Communication Center
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">Real-time messaging, class announcements, and individual student inquiries.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowAnnouncementModal(true)}
            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-2xl text-xs font-extrabold shadow-md flex items-center gap-2 cursor-pointer transition-transform active:scale-95"
          >
            <Megaphone size={16} /> Broadcast Announcement
          </button>
        </div>
      </div>

      {/* Main Messaging Layout */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl shadow-xl overflow-hidden flex h-full">
        {/* Left Sidebar Conversations List */}
        <div className="w-80 border-r border-gray-200 dark:border-gray-800 flex flex-col bg-gray-50/60 dark:bg-gray-800/30 shrink-0">
          <div className="p-4 border-b border-gray-200 dark:border-gray-800 space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search conversations..."
                className="w-full pl-9 pr-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-medium text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-1 bg-gray-200/60 dark:bg-gray-900 p-1 rounded-xl">
              {(["direct", "groups", "announcements"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold capitalize transition-all flex-1 text-center cursor-pointer ${
                    activeTab === tab
                      ? "bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 shadow-xs"
                      : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800/60">
            {filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-xs text-gray-400 font-medium">
                No conversations found in {activeTab}.
              </div>
            ) : (
              filteredConversations.map((chat) => {
                const isSelected = selectedConv?.id === chat.id;
                return (
                  <div
                    key={chat.id}
                    onClick={() => handleSelectConv(chat)}
                    className={`p-4 cursor-pointer transition-colors relative flex gap-3 items-center ${
                      isSelected
                        ? "bg-indigo-50/70 dark:bg-indigo-950/40"
                        : "hover:bg-gray-100/60 dark:hover:bg-gray-800/50"
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-600 rounded-r-full"></div>
                    )}

                    {renderAvatar(chat.avatar, chat.name)}

                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline mb-0.5">
                        <h4 className="text-xs font-bold text-gray-900 dark:text-white truncate pr-2">
                          {chat.name}
                        </h4>
                        <span className="text-[10px] text-gray-400 shrink-0">{chat.lastMessageTime}</span>
                      </div>
                      <p className="text-[11px] text-gray-500 truncate leading-relaxed">
                        {chat.lastMessage || "No messages yet"}
                      </p>
                    </div>

                    {chat.unreadCount > 0 && (
                      <span className="w-5 h-5 rounded-full bg-indigo-600 text-white font-black text-[10px] flex items-center justify-center shrink-0">
                        {chat.unreadCount}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Active Chat Window */}
        {selectedConv ? (
          <div className="flex-1 flex flex-col bg-white dark:bg-gray-900 min-w-0">
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center bg-gray-50/40 dark:bg-gray-800/30 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                {renderAvatar(selectedConv.avatar, selectedConv.name)}
                <div className="min-w-0">
                  <h3 className="font-extrabold text-sm text-gray-900 dark:text-white truncate">
                    {selectedConv.name}
                  </h3>
                  <p className="text-[10px] text-emerald-500 font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Real-time Sync Active
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 rounded-full text-[10px] font-black border border-indigo-100 dark:border-indigo-900">
                  {selectedConv.type || "Channel"}
                </span>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.isInstructor ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-md p-4 rounded-3xl space-y-2 shadow-xs relative group ${
                      msg.isAnnouncement
                        ? "bg-gradient-to-r from-purple-900 to-indigo-900 text-white w-full max-w-xl"
                        : msg.isInstructor
                        ? "bg-indigo-600 text-white rounded-br-none"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white rounded-bl-none border border-gray-200 dark:border-gray-700"
                    }`}
                  >
                    <div className="flex justify-between items-center gap-4">
                      <span className="text-[10px] font-extrabold opacity-80">{msg.senderName}</span>
                      <button
                        onClick={() => handleDeleteMessage(msg.id)}
                        className="opacity-0 group-hover:opacity-100 text-red-300 hover:text-red-100 transition-opacity p-1 cursor-pointer"
                        title="Delete Message"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>

                    <p className="text-xs leading-relaxed whitespace-pre-line">{msg.content}</p>

                    {msg.attachmentUrl && (
                      <a
                        href={msg.attachmentUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2.5 bg-black/20 rounded-2xl flex items-center gap-2 text-xs font-bold hover:underline"
                      >
                        <FileText size={16} /> {msg.attachmentName || "Attachment File"}
                      </a>
                    )}

                    <div className="flex justify-end items-center gap-1 text-[9px] opacity-70">
                      <span>{msg.createdAt}</span>
                      {msg.isInstructor && <CheckCheck size={12} className="text-emerald-300" />}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Attached File Preview Chip */}
            {attachmentName && (
              <div className="mx-4 mb-2 p-2 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded-xl flex items-center justify-between text-xs text-indigo-800 dark:text-indigo-200">
                <span className="flex items-center gap-2 font-bold">
                  <FileText size={14} /> Attached: {attachmentName}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAttachmentUrl(null);
                    setAttachmentName(null);
                  }}
                  className="p-1 hover:text-red-500 cursor-pointer"
                  title="Remove attachment"
                >
                  <X size={14} />
                </button>
              </div>
            )}

            {/* Input Footer */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30 flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const fname = prompt("Enter file name to attach (e.g. Chapter4_Notes.pdf):", "Chapter4_Notes.pdf");
                  if (fname) {
                    setAttachmentUrl("https://w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf");
                    setAttachmentName(fname);
                  }
                }}
                className="p-2.5 rounded-2xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 cursor-pointer transition-colors"
                title="Attach Document"
              >
                <Paperclip size={18} />
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-xs font-medium text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />

              <button
                type="submit"
                disabled={!inputText.trim() && !attachmentUrl}
                className="p-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-2xl shadow-md transition-colors cursor-pointer"
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center p-8 text-gray-400 text-xs font-bold">
            Select a conversation to start messaging.
          </div>
        )}
      </div>

      {/* Broadcast Announcement Modal */}
      <AnimatePresence>
        {showAnnouncementModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 font-sans">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 max-w-lg w-full rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl relative"
            >
              <button
                onClick={() => setShowAnnouncementModal(false)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 cursor-pointer"
              >
                <X size={20} />
              </button>

              <div>
                <h3 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                  <Megaphone className="text-purple-600" /> Broadcast Class Announcement
                </h3>
                <p className="text-xs text-gray-500 mt-1">Send a push notification broadcast to your entire class or student team.</p>
              </div>

              <form onSubmit={handleCreateAnnouncement} className="space-y-4">
                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Target Group</label>
                  <select
                    value={annTarget}
                    onChange={(e) => setAnnTarget(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-xs font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="CS401: Advanced System Design (Entire Class)">CS401: Advanced System Design (Entire Class)</option>
                    <option value="Group A: Frontend Architecture Team">Group A: Frontend Architecture Team</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Announcement Header</label>
                  <input
                    type="text"
                    required
                    value={annTitle}
                    onChange={(e) => setAnnTitle(e.target.value)}
                    placeholder="e.g. Mid-Term Examination Schedule Released"
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-xs font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Message Content</label>
                  <textarea
                    rows={4}
                    required
                    value={annContent}
                    onChange={(e) => setAnnContent(e.target.value)}
                    placeholder="Write detailed announcement message..."
                    className="w-full p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-xs font-medium text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-purple-600 hover:bg-purple-500 text-white font-black text-xs rounded-2xl shadow-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Megaphone size={16} /> Broadcast Announcement Now
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
