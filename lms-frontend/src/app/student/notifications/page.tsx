"use client";
import React, { useState } from "react";
import { Bell, ShieldCheck, FileText, CheckCircle2, MessageSquare, Video, Settings, Filter } from "lucide-react";

export default function NotificationsPage() {
  const [activeTab, setActiveTab] = useState("all");

  const notifications = [
    {
      id: 1,
      type: "grade",
      title: "Assignment Graded",
      message: "Dr. Sarah Chen graded your 'React Hooks Implementation'. You scored 95/100.",
      time: "2 hours ago",
      icon: <CheckCircle2 size={20} className="text-green-600" />,
      bg: "bg-green-100 dark:bg-green-900/30",
      unread: true
    },
    {
      id: 2,
      type: "system",
      title: "Platform Maintenance",
      message: "LMS will undergo scheduled maintenance this Sunday from 2 AM to 4 AM EST.",
      time: "5 hours ago",
      icon: <ShieldCheck size={20} className="text-orange-600" />,
      bg: "bg-orange-100 dark:bg-orange-900/30",
      unread: true
    },
    {
      id: 3,
      type: "class",
      title: "Live Class Reminder",
      message: "Your 'System Design: Scaling Microservices' class starts in 15 minutes.",
      time: "Yesterday",
      icon: <Video size={20} className="text-blue-600" />,
      bg: "bg-blue-100 dark:bg-blue-900/30",
      unread: false
    },
    {
      id: 4,
      type: "assignment",
      title: "Deadline Approaching",
      message: "Mid-Term Evaluation: React Patterns is due tonight at 11:59 PM.",
      time: "Yesterday",
      icon: <FileText size={20} className="text-red-600" />,
      bg: "bg-red-100 dark:bg-red-900/30",
      unread: false
    },
    {
      id: 5,
      type: "social",
      title: "New Reply in Forum",
      message: "Alex Morgan replied to your thread in 'frontend-engineering'.",
      time: "2 days ago",
      icon: <MessageSquare size={20} className="text-purple-600" />,
      bg: "bg-purple-100 dark:bg-purple-900/30",
      unread: false
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Notifications</h1>
          <p className="text-gray-500">Stay updated on your courses, assignments, and system alerts.</p>
        </div>
        
        <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm">
          <Settings size={18} /> Preferences
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm overflow-hidden">
        <div className="flex justify-between items-center px-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex space-x-8">
            {['All', 'Unread', 'Grades', 'System'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab.toLowerCase())}
                className={`py-4 text-sm font-bold border-b-2 transition-colors ${
                  activeTab === tab.toLowerCase() ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <button className="text-sm font-bold text-primary-600 hover:underline">Mark all as read</button>
        </div>

        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {notifications.map((notif) => (
            <div key={notif.id} className={`p-6 flex gap-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer ${notif.unread ? 'bg-primary-50/30 dark:bg-primary-900/10' : ''}`}>
              <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${notif.bg}`}>
                {notif.icon}
              </div>
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <h3 className={`text-base ${notif.unread ? 'font-bold text-gray-900 dark:text-white' : 'font-medium text-gray-800 dark:text-gray-200'}`}>
                    {notif.title}
                  </h3>
                  <span className="text-xs font-bold text-gray-400">{notif.time}</span>
                </div>
                <p className={`text-sm ${notif.unread ? 'font-medium text-gray-700 dark:text-gray-300' : 'text-gray-500'}`}>
                  {notif.message}
                </p>
              </div>
              {notif.unread && (
                <div className="w-3 h-3 rounded-full bg-primary-600 mt-2 flex-shrink-0"></div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
