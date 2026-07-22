import React from "react";
import { Video, Calendar as CalendarIcon, FileText, CheckCircle2 } from "lucide-react";

export default function AgendaWidget() {
  const agenda = [
    { time: "09:00 AM", title: "React Fundamentals Live", type: "Live Class", duration: "1h 30m", completed: true, icon: Video, color: "bg-blue-100 text-blue-600" },
    { time: "11:30 AM", title: "Read Chapter 4: Hooks", type: "Reading", duration: "45m", completed: false, icon: FileText, color: "bg-purple-100 text-purple-600" },
    { time: "02:00 PM", title: "Office Hours with Sarah", type: "Meeting", duration: "30m", completed: false, icon: CalendarIcon, color: "bg-orange-100 text-orange-600" },
    { time: "05:00 PM", title: "Submit Module 3 Project", type: "Deadline", duration: "Required", completed: false, icon: CheckCircle2, color: "bg-red-100 text-red-600" },
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Today's Agenda</h3>
        <button className="text-sm font-medium text-primary-600 hover:text-primary-700">View Calendar</button>
      </div>

      <div className="relative border-l-2 border-gray-100 dark:border-gray-700 ml-4 space-y-6 flex-1">
        {agenda.map((item, idx) => (
          <div key={idx} className="relative pl-6">
            <div className={`absolute -left-[17px] top-1 w-8 h-8 rounded-full border-4 border-white dark:border-gray-800 flex items-center justify-center ${item.completed ? 'bg-green-500 text-white' : item.color}`}>
              {item.completed ? <CheckCircle2 size={14} /> : <item.icon size={14} />}
            </div>
            <div className={`group ${item.completed ? 'opacity-50' : ''}`}>
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white group-hover:text-primary-600 transition-colors">{item.title}</h4>
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-1">{item.type} • {item.duration}</p>
                </div>
                <span className="text-xs font-bold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{item.time}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
