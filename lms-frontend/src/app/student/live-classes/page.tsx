"use client";
import React, { useState } from "react";
import { Video, Calendar as CalendarIcon, Users, MicOff, Settings, MessageSquare, Hand, StopCircle, LayoutGrid } from "lucide-react";

export default function LiveClassesPage() {
  const [inClassroom, setInClassroom] = useState(false);

  const upcomingClasses = [
    {
      id: 1,
      title: "System Design: Scaling Microservices",
      course: "Advanced Backend Engineering",
      instructor: "Dr. Sarah Chen",
      time: "Starts in 15 mins",
      attendees: 142,
      urgent: true
    },
    {
      id: 2,
      title: "Weekly Mentorship Office Hours",
      course: "Career Prep",
      instructor: "James Wilson",
      time: "Tomorrow, 2:00 PM",
      attendees: 38,
      urgent: false
    }
  ];

  if (inClassroom) {
    return (
      <div className="fixed inset-0 z-50 bg-gray-950 flex flex-col text-white">
        {/* Top Bar */}
        <div className="h-16 border-b border-gray-800 px-6 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></div>
            <h1 className="font-bold text-lg">System Design: Scaling Microservices</h1>
            <span className="bg-gray-800 px-3 py-1 rounded-full text-sm font-medium text-gray-300">Dr. Sarah Chen</span>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-gray-800 rounded-lg transition-colors"><LayoutGrid size={20} /></button>
            <div className="h-6 w-px bg-gray-800"></div>
            <button onClick={() => setInClassroom(false)} className="px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg text-sm font-bold transition-colors">
              Leave Session
            </button>
          </div>
        </div>

        {/* Main Workspace */}
        <div className="flex-1 flex overflow-hidden">
          {/* Video Grid */}
          <div className="flex-1 p-6 flex flex-col gap-4">
            {/* Instructor / Screen Share (Main Focus) */}
            <div className="flex-1 bg-gray-900 rounded-2xl border border-gray-800 relative overflow-hidden flex items-center justify-center">
              <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1516259762381-22954d7d3ad2?q=80&w=2089&auto=format&fit=crop')] bg-cover bg-center"></div>
              <div className="z-10 text-center">
                <Video size={48} className="mx-auto text-gray-700 mb-4" />
                <p className="text-gray-500 font-medium">Instructor is sharing their screen...</p>
              </div>
              <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm px-3 py-1.5 rounded-lg text-sm font-medium">
                Sarah Chen (Host)
              </div>
            </div>

            {/* Students Grid (Mock) */}
            <div className="h-48 grid grid-cols-4 gap-4 shrink-0">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-gray-900 rounded-xl border border-gray-800 relative overflow-hidden flex items-center justify-center">
                   <div className="w-12 h-12 bg-gray-800 rounded-full flex items-center justify-center text-gray-600 font-bold">ST</div>
                   <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm px-2 py-1 rounded text-xs">
                     Student {i}
                   </div>
                   <div className="absolute top-2 right-2 p-1 bg-black/60 rounded-full text-red-500">
                     <MicOff size={12} />
                   </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="w-80 border-l border-gray-800 bg-gray-900/50 flex flex-col">
            <div className="flex border-b border-gray-800">
              <button className="flex-1 py-4 text-sm font-bold border-b-2 border-primary-500 text-primary-400">Chat</button>
              <button className="flex-1 py-4 text-sm font-bold text-gray-500 hover:text-gray-300 transition-colors">Q&A</button>
              <button className="flex-1 py-4 text-sm font-bold text-gray-500 hover:text-gray-300 transition-colors">Polls</button>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto space-y-4">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-900 flex-shrink-0"></div>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-bold text-sm text-blue-400">Alex</span>
                    <span className="text-xs text-gray-500">10:42 AM</span>
                  </div>
                  <p className="text-sm text-gray-300 mt-1">Are we supposed to use Redis for this specific queue?</p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-purple-900 flex-shrink-0"></div>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-bold text-sm text-purple-400">Sarah Chen</span>
                    <span className="bg-gray-800 text-[10px] px-1.5 py-0.5 rounded text-gray-400 ml-1">Host</span>
                  </div>
                  <p className="text-sm text-gray-300 mt-1">Yes! I'll show a diagram in a moment.</p>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-gray-800 bg-gray-900">
              <input 
                type="text" 
                placeholder="Type a message..." 
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
        </div>

        {/* Bottom Control Bar */}
        <div className="h-20 border-t border-gray-800 bg-gray-950 flex items-center justify-center gap-4 px-6 shrink-0">
          <button className="w-12 h-12 rounded-full bg-gray-800 hover:bg-gray-700 flex items-center justify-center text-red-500 transition-colors">
            <MicOff size={20} />
          </button>
          <button className="w-12 h-12 rounded-full bg-gray-800 hover:bg-gray-700 flex items-center justify-center text-red-500 transition-colors">
            <StopCircle size={20} />
          </button>
          <div className="w-px h-8 bg-gray-800 mx-2"></div>
          <button className="w-12 h-12 rounded-full bg-gray-800 hover:bg-gray-700 flex items-center justify-center transition-colors">
            <Hand size={20} />
          </button>
          <button className="w-12 h-12 rounded-full bg-gray-800 hover:bg-gray-700 flex items-center justify-center transition-colors">
            <MessageSquare size={20} />
          </button>
          <button className="w-12 h-12 rounded-full bg-gray-800 hover:bg-gray-700 flex items-center justify-center transition-colors">
            <Settings size={20} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Live Classes</h1>
          <p className="text-gray-500">Join interactive sessions with your instructors and peers.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Upcoming Sessions</h2>
          
          <div className="space-y-4">
            {upcomingClasses.map((cls) => (
              <div key={cls.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-primary-300 transition-colors shadow-sm">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <span className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 text-xs font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                      {cls.time}
                    </span>
                    {cls.urgent && (
                      <span className="flex items-center gap-1 text-red-600 text-sm font-bold animate-pulse">
                        <div className="w-2 h-2 rounded-full bg-red-600"></div> Live Now
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{cls.title}</h3>
                  <p className="text-gray-500 text-sm">{cls.course}</p>
                  
                  <div className="flex items-center gap-4 mt-4 text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center gap-1.5"><Users size={16} /> {cls.instructor}</div>
                    <div className="flex items-center gap-1.5"><Video size={16} /> {cls.attendees} Attending</div>
                  </div>
                </div>

                <button 
                  onClick={() => setInClassroom(true)}
                  className={`px-8 py-3 rounded-xl font-bold transition-all shadow-sm w-full md:w-auto ${
                    cls.urgent 
                      ? 'bg-primary-600 hover:bg-primary-700 text-white hover:shadow-md hover:-translate-y-0.5' 
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                >
                  Join Session
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Calendar Sync</h2>
          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6">
            <div className="w-12 h-12 bg-primary-100 dark:bg-primary-900/20 text-primary-600 rounded-xl flex items-center justify-center mb-4">
              <CalendarIcon size={24} />
            </div>
            <h3 className="font-bold text-gray-900 dark:text-white mb-2">Never miss a class</h3>
            <p className="text-sm text-gray-500 mb-6 leading-relaxed">
              Sync your live class schedule directly to Google Calendar, Outlook, or Apple Calendar to get notifications across all your devices.
            </p>
            <button className="w-full py-2.5 border-2 border-gray-200 dark:border-gray-700 rounded-lg text-sm font-bold hover:border-primary-500 hover:text-primary-600 transition-colors">
              Connect Calendar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
