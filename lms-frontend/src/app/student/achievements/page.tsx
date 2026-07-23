"use client";
import React, { useState, useEffect } from "react";
import { Award, Flame, Zap, Trophy, Star, ChevronRight, CheckCircle2, MessageSquare } from "lucide-react";
import axios from "axios";
import Link from "next/link";

export default function AchievementsPage() {
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get("/gamification/student/me");
      setProfile(res.data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogActivity = async () => {
    try {
      const res = await axios.post("/gamification/student/me/activity");
      setProfile(res.data.data);
      setMessage({ text: "Activity logged! +10 points.", type: 'success' });
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      console.error(err);
      setMessage({ text: "Failed to log activity.", type: 'error' });
      setTimeout(() => setMessage(null), 3000);
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center text-gray-500 font-bold animate-pulse">Loading achievements...</div>;
  }

  const currentStreak = profile?.currentStreak || 0;
  const rewardPoints = profile?.rewardPoints || 0;
  const longestStreak = profile?.longestStreak || 0;

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {message && (
        <div className={`p-4 rounded-xl shadow-sm text-sm font-bold flex items-center justify-center ${message.type === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
          {message.text}
        </div>
      )}

      {/* Header & Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Title */}
        <div className="md:col-span-3 flex justify-between items-center bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-8 text-white shadow-lg">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Trophy size={32} className="text-yellow-400" /> My Achievements
            </h1>
            <p className="mt-2 text-indigo-100 max-w-lg">Keep up the great work! Complete lessons, ace quizzes, and maintain your daily streak to earn exclusive badges.</p>
          </div>
          <button 
            onClick={handleLogActivity}
            className="hidden sm:flex items-center gap-2 px-6 py-3 bg-white text-indigo-600 rounded-xl font-bold hover:bg-indigo-50 transition-colors shadow-sm"
          >
            <Zap size={20} /> Log Activity 
          </button>
        </div>

        {/* Stat Cards */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-500">
            <Flame size={32} />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 dark:text-gray-400">Current Streak</p>
            <h2 className="text-3xl font-black text-gray-900 dark:text-white">{currentStreak} <span className="text-lg font-bold text-gray-400">days</span></h2>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-500">
            <Star size={32} />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 dark:text-gray-400">Reward Points</p>
            <h2 className="text-3xl font-black text-gray-900 dark:text-white">{rewardPoints} <span className="text-lg font-bold text-gray-400">pts</span></h2>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center text-purple-500">
            <Award size={32} />
          </div>
          <div>
            <p className="text-sm font-bold text-gray-500 dark:text-gray-400">Longest Streak</p>
            <h2 className="text-3xl font-black text-gray-900 dark:text-white">{longestStreak} <span className="text-lg font-bold text-gray-400">days</span></h2>
          </div>
        </div>

      </div>

      {/* Badges Section */}
      <div className="bg-white dark:bg-gray-900 rounded-3xl p-8 shadow-sm border border-gray-100 dark:border-gray-800">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Award className="text-indigo-500" /> Badge Collection
          </h2>
          <span className="text-sm font-bold text-gray-500 bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full">
            {profile?.badges?.length || 0} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
          
          {/* Example Badges (Since we didn't seed the DB with badges, we'll hardcode UI placeholders for the demo) */}
          <div className={`flex flex-col items-center p-4 rounded-2xl border-2 transition-all ${currentStreak >= 3 ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/10' : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 opacity-60 grayscale'}`}>
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-white mb-3 shadow-lg relative">
              <Flame size={36} />
              {currentStreak >= 3 && <div className="absolute -bottom-1 -right-1 bg-green-500 text-white rounded-full p-0.5 border-2 border-white"><CheckCircle2 size={16} /></div>}
            </div>
            <h3 className="font-bold text-gray-900 dark:text-white text-center text-sm">3-Day Streak</h3>
            <p className="text-xs text-gray-500 text-center mt-1">Study for 3 days in a row</p>
          </div>

          <div className={`flex flex-col items-center p-4 rounded-2xl border-2 transition-all ${rewardPoints >= 100 ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/10' : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 opacity-60 grayscale'}`}>
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-white mb-3 shadow-lg relative">
              <Star size={36} />
              {rewardPoints >= 100 && <div className="absolute -bottom-1 -right-1 bg-green-500 text-white rounded-full p-0.5 border-2 border-white"><CheckCircle2 size={16} /></div>}
            </div>
            <h3 className="font-bold text-gray-900 dark:text-white text-center text-sm">Century Club</h3>
            <p className="text-xs text-gray-500 text-center mt-1">Earn your first 100 points</p>
          </div>

          <div className={`flex flex-col items-center p-4 rounded-2xl border-2 transition-all ${currentStreak >= 7 ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/10' : 'border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 opacity-60 grayscale'}`}>
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-400 to-indigo-500 flex items-center justify-center text-white mb-3 shadow-lg relative">
              <Zap size={36} />
              {currentStreak >= 7 && <div className="absolute -bottom-1 -right-1 bg-green-500 text-white rounded-full p-0.5 border-2 border-white"><CheckCircle2 size={16} /></div>}
            </div>
            <h3 className="font-bold text-gray-900 dark:text-white text-center text-sm">Unstoppable</h3>
            <p className="text-xs text-gray-500 text-center mt-1">7-day learning streak</p>
          </div>

          <div className="flex flex-col items-center p-4 rounded-2xl border-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 opacity-60 grayscale">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center text-white mb-3 shadow-inner">
              <Award size={36} />
            </div>
            <h3 className="font-bold text-gray-900 dark:text-white text-center text-sm">Course Master</h3>
            <p className="text-xs text-gray-500 text-center mt-1">Complete your first full course</p>
          </div>

          <div className="flex flex-col items-center p-4 rounded-2xl border-2 border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 opacity-60 grayscale">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gray-400 to-gray-600 flex items-center justify-center text-white mb-3 shadow-inner">
              <MessageSquare size={36} />
            </div>
            <h3 className="font-bold text-gray-900 dark:text-white text-center text-sm">Helpful Peer</h3>
            <p className="text-xs text-gray-500 text-center mt-1">Answer 5 peer questions</p>
          </div>

        </div>
      </div>
    </div>
  );
}
