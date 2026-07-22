import React from "react";
import { PlayCircle, CheckCircle2, Clock } from "lucide-react";

interface CourseProgressProps {
  title: string;
  instructor: string;
  progress: number;
  totalModules: number;
  completedModules: number;
  thumbnailUrl: string;
}

export default function CourseProgressCard({
  title,
  instructor,
  progress,
  totalModules,
  completedModules,
  thumbnailUrl
}: CourseProgressProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-md transition-shadow group cursor-pointer">
      <div className="h-40 bg-gray-200 dark:bg-gray-700 relative overflow-hidden">
        <img src={thumbnailUrl} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
          <PlayCircle size={48} className="text-white drop-shadow-md" />
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white line-clamp-1 group-hover:text-primary-600 transition-colors">{title}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{instructor}</p>
        
        <div className="mt-5">
          <div className="flex justify-between items-end mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {progress}% Completed
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {completedModules}/{totalModules} Modules
            </span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-primary-600 h-2 rounded-full transition-all duration-1000 ease-out" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}
