import React from "react";
import { AlertTriangle, Clock, ArrowRight } from "lucide-react";

export default function DeadlinesWidget() {
  const deadlines = [
    { title: "Enterprise Architecture Case Study", course: "Enterprise Arch 101", due: "Today, 11:59 PM", priority: "High", isLate: false },
    { title: "React State Management Quiz", course: "Advanced React", due: "Tomorrow, 5:00 PM", priority: "Medium", isLate: false },
    { title: "Peer Review Assignment 1", course: "UI/UX Masterclass", due: "Yesterday", priority: "High", isLate: true },
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex flex-col h-full">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
          Upcoming Deadlines <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-0.5 rounded-full">3</span>
        </h3>
        <button className="text-sm font-medium text-primary-600 hover:text-primary-700">See All</button>
      </div>

      <div className="space-y-4 flex-1">
        {deadlines.map((item, idx) => (
          <div key={idx} className={`p-4 rounded-lg border ${item.isLate ? 'bg-red-50 dark:bg-red-900/10 border-red-200 dark:border-red-800' : 'bg-gray-50 dark:bg-gray-900/50 border-gray-200 dark:border-gray-700'} hover:shadow-md transition-shadow cursor-pointer group`}>
            <div className="flex justify-between items-start mb-2">
              <h4 className="text-sm font-bold text-gray-900 dark:text-white line-clamp-1 group-hover:text-primary-600 transition-colors">{item.title}</h4>
              {item.isLate && <AlertTriangle size={16} className="text-red-500 shrink-0 ml-2" />}
            </div>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-3">{item.course}</p>
            
            <div className="flex justify-between items-center">
              <span className={`flex items-center gap-1.5 text-xs font-bold ${item.isLate ? 'text-red-600 dark:text-red-400' : 'text-gray-600 dark:text-gray-300'}`}>
                <Clock size={14} /> {item.due}
              </span>
              <button className="text-xs font-bold text-primary-600 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                Submit <ArrowRight size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
