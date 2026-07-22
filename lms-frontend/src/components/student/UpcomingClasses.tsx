import React from "react";
import { Video, Calendar, Clock } from "lucide-react";

export default function UpcomingClasses() {
  const events = [
    {
      title: "Q&A Session: React Hooks",
      course: "Advanced React",
      time: "Today, 2:00 PM",
      duration: "45 min",
      type: "Live Class",
      color: "bg-blue-100 text-blue-700",
      icon: <Video size={14} />
    },
    {
      title: "Module 3 Assignment Due",
      course: "Enterprise Architecture",
      time: "Tomorrow, 11:59 PM",
      duration: "Deadline",
      type: "Assignment",
      color: "bg-red-100 text-red-700",
      icon: <Calendar size={14} />
    },
    {
      title: "Weekly Office Hours",
      course: "UI/UX Masterclass",
      time: "Thursday, 10:00 AM",
      duration: "1 hour",
      type: "Live Class",
      color: "bg-blue-100 text-blue-700",
      icon: <Video size={14} />
    }
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
      <div className="space-y-6">
        {events.map((event, idx) => (
          <div key={idx} className="flex gap-4">
            <div className={`mt-0.5 shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${event.color}`}>
              {event.icon}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold text-gray-900 dark:text-white truncate">{event.title}</h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">{event.course}</p>
              <div className="flex items-center gap-3 mt-2 text-xs font-medium text-gray-600 dark:text-gray-300">
                <span className="flex items-center gap-1.5"><Clock size={12}/> {event.time}</span>
                <span>•</span>
                <span>{event.duration}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <button className="w-full mt-6 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
        View Full Calendar
      </button>
    </div>
  );
}
