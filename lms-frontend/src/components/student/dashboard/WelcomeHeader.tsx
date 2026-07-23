"use client";
import React from "react";
import { Flame, Target, CloudSun } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function WelcomeHeader() {
  const { user } = useAuth();
  
  const currentDate = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="bg-gradient-to-r from-primary-700 to-primary-900 rounded-2xl p-6 md:p-8 text-white shadow-xl relative overflow-hidden">
      {/* Background Graphic */}
      <div className="absolute right-0 top-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4"></div>
      
      <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center gap-5">
          <img 
            src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=150&auto=format&fit=crop" 
            alt="User" 
            className="w-20 h-20 rounded-full border-4 border-white/20 shadow-md object-cover"
          />
          <div>
            <div className="flex items-center gap-2 text-primary-100 text-sm font-medium mb-1">
              <CloudSun size={16} /> Good morning, it's {currentDate}
            </div>
            <h1 className="text-3xl font-bold tracking-tight">Welcome back, {user?.firstName || 'Student'}!</h1>
            <p className="text-primary-200 mt-1 italic font-serif">"Education is the passport to the future, for tomorrow belongs to those who prepare for it today."</p>
          </div>
        </div>

        <div className="flex gap-4">
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-4 flex items-center gap-4">
            <div className="w-10 h-10 bg-orange-500/20 rounded-full flex items-center justify-center text-orange-400">
              <Flame size={20} />
            </div>
            <div>
              <p className="text-xs text-primary-200 uppercase tracking-wider font-semibold">Learning Streak</p>
              <p className="text-2xl font-bold">14 <span className="text-base font-medium text-primary-200">days</span></p>
            </div>
          </div>

          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-4 flex items-center gap-4 hidden sm:flex">
            <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center text-blue-300">
              <Target size={20} />
            </div>
            <div>
              <p className="text-xs text-primary-200 uppercase tracking-wider font-semibold">Daily Goal</p>
              <p className="text-xl font-bold">2/3 <span className="text-base font-medium text-primary-200">lessons</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
