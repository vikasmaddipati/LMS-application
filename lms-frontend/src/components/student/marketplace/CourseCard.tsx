import React from "react";
import { Star, Clock, Bookmark, BookOpen } from "lucide-react";
import Link from "next/link";

interface CourseCardProps {
  id: string;
  title: string;
  instructor: string;
  category: string;
  rating: number;
  reviews: number;
  duration: string;
  level: string;
  imageUrl: string;
  price: string;
  isAiRecommended?: boolean;
}

export default function CourseCard({
  id,
  title,
  instructor,
  category,
  rating,
  reviews,
  duration,
  level,
  imageUrl,
  price,
  isAiRecommended
}: CourseCardProps) {
  return (
    <Link href={`/student/marketplace/${id}`} className="group block">
      <div className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all duration-300 flex flex-col h-full group-hover:-translate-y-1">
        
        {/* Thumbnail */}
        <div className="relative h-48 overflow-hidden">
          <img 
            src={imageUrl} 
            alt={title} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {isAiRecommended && (
            <div className="absolute top-3 left-3 bg-indigo-600 text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm flex items-center gap-1 uppercase tracking-wider">
              <Star size={12} fill="currentColor" /> AI Pick
            </div>
          )}
          <button className="absolute top-3 right-3 w-8 h-8 bg-white/20 hover:bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:text-gray-900 transition-colors">
            <Bookmark size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 flex flex-col flex-1">
          <div className="flex justify-between items-start mb-2">
            <span className="text-xs font-semibold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20 px-2 py-0.5 rounded">
              {category}
            </span>
            <div className="flex items-center gap-1 text-yellow-500 text-sm font-bold">
              <Star size={14} fill="currentColor" />
              <span>{rating.toFixed(1)}</span>
              <span className="text-gray-400 font-normal">({reviews})</span>
            </div>
          </div>

          <h3 className="font-bold text-gray-900 dark:text-white mb-1 line-clamp-2 group-hover:text-primary-600 transition-colors">
            {title}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{instructor}</p>

          <div className="flex items-center gap-4 text-xs font-medium text-gray-500 dark:text-gray-400 mb-4 mt-auto">
            <div className="flex items-center gap-1">
              <Clock size={14} /> {duration}
            </div>
            <div className="flex items-center gap-1">
              <BookOpen size={14} /> {level}
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center">
            <span className="font-bold text-lg text-gray-900 dark:text-white">{price}</span>
            <span className="text-sm font-bold text-primary-600 group-hover:underline">Explore</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
