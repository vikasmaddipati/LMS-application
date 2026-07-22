"use client";
import React, { useState } from "react";
import { MessageSquare, Users, BellRing, Search, Phone, Video, Paperclip, MoreVertical, Send } from "lucide-react";

export default function CommunicationPage() {
  const [activeChat, setActiveChat] = useState("teacher_1");

  const contacts = [
    { id: "teacher_1", name: "Dr. Sarah Chen", role: "Academic Advisor", unread: 2, lastMsg: "Emma did a great job today...", time: "10:30 AM" },
    { id: "admin_1", name: "Finance Office", role: "Administration", unread: 0, lastMsg: "Term 2 fee receipt attached.", time: "Yesterday" },
    { id: "transport_1", name: "Transport Dept", role: "Support", unread: 0, lastMsg: "Bus 4B is running on schedule.", time: "Monday" },
  ];

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-8rem)] flex flex-col md:flex-row gap-6 pb-6">
      
      {/* Left Sidebar - Contacts List */}
      <div className="w-full md:w-80 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl flex flex-col overflow-hidden shadow-sm shrink-0">
        
        <div className="p-4 border-b border-gray-100 dark:border-gray-800">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">Messages</h2>
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search conversations..." 
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {contacts.map((contact) => (
            <button
              key={contact.id}
              onClick={() => setActiveChat(contact.id)}
              className={`w-full p-4 flex gap-4 text-left border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                activeChat === contact.id ? 'bg-blue-50 dark:bg-blue-900/10' : ''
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
                <p className="text-xs text-blue-600 mb-1">{contact.role}</p>
                <p className={`text-sm truncate ${contact.unread > 0 ? 'font-bold text-gray-900 dark:text-gray-200' : 'text-gray-500'}`}>
                  {contact.lastMsg}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Right Area - Active Chat */}
      <div className="flex-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl flex flex-col overflow-hidden shadow-sm">
        
        {/* Chat Header */}
        <div className="h-20 p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-white dark:bg-gray-900 shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
              D
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white">Dr. Sarah Chen</h2>
              <p className="text-xs text-gray-500">Academic Advisor • Usually responds within 2 hours</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-gray-500">
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"><Phone size={20} /></button>
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"><Video size={20} /></button>
            <button className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors"><MoreVertical size={20} /></button>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 p-6 overflow-y-auto bg-gray-50/50 dark:bg-gray-900/50 space-y-6">
          <div className="text-center">
            <span className="px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded-full text-xs font-bold text-gray-500">Today</span>
          </div>
          
          <div className="flex justify-end">
            <div className="max-w-[75%] bg-blue-600 text-white p-4 rounded-2xl rounded-tr-sm shadow-sm">
              <p className="text-sm">Hello Dr. Chen, I noticed Emma's physics scores dipped slightly. Should we arrange extra tutoring?</p>
              <p className="text-[10px] text-blue-200 text-right mt-2">09:15 AM</p>
            </div>
          </div>
          
          <div className="flex justify-start">
            <div className="max-w-[75%] bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 p-4 rounded-2xl rounded-tl-sm shadow-sm">
              <p className="text-sm text-gray-900 dark:text-gray-100">Hi Sarah! Emma did a great job today in the lab. I wouldn't worry about the slight dip, it was a particularly challenging unit on Thermodynamics. Let's wait for the next midterm before considering extra tutoring.</p>
              <p className="text-[10px] text-gray-500 text-right mt-2">10:30 AM</p>
            </div>
          </div>
        </div>

        {/* Chat Input */}
        <div className="p-4 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 shrink-0">
          <div className="flex items-end gap-3">
            <button className="p-3 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800 rounded-full transition-colors shrink-0">
              <Paperclip size={20} />
            </button>
            <textarea 
              rows={1}
              placeholder="Type your message..."
              className="flex-1 max-h-32 min-h-[44px] py-3 px-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <button className="p-3 bg-blue-600 text-white hover:bg-blue-700 rounded-full transition-colors shadow-sm shrink-0">
              <Send size={20} />
            </button>
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            <span className="text-xs font-bold text-gray-400 uppercase mr-2 mt-1 shrink-0">AI Suggestions:</span>
            <button className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-full text-xs font-medium hover:bg-gray-200 dark:hover:bg-gray-700 shrink-0 whitespace-nowrap">
              Thank you, that's reassuring.
            </button>
            <button className="px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 rounded-full text-xs font-medium hover:bg-gray-200 dark:hover:bg-gray-700 shrink-0 whitespace-nowrap">
              Can we schedule a quick call?
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
