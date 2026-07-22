import React from "react";
import { PlayCircle, Clock, Bookmark } from "lucide-react";

export default function ContinueLearning() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex flex-col md:flex-row gap-6 items-center">
      <div className="relative w-full md:w-64 h-36 rounded-lg overflow-hidden shrink-0 group">
        <img 
          src="https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=600&auto=format&fit=crop" 
          alt="Advanced React" 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
          <button className="bg-white/20 backdrop-blur-sm p-3 rounded-full hover:bg-white/40 transition-colors">
            <PlayCircle size={32} className="text-white" />
          </button>
        </div>
        <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded font-medium">
          Module 3
        </div>
      </div>

      <div className="flex-1 w-full space-y-4">
        <div>
          <div className="flex justify-between items-start mb-1">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Advanced React & Next.js Patterns</h3>
            <button className="text-gray-400 hover:text-primary-600 transition-colors"><Bookmark size={20}/></button>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Up next: Understanding Server Components vs Client Components</p>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm font-medium">
            <span className="text-gray-700 dark:text-gray-300">Overall Progress</span>
            <span className="text-primary-600 dark:text-primary-400">68%</span>
          </div>
          <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
            <div className="bg-primary-600 h-2 rounded-full" style={{ width: '68%' }}></div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-sm pt-2">
          <div className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
            <Clock size={16} /> 45 mins left in module
          </div>
          <div className="flex-1"></div>
          <button className="px-5 py-2 bg-primary-600 text-white rounded-md font-medium hover:bg-primary-700 transition-colors shadow-sm">
            Resume Course
          </button>
        </div>
      </div>
    </div>
  );
}
