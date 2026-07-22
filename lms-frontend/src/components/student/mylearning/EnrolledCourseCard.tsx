import React from "react";
import { PlayCircle, CheckCircle2, Clock } from "lucide-react";
import Link from "next/link";

interface EnrolledCourseCardProps {
  id: string;
  title: string;
  instructor: string;
  progress: number;
  lastAccessed: string;
  imageUrl: string;
  isCompleted?: boolean;
}

export default function EnrolledCourseCard({
  id,
  title,
  instructor,
  progress,
  lastAccessed,
  imageUrl,
  isCompleted
}: EnrolledCourseCardProps) {
  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group flex flex-col h-full">
      
      <div className="relative h-40">
        <img 
          src={imageUrl} 
          alt={title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <Link href={`/student/courses/${id}`}>
            <button className="bg-white/90 p-3 rounded-full text-primary-600 hover:scale-110 transition-transform">
              {isCompleted ? <CheckCircle2 size={24} /> : <PlayCircle size={24} />}
            </button>
          </Link>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-bold text-gray-900 dark:text-white line-clamp-2 mb-1 group-hover:text-primary-600 transition-colors">
          {title}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{instructor}</p>

        <div className="mt-auto space-y-3">
          <div className="flex justify-between items-center text-sm font-medium">
            <span className="text-gray-700 dark:text-gray-300">{progress}% Complete</span>
            {isCompleted ? (
              <span className="text-green-600 dark:text-green-400 flex items-center gap-1"><CheckCircle2 size={14}/> Done</span>
            ) : (
              <span className="text-primary-600 dark:text-primary-400 flex items-center gap-1"><Clock size={14}/> {lastAccessed}</span>
            )}
          </div>
          
          <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-1000 ${isCompleted ? 'bg-green-500' : 'bg-primary-600'}`}
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      </div>
    </div>
  );
}
