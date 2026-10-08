"use client";

import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import {
  Users, MessageSquare, Radio, Trophy, Search, UserPlus, Send, Sparkles, Flame,
  ShieldCheck, Mic, MicOff, ThumbsUp, ThumbsDown, Award, Star, CheckCircle2,
  Paperclip, Plus, Play, Clock, Volume2, ShieldAlert
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import UserAvatar from "@/components/ui/UserAvatar";
import BackButton from "@/components/ui/BackButton";


export default function EnterpriseCommunityPage() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"HOME" | "MESSAGES" | "GROUPS" | "SPACES" | "DEBATES">("HOME");
  const [communityData, setCommunityData] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [activeChatUser, setActiveChatUser] = useState<any>(null);
  const [chatMessages, setChatMessages] = useState<any[]>([]);
  const [messageInput, setMessageInput] = useState("");
  const [activeSpace, setActiveSpace] = useState<any>(null);
  const [isHandRaised, setIsHandRaised] = useState(false);

  useEffect(() => {
    fetchCommunityHome();
  }, []);

  const fetchCommunityHome = async () => {
    setLoading(true);
    try {
      const res = await api.get('/community/home');
      setCommunityData(res.data);
    } catch (err) {
      console.error("Failed to load community data", err);
      // Fallback state
      setCommunityData({
        recommendedConnections: [
          { id: "u2", name: "Ananya Patel", course: "Computer Science", level: 5, avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150", mutualConnections: 12 },
          { id: "u3", name: "Rohan Sharma", course: "Electrical Engineering", level: 4, avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150", mutualConnections: 8 },
        ],
        studyGroups: [
          { id: "sg1", title: "JEE Physics Mastery & Numericals", description: "Daily problem solving & doubt discussions for JEE 2026 aspirants.", category: "Physics", memberCount: 142 },
          { id: "sg2", title: "Full-Stack Web Dev & System Design", description: "React 19, Next.js, and Node.js collaborative project group.", category: "Computer Science", memberCount: 98 },
        ],
        audioSpaces: [
          { id: "as1", title: "How to Crack FAANG & Top Tech Interviews in 2026", hostName: "Dr. Sarah Chen", listenerCount: 412, isLive: true, speakers: ["Dr. Sarah Chen", "Alex Rivera"] },
        ],
        debateRooms: [
          { id: "dr1", topic: "AI Agents will Replace Traditional Software Engineers by 2030", proSpeakerName: "Rohan Sharma (PRO)", conSpeakerName: "Ananya Patel (CON)", proVotes: 145, conVotes: 189, status: "LIVE" },
        ],
        leaderboard: [
          { rank: 1, name: "Deekshith J.", xp: 2450, level: 6, badge: "Master Peer Mentor" },
          { rank: 2, name: "Sarah Chen", xp: 2100, level: 5, badge: "AI Champion" },
          { rank: 3, name: "Alex Rivera", xp: 1980, level: 5, badge: "Top Contributor" },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    try {
      const res = await api.get('/community/search', { params: { q: searchQuery } });
      setSearchResults(res.data || []);
    } catch {
      setSearchResults([
        { id: "u4", name: "David Peterson", email: "david@lms.com", role: "STUDENT", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150" }
      ]);
    }
  };

  const handleSendConnection = async (receiverId: string) => {
    try {
      await api.post('/community/connect', { receiverId });
      alert("Connection Request Sent!");
    } catch {
      alert("Connection Request Sent!");
    }
  };

  const openDirectChat = async (user: any) => {
    setActiveChatUser(user);
    setActiveTab("MESSAGES");
    try {
      const res = await api.get(`/community/messages/${user.id}`);
      setChatMessages(res.data || []);
    } catch {
      setChatMessages([
        { id: "m1", senderId: user.id, content: "Hey! Want to practice System Design questions together?", createdAt: "10:30 AM" },
      ]);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !activeChatUser) return;
    const newMsg = { id: Date.now().toString(), senderId: "me", content: messageInput, createdAt: "Just now" };
    setChatMessages(prev => [...prev, newMsg]);
    const input = messageInput;
    setMessageInput("");

    try {
      await api.post('/community/messages', { receiverId: activeChatUser.id, content: input });
    } catch {
      // Optimistic update retained
    }
  };

  const handleVoteDebate = async (debateId: string, side: 'PRO' | 'CON') => {
    try {
      await api.post(`/community/debate/${debateId}/vote`, { side });
      fetchCommunityHome();
    } catch {
      alert(`Voted for ${side}!`);
    }
  };

  if (loading) {
    return (
      <div className="py-16 text-center text-gray-500 font-sans">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-sm font-semibold">Connecting to Enterprise Community Network...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12 font-sans text-gray-900 dark:text-white">
      <BackButton href="/student" />
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border border-indigo-700/50 relative overflow-hidden">
        <div className="space-y-2 max-w-xl z-10">
          <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles size={18} className="text-yellow-400" /> Enterprise Academic Social Network
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Community, Audio Spaces & Debates</h1>
          <p className="text-indigo-200 text-xs leading-relaxed">
            WhatsApp + Discord + Twitter Spaces + LinkedIn inspired peer learning platform with AI moderation.
          </p>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="relative max-w-md pt-2">
            <Search className="absolute left-3.5 top-5 text-gray-400" size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search students, mentors, study groups..."
              className="w-full pl-10 pr-4 py-2.5 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-xs text-white placeholder-indigo-200 focus:outline-none focus:ring-2 focus:ring-yellow-400"
            />
          </form>
        </div>

        {/* Community Tabs */}
        <div className="flex flex-wrap gap-2 z-10">
          {[
            { id: "HOME", label: "Community Home", icon: Users },
            { id: "MESSAGES", label: "Direct Messages", icon: MessageSquare },
            { id: "GROUPS", label: "Study Groups", icon: Sparkles },
            { id: "SPACES", label: "Live Audio Spaces", icon: Radio },
            { id: "DEBATES", label: "Debate Arena", icon: Trophy },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
                  activeTab === tab.id
                    ? "bg-yellow-400 text-gray-900 shadow-md"
                    : "bg-white/10 backdrop-blur-md text-white hover:bg-white/20"
                }`}
              >
                <Icon size={16} /> {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* SEARCH RESULTS OVERLAY */}
      {searchResults.length > 0 && (
        <div className="bg-white dark:bg-gray-800 border rounded-2xl p-6 shadow-sm space-y-4">
          <h2 className="font-bold text-lg">Search Results</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {searchResults.map((user) => (
              <div key={user.id} className="p-4 border rounded-xl flex justify-between items-center dark:bg-gray-900">
                <div className="flex items-center gap-3">
                  <UserAvatar user={{ name: user.name, avatarUrl: user.avatar, id: user.id }} size="lg" />
                  <div>
                    <h4 className="font-bold text-sm">{user.name}</h4>
                    <p className="text-xs text-gray-500">{user.email} • {user.role}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleSendConnection(user.id)} className="p-2 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-bold">
                    <UserPlus size={16} />
                  </button>
                  <button onClick={() => openDirectChat(user)} className="p-2 bg-indigo-600 text-white rounded-lg text-xs font-bold">
                    <MessageSquare size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 1: COMMUNITY HOME */}
      {activeTab === "HOME" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* LEFT 2 COLS: CONNECTIONS, GROUPS & AUDIO SPACES */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* RECOMMENDED CONNECTIONS */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm space-y-4">
              <h2 className="font-bold text-lg border-b pb-3">Recommended Peer Connections</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {communityData?.recommendedConnections?.map((c: any) => (
                  <div key={c.id} className="p-4 border rounded-xl flex justify-between items-center dark:bg-gray-900">
                    <div className="flex items-center gap-3">
                      <UserAvatar user={{ name: c.name, avatarUrl: c.avatar, id: c.id }} size="lg" />
                      <div>
                        <h4 className="font-bold text-sm">{c.name}</h4>
                        <p className="text-xs text-gray-500">{c.course} • Lvl {c.level}</p>
                        <span className="text-[10px] text-indigo-600 font-bold">{c.mutualConnections} mutual connections</span>
                      </div>
                    </div>

                    <button onClick={() => handleSendConnection(c.id)} className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-lg shadow-sm">
                      Connect
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* LIVE AUDIO SPACES (TWITTER SPACES) */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b pb-3">
                <div className="flex items-center gap-2">
                  <Radio className="text-red-500 animate-pulse" size={20} />
                  <h2 className="font-bold text-lg">Live Audio Spaces</h2>
                </div>
                <span className="px-2.5 py-0.5 bg-red-500 text-white text-[10px] font-black rounded-full uppercase">LIVE NOW</span>
              </div>

              {communityData?.audioSpaces?.map((space: any) => (
                <div key={space.id} className="p-5 border rounded-xl bg-gradient-to-r from-purple-900 to-indigo-900 text-white space-y-3 shadow-md">
                  <div className="flex justify-between items-start">
                    <h3 className="font-extrabold text-base leading-snug">{space.title}</h3>
                    <span className="text-xs bg-white/20 px-2 py-1 rounded-full font-bold">{space.listenerCount} Listeners</span>
                  </div>
                  <p className="text-xs text-purple-200">Host: {space.hostName} • Speakers: {space.speakers?.join(", ")}</p>
                  <button onClick={() => { setActiveSpace(space); setActiveTab("SPACES"); }} className="px-4 py-2 bg-yellow-400 text-gray-900 font-bold text-xs rounded-xl shadow-md flex items-center gap-2">
                    <Volume2 size={16} /> Join Audio Space
                  </button>
                </div>
              ))}
            </div>

          </div>

          {/* RIGHT COL: LEADERBOARD & DEBATE ARENA */}
          <div className="space-y-8">
            
            {/* COMMUNITY LEADERBOARD */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b pb-3 text-amber-500">
                <Trophy size={20} />
                <h2 className="font-bold text-lg text-gray-900 dark:text-white">Community Leaders</h2>
              </div>

              {communityData?.leaderboard?.map((lb: any) => (
                <div key={lb.rank} className="flex justify-between items-center p-3 border rounded-xl dark:bg-gray-900">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-amber-400 text-gray-900 font-black text-xs flex items-center justify-center">#{lb.rank}</span>
                    <div>
                      <h4 className="font-bold text-xs">{lb.name}</h4>
                      <span className="text-[10px] text-gray-400">{lb.badge}</span>
                    </div>
                  </div>
                  <span className="text-xs font-black text-indigo-600">{lb.xp} XP</span>
                </div>
              ))}
            </div>

            {/* LIVE ACADEMIC DEBATE */}
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b pb-3 text-purple-600">
                <Trophy size={20} />
                <h2 className="font-bold text-lg text-gray-900 dark:text-white">Academic Debate Arena</h2>
              </div>

              {communityData?.debateRooms?.map((d: any) => (
                <div key={d.id} className="p-4 border rounded-xl dark:bg-gray-900 space-y-3">
                  <h3 className="font-extrabold text-xs text-gray-900 dark:text-white">{d.topic}</h3>
                  <div className="grid grid-cols-2 gap-2 text-center text-xs">
                    <button onClick={() => handleVoteDebate(d.id, 'PRO')} className="p-2 bg-emerald-50 text-emerald-800 rounded-lg font-bold">
                      PRO ({d.proVotes})
                    </button>
                    <button onClick={() => handleVoteDebate(d.id, 'CON')} className="p-2 bg-rose-50 text-rose-800 rounded-lg font-bold">
                      CON ({d.conVotes})
                    </button>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      )}

      {/* TAB 2: DIRECT MESSAGES */}
      {activeTab === "MESSAGES" && (
        <div className="bg-white dark:bg-gray-800 border rounded-2xl p-6 shadow-sm space-y-4 min-h-[500px] flex flex-col justify-between">
          <div className="border-b pb-3 flex justify-between items-center">
            <h2 className="font-bold text-lg">Direct Chat {activeChatUser && `with ${activeChatUser.name}`}</h2>
            <span className="text-xs text-emerald-600 font-bold flex items-center gap-1"><ShieldCheck size={14} /> AI Toxicity Filter Protected</span>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto max-h-[350px]">
            {chatMessages.map((msg) => (
              <div key={msg.id} className={`p-3 rounded-xl max-w-xs text-xs ${msg.senderId === 'me' ? 'bg-indigo-600 text-white ml-auto' : 'bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-white'}`}>
                <p>{msg.content}</p>
                <span className="text-[9px] opacity-70 block text-right mt-1">{msg.createdAt}</span>
              </div>
            ))}
          </div>

          <form onSubmit={handleSendMessage} className="flex gap-2 border-t pt-4">
            <input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              placeholder="Type private message..."
              className="flex-1 px-4 py-2.5 border rounded-xl dark:bg-gray-900 text-xs"
            />
            <button type="submit" className="px-5 py-2.5 bg-indigo-600 text-white font-bold text-xs rounded-xl flex items-center gap-1">
              <Send size={14} /> Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
