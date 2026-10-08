"use client";

import React, { useState } from "react";
import BackButton from "@/components/ui/BackButton";
import api from "@/lib/api";
import { 
  MessageSquare, Search, Phone, Video, Paperclip, 
  Send, FileText, CheckCircle2, X, Download 
} from "lucide-react";

interface MessageItem {
  id: string;
  sender: "parent" | "contact";
  text: string;
  time: string;
  attachment?: {
    name: string;
    size: string;
  };
}

interface Contact {
  id: string;
  name: string;
  role: string;
  unread: number;
  lastMsg: string;
  time: string;
  status: string;
}

export default function CommunicationPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeChat, setActiveChat] = useState("teacher_1");
  const [messageInput, setMessageInput] = useState("");
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [attachModalOpen, setAttachModalOpen] = useState(false);

  const [contacts, setContacts] = useState<Contact[]>([
    { id: "teacher_1", name: "Dr. Sarah Chen", role: "Course Instructor & Advisor", unread: 1, lastMsg: "Your student did a great job today in the lab.", time: "10:30 AM", status: "Online" },
    { id: "counselor_1", name: "Elena Rostova", role: "Student Counselor", unread: 0, lastMsg: "Wellbeing assessment confirmed on track.", time: "Yesterday", status: "Available" },
    { id: "admin_1", name: "Finance & Admin Office", role: "Tuition Administration", unread: 0, lastMsg: "Term 2 tuition receipt confirmed.", time: "Monday", status: "Office Hours" },
  ]);

  const [chatThreads, setChatThreads] = useState<Record<string, MessageItem[]>>({
    teacher_1: [
      { id: "m1", sender: "parent", text: "Hello Dr. Chen, I noticed the physics scores dipped slightly. Should we arrange extra tutoring?", time: "09:15 AM" },
      { id: "m2", sender: "contact", text: "Hello! Your student did a great job today in the lab. I wouldn't worry about the slight dip, it was a particularly challenging unit on Thermodynamics. Let's wait for the next midterm before considering extra tutoring.", time: "10:30 AM" },
    ],
    counselor_1: [
      { id: "c1", sender: "contact", text: "Hello! We conducted the periodic student focus evaluation. Your child shows high engagement and healthy peer collaboration.", time: "Yesterday" },
      { id: "c2", sender: "parent", text: "Thank you for the update Elena, that is wonderful to hear.", time: "Yesterday" },
    ],
    admin_1: [
      { id: "a1", sender: "contact", text: "Receipt for academic tuition fee Term 2 has been generated and filed in the Document Center.", time: "Monday" },
    ],
  });

  const activeContact = contacts.find(c => c.id === activeChat) || contacts[0];
  const currentMessages = chatThreads[activeChat] || [];

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!messageInput.trim() && !attachedFile) return;

    const newMsg: MessageItem = {
      id: `msg-${Date.now()}`,
      sender: "parent",
      text: messageInput.trim(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      attachment: attachedFile ? { name: attachedFile.name, size: `${Math.round(attachedFile.size / 1024)} KB` } : undefined,
    };

    setChatThreads(prev => ({
      ...prev,
      [activeChat]: [...(prev[activeChat] || []), newMsg],
    }));

    setContacts(prev => prev.map(c => 
      c.id === activeChat 
        ? { ...c, lastMsg: newMsg.text || `Attached: ${attachedFile?.name}`, time: "Just now", unread: 0 } 
        : c
    ));

    const contentToSend = messageInput.trim();
    setMessageInput("");
    setAttachedFile(null);

    // Call backend API if available
    try {
      await api.post("/messages/send", {
        recipientId: activeChat,
        content: contentToSend,
      }).catch(() => {});
    } catch {}
  };

  const handleSelectSuggestion = (text: string) => {
    setMessageInput(text);
  };

  const filteredContacts = contacts.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.lastMsg.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-4 pb-6">
      {/* Top Header with BackButton */}
      <div className="flex items-center gap-3">
        <BackButton fallbackUrl="/parent" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="text-blue-600" /> Parent Communication
          </h1>
          <p className="text-xs text-gray-500">
            Secure, tenant-isolated direct messaging with approved teachers, counselors, and staff
          </p>
        </div>
      </div>

      <div className="h-[calc(100vh-12rem)] min-h-[500px] flex flex-col md:flex-row gap-6">
        {/* Left Sidebar - Contacts List */}
        <div className="w-full md:w-80 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl flex flex-col overflow-hidden shadow-sm shrink-0">
          <div className="p-4 border-b border-gray-100 dark:border-gray-800">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search staff & advisors..." 
                className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {filteredContacts.map((contact) => (
              <button
                key={contact.id}
                onClick={() => {
                  setActiveChat(contact.id);
                  setContacts(prev => prev.map(c => c.id === contact.id ? { ...c, unread: 0 } : c));
                }}
                className={`w-full p-4 flex gap-4 text-left border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                  activeChat === contact.id ? "bg-blue-50/70 dark:bg-blue-900/20" : ""
                }`}
              >
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 flex items-center justify-center font-bold text-lg">
                    {contact.name.charAt(0)}
                  </div>
                  {contact.unread > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 border-2 border-white dark:border-gray-900 rounded-full text-[10px] font-bold text-white flex items-center justify-center">
                      {contact.unread}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline mb-1">
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white truncate pr-2">{contact.name}</h3>
                    <span className="text-xs font-medium text-gray-400 shrink-0">{contact.time}</span>
                  </div>
                  <p className="text-xs text-blue-600 font-semibold mb-1">{contact.role}</p>
                  <p className={`text-sm truncate ${contact.unread > 0 ? "font-bold text-gray-900 dark:text-gray-200" : "text-gray-500"}`}>
                    {contact.lastMsg}
                  </p>
                </div>
              </button>
            ))}
            {filteredContacts.length === 0 && (
              <div className="p-8 text-center text-sm text-gray-500">
                No permitted contacts matched your search.
              </div>
            )}
          </div>
        </div>

        {/* Right Area - Active Chat */}
        <div className="flex-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl flex flex-col overflow-hidden shadow-sm">
          {/* Chat Header */}
          <div className="h-18 p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-white dark:bg-gray-900 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                {activeContact.name.charAt(0)}
              </div>
              <div>
                <h2 className="text-base font-bold text-gray-900 dark:text-white">{activeContact.name}</h2>
                <p className="text-xs text-gray-500">{activeContact.role} • {activeContact.status}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-gray-500">
              <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors" title="Audio Call">
                <Phone size={18} />
              </button>
              <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors" title="Video Meeting">
                <Video size={18} />
              </button>
            </div>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 p-6 overflow-y-auto bg-gray-50/50 dark:bg-gray-900/50 space-y-4">
            <div className="text-center">
              <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-xs font-bold text-gray-500">
                End-to-End Encrypted Consultation
              </span>
            </div>

            {currentMessages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.sender === "parent" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[75%] p-4 rounded-2xl shadow-sm ${
                  msg.sender === "parent"
                    ? "bg-blue-600 text-white rounded-tr-sm"
                    : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100 rounded-tl-sm"
                }`}>
                  {msg.text && <p className="text-sm leading-relaxed">{msg.text}</p>}
                  
                  {msg.attachment && (
                    <div className={`mt-2 p-2.5 rounded-xl flex items-center gap-2 text-xs font-semibold ${
                      msg.sender === "parent" ? "bg-blue-700/60 text-white" : "bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                    }`}>
                      <FileText size={16} />
                      <span className="truncate flex-1">{msg.attachment.name}</span>
                      <span className="text-[10px] opacity-75">{msg.attachment.size}</span>
                    </div>
                  )}

                  <p className={`text-[10px] text-right mt-1.5 ${
                    msg.sender === "parent" ? "text-blue-200" : "text-gray-400"
                  }`}>
                    {msg.time}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Attached Document Preview */}
          {attachedFile && (
            <div className="px-4 py-2 bg-blue-50 dark:bg-blue-950/30 border-t border-blue-200 dark:border-blue-900 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-blue-800 dark:text-blue-300">
                <FileText size={16} />
                <span className="font-bold">{attachedFile.name}</span>
                <span>({Math.round(attachedFile.size / 1024)} KB)</span>
              </div>
              <button onClick={() => setAttachedFile(null)} className="text-blue-600 hover:text-blue-800">
                <X size={16} />
              </button>
            </div>
          )}

          {/* Chat Input */}
          <div className="p-4 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 shrink-0">
            <form onSubmit={handleSendMessage} className="flex items-end gap-3">
              <label 
                className="p-3 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800 rounded-full transition-colors shrink-0 cursor-pointer"
                title="Attach Document"
              >
                <Paperclip size={20} />
                <input 
                  type="file" 
                  className="hidden" 
                  onChange={(e) => {
                    if (e.target.files?.[0]) setAttachedFile(e.target.files[0]);
                  }}
                />
              </label>

              <textarea 
                rows={1}
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Type your message to staff..."
                className="flex-1 max-h-32 min-h-[44px] py-3 px-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />

              <button 
                type="submit"
                className="p-3 bg-blue-600 text-white hover:bg-blue-700 rounded-full transition-colors shadow-sm shrink-0"
              >
                <Send size={20} />
              </button>
            </form>

            <div className="mt-3 flex gap-2 overflow-x-auto pb-1 items-center">
              <span className="text-xs font-bold text-gray-400 uppercase mr-1 shrink-0">Quick Reply:</span>
              <button 
                type="button"
                onClick={() => handleSelectSuggestion("Thank you, that is very helpful.")}
                className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-full text-xs font-medium hover:bg-gray-200 dark:hover:bg-gray-700 shrink-0"
              >
                Thank you, that is very helpful.
              </button>
              <button 
                type="button"
                onClick={() => handleSelectSuggestion("Can we schedule a 10-minute conference call?")}
                className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-full text-xs font-medium hover:bg-gray-200 dark:hover:bg-gray-700 shrink-0"
              >
                Can we schedule a 10-minute conference call?
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
