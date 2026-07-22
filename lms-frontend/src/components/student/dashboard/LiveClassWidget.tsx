import React from "react";
import { Video, Users, Play } from "lucide-react";

export default function LiveClassWidget() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
      {/* Decorative pulse ring for live status */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>

      <div className="flex-1 space-y-2 relative z-10">
        <div className="flex items-center gap-2 mb-2">
          <span className="flex items-center gap-1.5 text-xs font-bold text-red-600 bg-red-50 dark:bg-red-900/30 px-2.5 py-1 rounded-full uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-red-600 animate-pulse"></span> Starting in 15:00
          </span>
        </div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Q&A Session: Component Lifecycle</h3>
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Advanced React & Next.js Patterns • Prof. Jenkins</p>
        
        <div className="flex items-center gap-4 pt-2">
          <div className="flex -space-x-2">
            {[1,2,3,4].map((i) => (
              <img key={i} className="w-6 h-6 rounded-full border-2 border-white dark:border-gray-800" src={`https://i.pravatar.cc/100?img=${i}`} alt="Student" />
            ))}
            <div className="w-6 h-6 rounded-full border-2 border-white dark:border-gray-800 bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-[10px] font-bold text-gray-600">+42</div>
          </div>
          <span className="text-xs font-medium text-gray-500 flex items-center gap-1"><Users size={14}/> Waiting to join</span>
        </div>
      </div>

      <div className="w-full md:w-auto shrink-0 relative z-10">
        <button className="w-full md:w-auto px-8 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-2 group">
          <Video size={20} className="group-hover:scale-110 transition-transform" />
          Join Classroom
        </button>
      </div>
    </div>
  );
}
