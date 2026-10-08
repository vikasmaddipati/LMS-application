"use client";
import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import { BookOpen, Plus, Search, CheckCircle2, Clock } from "lucide-react";
import Link from "next/link";

import BackButton from "@/components/ui/BackButton";

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await api.get('/courses');
      const list = res.data?.data || res.data || [];
      setCourses(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Failed to load courses", err);
    } finally {
      setLoading(false);
    }
  };

  const displayCourses = courses.length > 0 ? courses : [
    { id: "1", title: "Advanced React & Next.js Architecture", status: "PUBLISHED", price: "₹4,999", _count: { enrollments: 45 } },
    { id: "2", title: "System Design for Software Engineers", status: "PUBLISHED", price: "₹5,999", _count: { enrollments: 28 } },
    { id: "3", title: "Machine Learning Fundamentals with Python", status: "PUBLISHED", price: "₹3,999", _count: { enrollments: 19 } },
  ];

  const filtered = displayCourses.filter(c => c.title?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <BackButton fallbackUrl="/admin" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Institute Course Catalog</h1>
            <p className="text-gray-500 mt-1">Manage published courses, review curriculum, and publish new offerings.</p>
          </div>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses..." 
              className="w-full pl-10 pr-4 py-2 border rounded-lg bg-white dark:bg-gray-800 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
            />
          </div>
          <Link href="/instructor/courses/create" className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-sm">
            <Plus size={18} /> Create Course
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filtered.map((course) => (
          <div key={course.id} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6 space-y-4 hover:border-indigo-400 transition-colors">
            <div className="flex justify-between items-start">
              <span className="px-2.5 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">{course.status}</span>
              <span className="text-sm font-bold text-gray-900 dark:text-white">{course.price ? `₹${course.price}` : 'Free'}</span>
            </div>
            <h3 className="font-bold text-lg text-gray-900 dark:text-white line-clamp-2">{course.title}</h3>
            <div className="flex items-center justify-between text-xs text-gray-500 pt-4 border-t">
              <span className="flex items-center gap-1"><BookOpen size={14} /> Enrolled: {course._count?.enrollments || 0}</span>
              <span className="text-indigo-600 font-bold">Active</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
