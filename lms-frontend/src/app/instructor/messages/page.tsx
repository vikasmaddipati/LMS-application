"use client";

import React, { useState, useEffect } from "react";
import {
  MessageSquare, Search, Plus, Phone, Video, MoreVertical, Paperclip,
  Smile, Send, BrainCircuit, Filter, Users, Megaphone, Trash2, Check,
  X, Sparkles, FileText, CheckCheck, AlertCircle
} from "lucide-react";
import api from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";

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
      const list = res.data || [];
      setConversations(list);
      if (list.length > 0) {
        setSelectedConv(list[0]);
        fetchMessagesForConv(list[0].id);
      }
    } catch {
      // Seed default conversations
      const defaults = [
        {
          id: "conv-class-cs401",
          name: "CS401: Advanced System Design (Entire Class)",
          type: "groups",
          avatar: "CS",
          unreadCount: 2,
          lastMessage: "Reminder: Chapter 4 Load Balancing assignment due Friday!",
          lastMessageTime: "10:15 AM",
          membersCount: 42
        },
        {
          id: "conv-group-react",
          name: "Group A: Frontend Architecture Team",
          type: "groups",
          avatar: "FA",
          unreadCount: 0,
          lastMessage: "Alex: Uploaded our React virtualized grid benchmark code.",
          lastMessageTime: "Yesterday",
          membersCount: 6
        },
        {
          id: "conv-student-alex",
          name: "Alex Rivera",
          type: "direct",
          avatar: "AR",
          unreadCount: 1,
          lastMessage: "Professor, could you check my Red-Black tree rotation submission?",
          lastMessageTime: "2 hours ago",
          email: "alex.rivera@student.com"
        },
        {
          id: "conv-student-priya",
          name: "Priya Sharma",
          type: "direct",
          avatar: "PS",
          unreadCount: 0,
          lastMessage: "Thank you for the feedback on Dijkstra's Algorithm!",
          lastMessageTime: "Jul 27",
          email: "priya.sharma@student.com"
        }
      ];
      setConversations(defaults);
      setSelectedConv(defaults[0]);
      fetchMessagesForConv(defaults[0].id);
    }
  };

  const fetchMessagesForConv = async (convId: string) => {
    try {
      const res = await api.get(`/messages/${convId}`);
      setMessages(res.data || []);
    } catch {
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

  const handleSelectConv = (conv: any) => {
    setSelectedConv(conv);
    fetchMessagesForConv(conv.id);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !attachmentUrl) return;

    const newMsg = {
      id: `msg-${Date.now()}`,
      senderName: "You",
      content: inputText,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isInstructor: true,
      attachmentUrl,
      attachmentName,
      isRead: false
    };

    setMessages((prev) => [...prev, newMsg]);
    const sentText = inputText;
    setInputText("");
    setAttachmentUrl(null);
    setAttachmentName(null);

    try {
      await api.post('/messages/send', {
        conversationId: selectedConv?.id,
        content: sentText,
        attachmentUrl,
        attachmentName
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
    setAnnTitle("");
    setAnnContent("");

    try {
      await api.post('/messages/announcement', {
        title: annTitle,
        content: annContent,
        targetGroup: annTarget
      });
    } catch (_) {}
  };

  const filteredConversations = conversations.filter((c) => {
    const matchesTab = activeTab === "announcements" ? true : c.type?.toLowerCase() === activeTab.toLowerCase() || (activeTab === "groups" && c.type === "ENTIRE_CLASS");
    const matchesSearch = searchQuery === "" || c.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-4 pb-12 h-[calc(100vh-8rem)] font-sans">
      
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
            className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-2xl text-xs font-extrabold shadow-md flex items-center gap-2 cursor-pointer"
          >
            <Megaphone size={16} /> Broadcast Announcement
          </button>
        </div>
      </div>

      {/* Main Messaging Layout */}
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl shadow-xl overflow-hidden flex h-full">
        
        {/* Left Sidebar Conversations List */}
        <div className="w-80 border-r border-gray-100 dark:border-gray-800 flex flex-col bg-gray-50/50 dark:bg-gray-800/30">
          <div className="p-4 border-b border-gray-100 dark:border-gray-800 space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search conversations..."
                className="w-full pl-9 pr-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-1 bg-gray-200/60 dark:bg-gray-900 p-1 rounded-xl">
              {(["direct", "groups", "announcements"] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold capitalize transition-all flex-1 text-center ${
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
            {filteredConversations.map((chat) => {
              const isSelected = selectedConv?.id === chat.id;
              return (
                <div
                  key={chat.id}
                  onClick={() => handleSelectConv(chat)}
                  className={`p-4 cursor-pointer transition-colors relative flex gap-3 items-center ${
                    isSelected
                      ? "bg-indigo-50/70 dark:bg-indigo-950/40"
                      : "hover:bg-gray-100/50 dark:hover:bg-gray-800/50"
                  }`}
                >
                  {isSelected && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-600 rounded-r-full"></div>
                  )}

                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow-sm">
                    {chat.avatar || "CS"}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-0.5">
                      <h4 className="text-xs font-extrabold text-gray-900 dark:text-white truncate">
                        {chat.name}
                      </h4>
                      <span className="text-[10px] text-gray-400 shrink-0">{chat.lastMessageTime}</span>
                    </div>
                    <p className="text-[11px] text-gray-500 truncate">{chat.lastMessage}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Active Chat Window */}
        {selectedConv ? (
          <div className="flex-1 flex flex-col bg-white dark:bg-gray-900">
            {/* Chat Header */}
            <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50/30 dark:bg-gray-800/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 text-white font-black text-xs flex items-center justify-center">
                  {selectedConv.avatar || "CS"}
                </div>
                <div>
                  <h3 className="font-extrabold text-sm text-gray-900 dark:text-white">{selectedConv.name}</h3>
                  <p className="text-[10px] text-emerald-500 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span> Real-time Sync Active
                  </p>
                </div>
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
                    className={`max-w-md p-4 rounded-3xl space-y-2 shadow-sm relative group ${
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
            </div>

            {/* Input Footer */}
            <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30 flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setAttachmentUrl("https://w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf");
                  setAttachmentName("Lecture_Notes.pdf");
                }}
                className="p-2.5 rounded-2xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 cursor-pointer"
                title="Attach Document"
              >
                <Paperclip size={18} />
              </button>

              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 px-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-xs font-bold text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />

              <button
                type="submit"
                className="p-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl shadow-lg transition-colors cursor-pointer"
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
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400"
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
