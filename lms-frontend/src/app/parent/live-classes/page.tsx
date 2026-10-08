"use client";
import React from "react";
import { Video, Clock, Mic, CheckCircle2, MessageSquare, AlertTriangle, PlayCircle, Download } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

import BackButton from "@/components/ui/BackButton";

export default function LiveClassesPage() {
  const engagementData = [
    { time: '0m', score: 95 },
    { time: '15m', score: 92 },
    { time: '30m', score: 88 },
    { time: '45m', score: 95 },
    { time: '60m', score: 90 },
  ];

  const todayClasses = [
    { id: 1, subject: "Advanced Physics", instructor: "Dr. Peterson", time: "10:00 AM - 11:30 AM", status: "live", engagement: "High" },
    { id: 2, subject: "World History", instructor: "Mrs. Smith", time: "01:00 PM - 02:00 PM", status: "upcoming", engagement: "-" },
  ];

  const recentRecordings = [
    { id: 1, subject: "Calculus III", date: "Oct 12", duration: "1h 15m", thumb: "bg-blue-100" },
    { id: 2, subject: "Literature", date: "Oct 11", duration: "45m", thumb: "bg-purple-100" },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <BackButton fallbackUrl="/parent" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Live Classes Monitoring</h1>
            <p className="text-gray-500">Track your child's live learning activities, participation, and access recordings.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column - 2/3 width */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Today's Classes */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-6">
              <Video className="text-blue-600" /> Today's Live Sessions
            </h2>
            
            <div className="space-y-4">
              {todayClasses.map((session) => (
                <div key={session.id} className={`p-5 rounded-xl border transition-colors ${
                  session.status === 'live' 
                    ? 'border-red-200 bg-red-50 dark:bg-red-900/10 dark:border-red-900/30' 
                    : 'border-gray-100 bg-gray-50 dark:bg-gray-800/50 dark:border-gray-800'
                }`}>
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">{session.subject}</h3>
                        {session.status === 'live' && (
                          <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold bg-red-100 text-red-600 px-2 py-0.5 rounded-full animate-pulse">
                            <div className="w-1.5 h-1.5 rounded-full bg-red-600"></div> Live Now
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{session.instructor} • {session.time}</p>
                    </div>
                    
                    {session.status === 'live' && (
                      <div className="text-right">
                        <p className="text-xs text-gray-500 uppercase font-bold mb-1">Current Engagement</p>
                        <p className="text-green-600 font-bold">{session.engagement}</p>
                      </div>
                    )}
                  </div>
                  
                  {session.status === 'live' && (
                    <div className="grid grid-cols-3 gap-2 pt-4 border-t border-red-100 dark:border-red-900/20">
                      <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <CheckCircle2 size={16} className="text-green-500" /> Joined on time
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <Mic size={16} className="text-blue-500" /> Mic Active
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                        <MessageSquare size={16} className="text-purple-500" /> 2 Questions Asked
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Recording Library */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <PlayCircle className="text-gray-500" /> Recent Recordings
              </h2>
              <button className="text-sm font-bold text-blue-600 hover:underline">View Library</button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentRecordings.map((rec) => (
                <div key={rec.id} className="flex gap-4 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-700">
                  <div className={`w-24 h-16 rounded-lg flex items-center justify-center shrink-0 ${rec.thumb}`}>
                    <PlayCircle size={24} className="text-gray-600 opacity-50" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-gray-900 dark:text-white">{rec.subject}</h3>
                    <p className="text-xs text-gray-500 mb-1">{rec.date}</p>
                    <p className="text-xs font-bold text-gray-400">{rec.duration}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Sidebar - 1/3 width */}
        <div className="space-y-8">
          
          {/* AI Engagement Insights */}
          <div className="bg-gradient-to-b from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-900 border border-blue-100 dark:border-blue-900/30 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <AlertTriangle className="text-blue-600" /> Engagement Insights
            </h2>
            <div className="space-y-4">
              <div className="p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700">
                <div className="text-3xl font-bold text-blue-600 mb-1">92%</div>
                <div className="text-sm text-gray-500 font-bold uppercase">Average Participation Score</div>
              </div>
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                The student actively participates in polls and frequently uses chat during interactive modules. Attendance and responsiveness are high throughout sessions.
              </p>
            </div>
          </div>

          {/* Attention Trend */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Typical Attention Span</h2>
            <div className="h-48 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={engagementData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fill: '#6b7280', fontSize: 12}} />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip contentStyle={{ borderRadius: '8px' }} />
                  <Line type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={3} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
