"use client";
import React, { useState } from "react";
import { 
  BookOpen, 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Eye, 
  Edit3, 
  Users, 
  CheckCircle,
  Archive,
  BarChart,
  BrainCircuit,
  Grid,
  List as ListIcon
} from "lucide-react";

export default function InstructorCoursesPage() {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [activeTab, setActiveTab] = useState("all"); // all, published, drafts, archived

  const courses = [
    {
      id: 1,
      title: "Advanced React & Next.js Architecture",
      code: "CS401",
      status: "Published",
      enrollment: 142,
      rating: 4.8,
      progress: 65,
      lastUpdated: "2 days ago",
      image: "bg-blue-500",
      color: "blue"
    },
    {
      id: 2,
      title: "Data Structures in TypeScript",
      code: "CS302",
      status: "Published",
      enrollment: 89,
      rating: 4.6,
      progress: 30,
      lastUpdated: "5 days ago",
      image: "bg-purple-500",
      color: "purple"
    },
    {
      id: 3,
      title: "Enterprise System Design",
      code: "CS505",
      status: "Draft",
      enrollment: 0,
      rating: 0,
      progress: 0,
      lastUpdated: "Just now",
      image: "bg-gray-400",
      color: "gray"
    }
  ];

  const filteredCourses = activeTab === "all" 
    ? courses 
    : courses.filter(c => c.status.toLowerCase() === activeTab);

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <BookOpen className="text-blue-600" size={32} /> Course Management
          </h1>
          <p className="text-gray-500 mt-1">Create, organize, and manage your curriculum.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg text-sm font-bold shadow-sm hover:from-blue-700 hover:to-indigo-700 transition-colors flex items-center gap-2">
            <Plus size={18} /> Create New Course
          </button>
          <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-blue-600 rounded-lg text-sm font-bold shadow-sm hover:bg-blue-50 dark:hover:bg-gray-800 transition-colors flex items-center gap-2">
            <BrainCircuit size={18} /> AI Generator
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
        
        {/* Tabs */}
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg w-full md:w-auto">
          {[
            { id: "all", label: "All Courses" },
            { id: "published", label: "Published" },
            { id: "draft", label: "Drafts" },
            { id: "archived", label: "Archived" }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-1.5 rounded-md text-sm font-bold transition-colors flex-1 md:flex-none text-center ${
                activeTab === tab.id 
                  ? "bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm" 
                  : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search & View Toggle */}
        <div className="flex gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text"
              placeholder="Search courses..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button className="p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-500 hover:text-gray-900 dark:hover:text-white shrink-0">
            <Filter size={18} />
          </button>
          <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-lg shrink-0">
            <button 
              onClick={() => setView("grid")}
              className={`p-1.5 rounded-md ${view === "grid" ? "bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white" : "text-gray-500"}`}
            >
              <Grid size={16} />
            </button>
            <button 
              onClick={() => setView("list")}
              className={`p-1.5 rounded-md ${view === "list" ? "bg-white dark:bg-gray-700 shadow-sm text-gray-900 dark:text-white" : "text-gray-500"}`}
            >
              <ListIcon size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Course Grid */}
      {view === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map(course => (
            <div key={course.id} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden hover:shadow-md transition-shadow group">
              <div className={`h-32 ${course.image} relative`}>
                <div className="absolute top-4 right-4 flex gap-2">
                  <span className={`px-2 py-1 rounded text-xs font-bold shadow-sm ${
                    course.status === 'Published' ? 'bg-green-100 text-green-700' : 
                    course.status === 'Draft' ? 'bg-gray-100 text-gray-700' : 
                    'bg-red-100 text-red-700'
                  }`}>
                    {course.status}
                  </span>
                </div>
              </div>
              <div className="p-5">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">{course.code}</span>
                  <button className="text-gray-400 hover:text-gray-900 dark:hover:text-white">
                    <MoreVertical size={16} />
                  </button>
                </div>
                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4 line-clamp-2 leading-tight">
                  {course.title}
                </h3>
                
                <div className="flex items-center gap-4 text-sm text-gray-500 mb-6">
                  <div className="flex items-center gap-1.5">
                    <Users size={16} className="text-gray-400" />
                    <span>{course.enrollment}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <BarChart size={16} className="text-gray-400" />
                    <span>{course.progress}% Avg</span>
                  </div>
                </div>

                <div className="flex gap-2 border-t border-gray-100 dark:border-gray-800 pt-4">
                  <a href={`/instructor/courses/${course.id}/content`} className="flex-1 text-center py-2 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold text-sm rounded-lg transition-colors flex items-center justify-center gap-2">
                    <Edit3 size={16} /> Builder
                  </a>
                  <button className="px-3 py-2 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg transition-colors">
                    <BarChart size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800 text-xs uppercase tracking-wider text-gray-500 font-bold">
              <tr>
                <th className="p-4">Course</th>
                <th className="p-4">Status</th>
                <th className="p-4">Enrollment</th>
                <th className="p-4">Last Updated</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {filteredCourses.map(course => (
                <tr key={course.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                  <td className="p-4">
                    <div>
                      <p className="font-bold text-gray-900 dark:text-white">{course.title}</p>
                      <p className="text-xs text-gray-500">{course.code}</p>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      course.status === 'Published' ? 'bg-green-100 text-green-700' : 
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {course.status}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-gray-600 dark:text-gray-300 flex items-center gap-2 mt-2">
                    <Users size={16} className="text-gray-400" /> {course.enrollment}
                  </td>
                  <td className="p-4 text-sm text-gray-500">{course.lastUpdated}</td>
                  <td className="p-4 text-right">
                    <div className="flex justify-end gap-2">
                      <a href={`/instructor/courses/${course.id}/content`} className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800 rounded-lg">
                        <Edit3 size={18} />
                      </a>
                      <button className="p-2 text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
                        <MoreVertical size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}
