import React from "react";
import CourseCard from "@/components/student/marketplace/CourseCard";
import MarketplaceSidebar from "@/components/student/marketplace/MarketplaceSidebar";
import { Search } from "lucide-react";

export default function MarketplacePage() {
  const mockCourses = [
    {
      id: "course-1",
      title: "Enterprise React Architecture",
      instructor: "Sarah Drasner",
      category: "Engineering",
      rating: 4.9,
      reviews: 1240,
      duration: "12h 30m",
      level: "Advanced",
      price: "$149",
      imageUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=600&auto=format&fit=crop",
      isAiRecommended: true,
    },
    {
      id: "course-2",
      title: "Product Design Leadership",
      instructor: "Julie Zhuo",
      category: "Design",
      rating: 4.8,
      reviews: 892,
      duration: "8h 15m",
      level: "Intermediate",
      price: "$99",
      imageUrl: "https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=600&auto=format&fit=crop",
    },
    {
      id: "course-3",
      title: "Advanced System Design",
      instructor: "Alex Xu",
      category: "Engineering",
      rating: 4.9,
      reviews: 3200,
      duration: "15h 00m",
      level: "Expert",
      price: "$199",
      imageUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=600&auto=format&fit=crop",
    },
    {
      id: "course-4",
      title: "Cloud Native DevOps",
      instructor: "Kelsey Hightower",
      category: "Engineering",
      rating: 4.7,
      reviews: 540,
      duration: "6h 45m",
      level: "Intermediate",
      price: "$89",
      imageUrl: "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?q=80&w=600&auto=format&fit=crop",
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Search Header */}
      <div className="bg-gradient-to-r from-gray-900 to-primary-900 rounded-2xl p-8 md:p-12 text-white shadow-xl">
        <h1 className="text-3xl md:text-5xl font-bold mb-4">What will you learn next?</h1>
        <p className="text-lg text-primary-100 mb-8 max-w-2xl">Discover thousands of courses from industry experts. Master new skills, advance your career, and achieve your goals.</p>
        
        <div className="relative max-w-2xl">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
            <Search size={20} />
          </div>
          <input 
            type="text" 
            className="w-full bg-white text-gray-900 rounded-xl py-4 pl-12 pr-4 shadow-lg focus:outline-none focus:ring-2 focus:ring-primary-500 font-medium placeholder:text-gray-400"
            placeholder="Search for skills, topics, or software..."
          />
          <button className="absolute inset-y-2 right-2 bg-primary-600 hover:bg-primary-700 text-white px-6 rounded-lg font-bold transition-colors">
            Search
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        <MarketplaceSidebar />
        
        <div className="flex-1">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Recommended for You</h2>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Sort by:</span>
              <select className="text-sm font-medium bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option>Most Relevant</option>
                <option>Highest Rated</option>
                <option>Newest</option>
              </select>
            </div>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {mockCourses.map((course) => (
              <CourseCard key={course.id} {...course} />
            ))}
            {/* Duplicate for demo filling */}
            {mockCourses.map((course) => (
              <CourseCard key={`${course.id}-dup`} {...course} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
