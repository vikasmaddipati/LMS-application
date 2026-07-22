"use client";

import React, { useState } from "react";
import EnrolledCourseCard from "@/components/student/mylearning/EnrolledCourseCard";
import { BookOpen, Map, Bookmark, Award, FileText } from "lucide-react";

export default function MyLearningPage() {
  const [activeTab, setActiveTab] = useState("enrolled");

  const mockEnrolled = [
    {
      id: "course-1",
      title: "Advanced React & Next.js Patterns",
      instructor: "Sarah Drasner",
      progress: 68,
      lastAccessed: "2 days ago",
      imageUrl: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=600&auto=format&fit=crop"
    },
    {
      id: "course-2",
      title: "Enterprise Architecture Patterns",
      instructor: "Alex Xu",
      progress: 12,
      lastAccessed: "Just now",
      imageUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=600&auto=format&fit=crop"
    },
    {
      id: "course-3",
      title: "Figma to React Masterclass",
      instructor: "Julie Zhuo",
      progress: 100,
      lastAccessed: "1 month ago",
      imageUrl: "https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=600&auto=format&fit=crop",
      isCompleted: true
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">My Learning</h1>
        <p className="text-gray-500 dark:text-gray-400">Track your progress, access your materials, and reach your goals.</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-8" aria-label="Tabs">
          {[
            { id: "enrolled", label: "Enrolled Courses", icon: BookOpen },
            { id: "paths", label: "Learning Paths", icon: Map },
            { id: "bookmarks", label: "Bookmarks", icon: Bookmark },
            { id: "certificates", label: "Certificates", icon: Award },
            { id: "notes", label: "My Notes", icon: FileText },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? "border-primary-500 text-primary-600 dark:text-primary-400"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
              }`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="pt-4">
        {activeTab === "enrolled" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {mockEnrolled.map((course) => (
              <EnrolledCourseCard key={course.id} {...course} />
            ))}
          </div>
        )}

        {activeTab === "paths" && (
          <div className="text-center py-20 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700">
            <Map size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">No Learning Paths Yet</h3>
            <p className="text-gray-500 mt-2">Explore the marketplace to enroll in curated learning paths.</p>
          </div>
        )}

        {activeTab === "bookmarks" && (
          <div className="text-center py-20 bg-gray-50 dark:bg-gray-800/50 rounded-2xl border border-gray-100 dark:border-gray-700">
            <Bookmark size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">Your Bookmarks</h3>
            <p className="text-gray-500 mt-2">Save specific videos, lessons, and articles to view them here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
