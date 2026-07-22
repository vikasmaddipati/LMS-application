"use client";
import React, { useState } from "react";
import { 
  MessageSquare, 
  Search, 
  Plus, 
  Phone, 
  Video, 
  MoreVertical, 
  Paperclip,
  Smile,
  Send,
  BrainCircuit,
  Filter,
  Users,
  Megaphone
} from "lucide-react";

export default function InstructorMessagesPage() {
  const [activeTab, setActiveTab] = useState("direct");

  const conversations = [
    { id: 1, name: "Marcus Chen", role: "Student", lastMessage: "Can we review the midterm?", time: "10:42 AM", unread: 2, avatar: "MC" },
    { id: 2, name: "CS401 TAs", role: "Group", lastMessage: "I've graded the first batch.", time: "Yesterday", unread: 0, avatar: "TA" },
    { id: 3, name: "Elena Rodriguez", role: "Student", lastMessage: "Thank you for the extension.", time: "Tuesday", unread: 0, avatar: "ER" },
    { id: 4, name: "Sarah Jenkins (Parent)", role: "Parent", lastMessage: "Will there be extra credit?", time: "Monday", unread: 0, avatar: "SJ" }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-4 pb-12 h-[calc(100vh-8rem)]">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="text-blue-600" size={28} /> Communication Center
          </h1>
        </div>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg text-sm font-bold shadow-sm hover:from-blue-700 hover:to-indigo-700 transition-colors flex items-center gap-2">
            <Plus size={18} /> New Message
          </button>
        </div>
      </div>

      {/* Main Messaging Interface */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden flex h-full">
        
        {/* Sidebar */}
        <div className="w-80 border-r border-gray-200 dark:border-gray-800 flex flex-col bg-gray-50/50 dark:bg-gray-800/30">
          
          <div className="p-4 border-b border-gray-200 dark:border-gray-800">
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input 
                type="text"
                placeholder="Search messages..."
                className="w-full pl-9 pr-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
              {['Direct', 'Groups', 'Announcements'].map(tab => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab.toLowerCase())}
                  className={`px-3 py-1.5 rounded-md text-xs font-bold transition-colors flex-1 text-center ${
                    activeTab === tab.toLowerCase() 
                      ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm" 
                      : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto">
            {conversations.map(chat => (
              <div key={chat.id} className="p-4 border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer transition-colors relative">
                {chat.id === 1 && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500"></div>
                )}
                <div className="flex gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center font-bold text-gray-600 dark:text-gray-300 text-sm shrink-0">
                    {chat.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline mb-0.5">
                      <h4 className={`text-sm truncate ${chat.id === 1 ? 'font-bold text-gray-900 dark:text-white' : 'font-medium text-gray-700 dark:text-gray-300'}`}>
                        {chat.name}
                      </h4>
                      <span className="text-[10px] text-gray-500 whitespace-nowrap">{chat.time}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <p className={`text-xs truncate ${chat.unread > 0 ? 'font-bold text-gray-900 dark:text-gray-100' : 'text-gray-500'}`}>
                        {chat.lastMessage}
                      </p>
                      {chat.unread > 0 && (
                        <span className="w-4 h-4 bg-blue-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center ml-2 shrink-0">
                          {chat.unread}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col bg-white dark:bg-gray-900">
          
          {/* Chat Header */}
          <div className="h-16 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-6 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center font-bold text-gray-600 dark:text-gray-300 text-sm">
                MC
              </div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white">Marcus Chen</h3>
                <p className="text-xs text-green-500 font-medium">Online • Student</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                <Phone size={18} />
              </button>
              <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                <Video size={18} />
              </button>
              <div className="w-px h-6 bg-gray-200 dark:bg-gray-700 mx-1"></div>
              <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
                <MoreVertical size={18} />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/30 dark:bg-gray-900/50">
            
            <div className="flex justify-center">
              <span className="text-xs font-bold text-gray-400 bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">Today</span>
            </div>

            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center font-bold text-gray-600 dark:text-gray-300 text-xs shrink-0 mt-1">
                MC
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl rounded-tl-none border border-gray-100 dark:border-gray-700 shadow-sm max-w-[80%]">
                <p className="text-sm text-gray-800 dark:text-gray-200">Hi Professor, I was looking over my grade for the recent assignment. Can we review it during office hours?</p>
                <span className="text-[10px] text-gray-400 mt-2 block">10:40 AM</span>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center font-bold text-gray-600 dark:text-gray-300 text-xs shrink-0 mt-1">
                MC
              </div>
              <div className="bg-white dark:bg-gray-800 p-4 rounded-2xl rounded-tl-none border border-gray-100 dark:border-gray-700 shadow-sm max-w-[80%]">
                <p className="text-sm text-gray-800 dark:text-gray-200">I specifically wanted to ask about the feedback on the architecture diagram.</p>
                <span className="text-[10px] text-gray-400 mt-2 block">10:42 AM</span>
              </div>
            </div>

            <div className="flex gap-4 flex-row-reverse">
              <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center font-bold text-white text-xs shrink-0 mt-1">
                ME
              </div>
              <div className="bg-blue-600 p-4 rounded-2xl rounded-tr-none shadow-sm max-w-[80%]">
                <p className="text-sm text-white">Of course, Marcus. I have a slot open tomorrow at 2 PM. Would that work for you?</p>
                <span className="text-[10px] text-blue-200 mt-2 block text-right">Just now</span>
              </div>
            </div>

            {/* AI Suggestion */}
            <div className="flex justify-center">
              <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-900/30 rounded-lg p-3 flex items-start gap-3 max-w-[80%]">
                <BrainCircuit size={16} className="text-purple-500 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-purple-800 dark:text-purple-400 mb-1">AI Suggestion</p>
                  <p className="text-xs text-purple-600 dark:text-purple-300 mb-2">Offer to send him a link to book an office hour slot.</p>
                  <button className="text-[10px] font-bold bg-white dark:bg-purple-800 text-purple-700 dark:text-purple-200 px-3 py-1 rounded shadow-sm border border-purple-100 dark:border-purple-700 transition-colors">
                    Insert "Here is my booking link: lms.edu/book/prof"
                  </button>
                </div>
              </div>
            </div>

          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <div className="flex items-end gap-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-2 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition-shadow">
              <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors shrink-0">
                <Paperclip size={18} />
              </button>
              <textarea 
                placeholder="Type a message..."
                className="flex-1 max-h-32 min-h-[40px] bg-transparent resize-none outline-none text-sm py-2 text-gray-800 dark:text-gray-200"
                rows={1}
              ></textarea>
              <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors shrink-0">
                <Smile size={18} />
              </button>
              <button className="p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shrink-0">
                <Send size={16} />
              </button>
            </div>
            <div className="flex justify-between items-center mt-2 px-2">
              <p className="text-[10px] text-gray-400">Press Enter to send, Shift+Enter for new line</p>
              <button className="text-[10px] font-bold text-purple-600 dark:text-purple-400 flex items-center gap-1 hover:underline">
                <BrainCircuit size={12} /> Rewrite with AI
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
