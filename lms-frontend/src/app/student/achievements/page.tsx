"use client";

import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import BackButton from "@/components/ui/BackButton";
import {
  Trophy, Flame, Star, Award, Zap, CheckCircle2, Sparkles, ArrowRight, Shield, Play, Gift, RefreshCw
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AchievementsPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);

  useEffect(() => {
    fetchGamificationData();
  }, []);

  const fetchGamificationData = async () => {
    setLoading(true);
    try {
      const [statsRes, lbRes] = await Promise.all([
        api.get('/gamification/stats'),
        api.get('/gamification/leaderboard'),
      ]);
      setData(statsRes.data);
      setLeaderboard(lbRes.data || []);
    } catch (err) {
      console.error("Failed to fetch gamification data", err);
      // Fallback state
      setData({
        stats: { xp: 1250, level: 4, streakDays: 14, coins: 320, rankTitle: "Scholar III" },
        badges: [
          { id: "1", badgeName: "First Steps", badgeIcon: "🚀", category: "Milestone" },
          { id: "2", badgeName: "7-Day Streak Master", badgeIcon: "🔥", category: "Consistency" },
          { id: "3", badgeName: "Quiz Master", badgeIcon: "🏆", category: "Academic" },
          { id: "4", badgeName: "AI Explorer", badgeIcon: "🤖", category: "Technology" },
        ],
        missions: [
          { id: "m1", title: "Complete 1 Lesson on System Design", xpReward: 50, isCompleted: true },
          { id: "m2", title: "Solve 1 Doubt using AI Tutor", xpReward: 30, isCompleted: false },
          { id: "m3", title: "Achieve > 80% on Daily Speed Quiz", xpReward: 75, isCompleted: false },
        ],
        recommendations: [
          { id: "r1", itemType: "COURSE", title: "Distributed Systems Architecture", description: "Based on your 98% match in System Design & React", matchScore: 98, reason: "Next step for Software Engineering Track" },
          { id: "r2", itemType: "QUIZ", title: "Calculus Revision Speed Test", description: "AI identified 12% accuracy drop in Integration", matchScore: 94, reason: "Weak topic practice recommendation" },
          { id: "r3", itemType: "VIDEO", title: "15-Min Summary: Organic Chemistry", description: "One-page visual summary lecture", matchScore: 91, reason: "High-yield exam topic" },
        ],
      });
      setLeaderboard([
        { rank: 1, name: "Deekshith J.", xp: 3450, level: 11, avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100", title: "Master II" },
        { rank: 2, name: "Priya Sharma", xp: 3120, level: 10, avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100", title: "Scholar I" },
        { rank: 3, name: "Rahul Verma", xp: 2890, level: 9, avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100", title: "Scholar I" },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteMission = async (missionId: string) => {
    try {
      await api.post('/gamification/mission/complete', { missionId });
      fetchGamificationData();
    } catch {
      if (data?.missions) {
        setData({
          ...data,
          missions: data.missions.map((m: any) => m.id === missionId ? { ...m, isCompleted: true } : m),
          stats: { ...data.stats, xp: data.stats.xp + 50 },
        });
      }
    }
  };

  const handleAddXpDemo = async () => {
    try {
      await api.post('/gamification/add-xp', { amount: 100 });
      fetchGamificationData();
    } catch {
      if (data?.stats) {
        setData({ ...data, stats: { ...data.stats, xp: data.stats.xp + 100 } });
      }
    }
  };

  if (loading) {
    return (
      <div className="py-12 text-center text-gray-500 font-sans">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-sm font-medium">Loading Gamification & AI Recommendations...</p>
      </div>
    );
  }

  const stats = data?.stats || { xp: 1250, level: 4, streakDays: 14, coins: 320, rankTitle: "Scholar III" };
  const xpForNextLevel = 300;
  const currentXpProgress = stats.xp % xpForNextLevel;
  const progressPct = Math.min(100, Math.round((currentXpProgress / xpForNextLevel) * 100));

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 font-sans text-gray-900 dark:text-white">
      <BackButton label="Back to Dashboard" fallbackUrl="/student" />

      {/* Gamification Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 relative overflow-hidden border border-indigo-700/50">
        <div className="space-y-2 max-w-xl z-10">
          <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
            <Trophy size={18} className="text-yellow-400" /> Rank: {stats.rankTitle} • Level {stats.level}
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Gamification & Rewards</h1>
          <p className="text-indigo-200 text-xs leading-relaxed">
            Earn XP, complete daily missions, maintain learning streaks, and unlock exclusive badges.
          </p>

          {/* XP Progress Bar */}
          <div className="pt-2 max-w-md space-y-1">
            <div className="flex justify-between text-xs font-bold text-indigo-200">
              <span>Level {stats.level} ({stats.xp} XP)</span>
              <span>Level {stats.level + 1}</span>
            </div>
            <div className="w-full h-3 bg-indigo-950 rounded-full overflow-hidden border border-indigo-700/50">
              <div className="h-full bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full transition-all duration-500" style={{ width: `${progressPct}%` }}></div>
            </div>
          </div>
        </div>

        {/* Quick Stats Badges */}
        <div className="flex flex-wrap gap-4 z-10">
          <div className="bg-white/10 backdrop-blur-md px-5 py-4 rounded-2xl border border-white/10 text-center">
            <span className="text-2xl font-black text-orange-400 flex items-center justify-center gap-1">
              <Flame size={20} /> {stats.streakDays}
            </span>
            <span className="text-[10px] uppercase font-bold text-indigo-200">Day Streak</span>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-5 py-4 rounded-2xl border border-white/10 text-center">
            <span className="text-2xl font-black text-yellow-400 flex items-center justify-center gap-1">
              <Star size={20} /> {stats.coins}
            </span>
            <span className="text-[10px] uppercase font-bold text-indigo-200">Coins</span>
          </div>

          <button onClick={handleAddXpDemo} className="bg-yellow-400 hover:bg-yellow-300 text-gray-900 px-5 py-4 rounded-2xl font-black text-xs shadow-lg flex items-center gap-2">
            <Zap size={18} /> +100 XP Demo
          </button>
        </div>
      </div>

      {/* Netflix-Style AI Recommendations Row */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
          <Sparkles size={20} />
          <h2 className="font-extrabold text-xl">Netflix-Style AI Recommended For You</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {data?.recommendations?.map((item: any) => (
            <div key={item.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 space-y-4 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
              <div className="flex justify-between items-start">
                <span className="px-3 py-1 bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 rounded-full text-xs font-extrabold">
                  {item.matchScore}% Match
                </span>
                <span className="text-xs font-bold text-gray-400 uppercase">{item.itemType}</span>
              </div>
              <div>
                <h3 className="font-bold text-base text-gray-900 dark:text-white group-hover:text-indigo-600 transition-colors">{item.title}</h3>
                <p className="text-xs text-gray-500 mt-1">{item.description}</p>
              </div>
              <div className="pt-2 border-t flex justify-between items-center text-xs">
                <span className="text-gray-400 font-medium">{item.reason}</span>
                <ArrowRight size={16} className="text-indigo-600" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Grid: Daily Missions & Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Daily Missions */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 space-y-6 shadow-sm">
          <div className="flex justify-between items-center border-b pb-4">
            <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
              <Gift size={20} className="text-indigo-600" /> Daily Missions
            </h3>
            <span className="text-xs text-gray-400 font-bold">Resets in 8h</span>
          </div>

          <div className="space-y-4">
            {data?.missions?.map((m: any) => (
              <div key={m.id} className="p-4 border rounded-xl dark:bg-gray-900 flex justify-between items-center gap-4">
                <div>
                  <h4 className="font-bold text-xs text-gray-900 dark:text-white">{m.title}</h4>
                  <span className="text-xs font-bold text-yellow-600 dark:text-yellow-400">+{m.xpReward} XP</span>
                </div>
                {!m.isCompleted ? (
                  <button onClick={() => handleCompleteMission(m.id)} className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold">
                    Claim XP
                  </button>
                ) : (
                  <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-100 dark:bg-emerald-950 px-3 py-1 rounded-full">
                    <CheckCircle2 size={14} /> Done
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Leaderboard Table */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 space-y-6 shadow-sm">
          <div className="flex justify-between items-center border-b pb-4">
            <div>
              <h3 className="font-bold text-lg text-gray-900 dark:text-white">Campus & Global Leaderboard</h3>
              <p className="text-xs text-gray-500">Top learners based on weekly XP achievements.</p>
            </div>
            <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold">Weekly Rank</span>
          </div>

          <div className="space-y-3">
            {leaderboard.map((lb) => (
              <div key={lb.rank} className="flex items-center justify-between p-3.5 border rounded-xl dark:bg-gray-900">
                <div className="flex items-center gap-4">
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center font-extrabold text-xs ${
                    lb.rank === 1 ? 'bg-yellow-400 text-gray-900' :
                    lb.rank === 2 ? 'bg-slate-300 text-gray-900' :
                    lb.rank === 3 ? 'bg-amber-600 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300'
                  }`}>
                    {lb.rank}
                  </span>
                  <div>
                    <h4 className="font-bold text-sm text-gray-900 dark:text-white">{lb.name}</h4>
                    <span className="text-[10px] text-gray-400">{lb.title} • Level {lb.level}</span>
                  </div>
                </div>

                <div className="font-mono font-black text-sm text-indigo-600 dark:text-indigo-400">
                  {lb.xp.toLocaleString()} XP
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Badges Collection Grid */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6 space-y-4 shadow-sm">
        <h3 className="font-bold text-lg text-gray-900 dark:text-white">Unlocked Badges Showcase</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {data?.badges?.map((b: any) => (
            <div key={b.id} className="p-4 border rounded-xl bg-gray-50 dark:bg-gray-900 flex flex-col items-center text-center space-y-2">
              <span className="text-3xl">{b.badgeIcon}</span>
              <h4 className="font-bold text-xs text-gray-900 dark:text-white">{b.badgeName}</h4>
              <span className="text-[10px] font-bold text-indigo-500 uppercase">{b.category}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
