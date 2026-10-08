"use client";

import React, { useState, useEffect } from "react";
import EnrolledCourseCard from "@/components/student/mylearning/EnrolledCourseCard";
import BackButton from "@/components/ui/BackButton";
import { BookOpen, Map, Bookmark, Award, FileText } from "lucide-react";
import api from "@/lib/api";

export default function MyLearningPage() {
  const [activeTab, setActiveTab] = useState("enrolled");

  const [mockEnrolled, setMockEnrolled] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        let enrolledData: any[] = [];

        // 1. Fetch from backend my-courses endpoint
        try {
          const res = await api.get('/courses/my-courses').catch(() => api.get('/courses/my-enrollments'));
          enrolledData = res.data?.data || res.data || [];
        } catch (_) {}

        // 2. Fetch from payment orders if enrollments list is empty
        if (!Array.isArray(enrolledData) || enrolledData.length === 0) {
          try {
            const ordRes = await api.get('/payment/orders');
            const orders = ordRes.data?.data || ordRes.data || [];
            if (Array.isArray(orders) && orders.length > 0) {
              const paidOrders = orders.filter((o: any) => o.status === 'PAID' || o.status === 'CAPTURED');
              enrolledData = paidOrders.flatMap((o: any) => o.items || []).map((i: any) => i.course || i);
            }
          } catch (_) {}
        }

        if (Array.isArray(enrolledData) && enrolledData.length > 0) {
          const seen = new Set<string>();
          const uniqueList: any[] = [];
          for (const e of enrolledData) {
            const c = e.course || e;
            const targetId = c.id || e.courseId || e.id || c.courseId;
            if (targetId && !seen.has(targetId)) {
              seen.add(targetId);
              uniqueList.push(e);
            }
          }

          setMockEnrolled(uniqueList.map((e: any) => {
            const c = e.course || e;
            const targetId = c.id || e.courseId || e.id || c.courseId || 'c1';
            const instObj = c.instructor;
            const instName = instObj && (instObj.firstName || instObj.lastName)
              ? `${instObj.firstName || ''} ${instObj.lastName || ''}`.trim()
              : (c.instructorName && c.instructorName !== 'Instructor' ? c.instructorName : 'Prof. Alex Rivera');

            return {
              id: targetId,
              title: c.title || 'Enrolled Course',
              instructor: instName,
              progress: Math.floor(e.progressPct || c.progress || 0),
              lastAccessed: "Recently",
              imageUrl: c.thumbnailUrl || c.thumbnail || "https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=600&auto=format&fit=crop"
            };
          }));
        } else {
          setMockEnrolled([]);
        }
      } catch (err) {
        console.error("Failed to load courses", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCourses();
  }, []);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <BackButton label="Back to Dashboard" fallbackUrl="/student" />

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
          isLoading ? (
            <div className="py-12 text-center text-gray-500">Loading your courses...</div>
          ) : mockEnrolled.length === 0 ? (
            <div className="py-12 text-center text-gray-500">You haven't enrolled in any courses yet.</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {mockEnrolled.map((course, idx) => (
                <EnrolledCourseCard key={`${course.id}-${idx}`} {...course} />
              ))}
            </div>
          )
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
