"use client";
import React, { useState, useEffect } from "react";
import { Hash, Search, Send, UserPlus, Image as ImageIcon, Smile, MoreVertical } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function CommunityPage() {
  const [activeChannel, setActiveChannel] = useState("general");
  const [messages, setMessages] = useState<{ id: string; user: string; text: string; time: string; isMe: boolean }[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const channels = [
    { id: "general", name: "General Discussion" },
    { id: "react-help", name: "React Help" },
    { id: "system-design", name: "System Design" },
    { id: "career-advice", name: "Career Advice" },
  ];

  // Simulated initial load
  useEffect(() => {
    setMessages([
      { id: "1", user: "Alice", text: "Has anyone started the Next.js final project?", time: "10:00 AM", isMe: false },
      { id: "2", user: "Bob", text: "Yeah, I'm stuck on the middleware part.", time: "10:05 AM", isMe: false },
    ]);
  }, [activeChannel]);

  const handleSend = () => {
    if (!input.trim()) return;
    
    // Optimistic UI Update
    const newMsg = {
      id: Date.now().toString(),
      user: "You",
      text: input,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isMe: true
    };
    
    setMessages(prev => [...prev, newMsg]);
    setInput("");

    // Simulate backend response via Socket.IO
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        user: "System",
        text: "Message delivered via Native WebSocket Engine 🚀",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isMe: false
      }]);
    }, 1500);
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] min-h-[600px] bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm">
      
      {/* Sidebar - Channels */}
      <div className="w-64 bg-gray-50 dark:bg-gray-800/50 border-r border-gray-200 dark:border-gray-700 flex flex-col shrink-0">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h2 className="font-bold text-gray-900 dark:text-white">Community</h2>
          <button className="text-gray-500 hover:text-gray-900 dark:hover:text-white">
            <UserPlus size={18} />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-2 mt-2">Channels</div>
          {channels.map(channel => (
            <button
              key={channel.id}
              onClick={() => setActiveChannel(channel.id)}
              className={`w-full flex items-center gap-2 px-2 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeChannel === channel.id 
                ? 'bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white' 
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              <Hash size={16} className={activeChannel === channel.id ? 'text-gray-900 dark:text-white' : 'text-gray-400'} />
              {channel.name}
            </button>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-gray-900">
        
        {/* Chat Header */}
        <div className="h-16 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-6 shrink-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm z-10">
          <div className="flex items-center gap-2">
            <Hash size={20} className="text-gray-400" />
            <h3 className="font-bold text-lg text-gray-900 dark:text-white">
              {channels.find(c => c.id === activeChannel)?.name}
            </h3>
          </div>
          <div className="flex items-center gap-4 text-gray-500">
            <Search size={18} className="cursor-pointer hover:text-gray-900 dark:hover:text-white transition-colors" />
            <MoreVertical size={18} className="cursor-pointer hover:text-gray-900 dark:hover:text-white transition-colors" />
          </div>
        </div>

        {/* Messages List */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-4 group ${msg.isMe ? 'flex-row-reverse' : ''}`}
              >
                <div className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center font-bold text-white shadow-sm ${msg.isMe ? 'bg-indigo-500' : 'bg-rose-500'}`}>
                  {msg.user.charAt(0)}
                </div>
                <div className={`flex flex-col ${msg.isMe ? 'items-end' : 'items-start'} max-w-[70%]`}>
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="font-medium text-sm text-gray-900 dark:text-gray-100">{msg.user}</span>
                    <span className="text-xs text-gray-400">{msg.time}</span>
                  </div>
                  <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                    msg.isMe 
                    ? 'bg-indigo-600 text-white rounded-tr-none' 
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-tl-none border border-gray-200 dark:border-gray-700'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              </motion.div>
            ))}
            
            {isTyping && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-4"
              >
                <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 shrink-0 flex items-center justify-center">
                  <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
                  </div>
                </div>
                <div className="flex flex-col justify-center">
                  <span className="text-xs text-gray-400 italic">Someone is typing...</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Chat Input */}
        <div className="p-4 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 shrink-0">
          <div className="flex items-end gap-2 bg-gray-100 dark:bg-gray-800 rounded-xl p-2 border border-gray-200 dark:border-gray-700 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all">
            <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
              <ImageIcon size={20} />
            </button>
            <textarea
              rows={1}
              placeholder={`Message #${channels.find(c => c.id === activeChannel)?.name}`}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              className="flex-1 bg-transparent resize-none py-2 px-2 focus:outline-none text-gray-900 dark:text-white max-h-32 min-h-[40px] text-sm"
            />
            <button className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
              <Smile size={20} />
            </button>
            <button 
              onClick={handleSend}
              disabled={!input.trim()}
              className={`p-2 rounded-lg transition-all ${
                input.trim() 
                ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm' 
                : 'bg-gray-200 dark:bg-gray-700 text-gray-400'
              }`}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
