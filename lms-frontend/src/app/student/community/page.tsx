"use client";
import React, { useState } from "react";
import { MessageSquare, Heart, Share2, TrendingUp, Hash, Users, ShieldCheck } from "lucide-react";

export default function CommunityPage() {
  const [activeTab, setActiveTab] = useState("trending");

  const discussions = [
    {
      id: 1,
      author: "Alex Morgan",
      avatar: "AM",
      role: "Student",
      title: "Help understanding Server Components vs Client Components in Next.js 15",
      content: "I'm struggling to understand exactly when to use 'use client'. If I have a form inside a server component, does the whole page become client-side?",
      channel: "frontend-engineering",
      replies: 14,
      likes: 32,
      time: "2 hours ago",
      instructorReplied: true
    },
    {
      id: 2,
      author: "Dr. Sarah Chen",
      avatar: "SC",
      role: "Instructor",
      title: "Design Pattern Challenge of the Week: Strategy Pattern",
      content: "Let's discuss how the Strategy Pattern can eliminate massive switch statements. Post your refactored code snippets below!",
      channel: "software-architecture",
      replies: 89,
      likes: 156,
      time: "1 day ago",
      isPinned: true
    }
  ];

  const channels = [
    { name: "general-announcements", members: 1204 },
    { name: "frontend-engineering", members: 843 },
    { name: "software-architecture", members: 621 },
    { name: "career-advice", members: 1102 },
    { name: "study-groups", members: 450 },
  ];

  return (
    <div className="max-w-7xl mx-auto flex gap-8 pb-12">
      {/* Sidebar Channels */}
      <div className="w-64 hidden lg:block flex-shrink-0">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Community</h2>
        
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Channels</h3>
            <div className="space-y-1">
              {channels.map(channel => (
                <button key={channel.name} className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <span className="flex items-center gap-2"><Hash size={16} className="text-gray-400" /> {channel.name}</span>
                </button>
              ))}
            </div>
          </div>
          
          <div>
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">Study Groups</h3>
            <div className="space-y-1">
              <button className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <span className="flex items-center gap-2"><Users size={16} className="text-gray-400" /> React Weekend Warriors</span>
              </button>
              <button className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                <span className="flex items-center gap-2"><Users size={16} className="text-gray-400" /> System Design Prep</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Feed */}
      <div className="flex-1 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex bg-white dark:bg-gray-800 rounded-lg p-1 border border-gray-200 dark:border-gray-700 shadow-sm w-full md:w-auto">
            <button className="px-6 py-2 bg-gray-100 dark:bg-gray-700 rounded-md text-sm font-bold flex items-center gap-2 shadow-sm"><TrendingUp size={16} /> Trending</button>
            <button className="px-6 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-md text-sm font-medium">Newest</button>
            <button className="px-6 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white rounded-md text-sm font-medium">My Posts</button>
          </div>
          
          <button className="hidden md:block px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg shadow-sm transition-colors">
            New Discussion
          </button>
        </div>

        <div className="space-y-4">
          {discussions.map((post) => (
            <div key={post.id} className={`bg-white dark:bg-gray-800 border rounded-xl p-6 transition-all hover:border-primary-300 shadow-sm ${post.isPinned ? 'border-primary-300 dark:border-primary-700 ring-1 ring-primary-500/20' : 'border-gray-200 dark:border-gray-700'}`}>
              
              {post.isPinned && (
                <div className="flex items-center gap-1.5 text-primary-600 font-bold text-xs uppercase tracking-wider mb-4">
                  <ShieldCheck size={14} /> Pinned by Instructor
                </div>
              )}
              
              <div className="flex gap-4">
                <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center font-bold text-gray-600 dark:text-gray-300 flex-shrink-0">
                  {post.avatar}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="font-bold text-gray-900 dark:text-white">{post.author}</span>
                    {post.role === 'Instructor' && <span className="bg-primary-100 text-primary-700 dark:bg-primary-900/40 dark:text-primary-400 text-xs px-2 py-0.5 rounded font-bold">Instructor</span>}
                    <span className="text-sm text-gray-500">• {post.time}</span>
                  </div>
                  
                  <span className="text-xs font-bold text-gray-400 hover:text-primary-500 cursor-pointer flex items-center gap-1 mb-3">
                    <Hash size={12} /> {post.channel}
                  </span>
                  
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 leading-tight">{post.title}</h3>
                  <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-4">{post.content}</p>
                  
                  {post.instructorReplied && (
                    <div className="bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-900/30 text-blue-700 dark:text-blue-400 text-xs font-bold px-3 py-2 rounded-lg mb-4 flex items-center gap-2 w-fit">
                      <ShieldCheck size={14} /> An instructor has replied to this thread
                    </div>
                  )}
                  
                  <div className="flex items-center gap-6 pt-4 border-t border-gray-100 dark:border-gray-700/50">
                    <button className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-primary-600 transition-colors">
                      <Heart size={18} /> {post.likes}
                    </button>
                    <button className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-primary-600 transition-colors">
                      <MessageSquare size={18} /> {post.replies} Replies
                    </button>
                    <button className="flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-primary-600 transition-colors ml-auto">
                      <Share2 size={18} /> Share
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
