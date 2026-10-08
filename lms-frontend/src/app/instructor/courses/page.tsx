"use client";
import React, { useState } from "react";
import Link from "next/link";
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

import api from "@/lib/api";
import BackButton from "@/components/ui/BackButton";

export default function InstructorCoursesPage() {
  const [view, setView] = useState<"grid" | "list">("grid");
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"newest" | "title" | "enrollment">("newest");
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);
  const [courses, setCourses] = useState<any[]>([]);

  // AI Generator state
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiSubject, setAiSubject] = useState("");
  const [aiTopic, setAiTopic] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessage, setAiMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  React.useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await api.get('/courses/instructor-courses');
      const items = res.data?.data || res.data || [];
      const mapped = items.map((c: any) => ({
        id: c.id,
        title: c.title,
        code: c.slug ? c.slug.toUpperCase().slice(0, 6) : "COURSE",
        status: c.status === 'PUBLISHED' ? 'Published' : 'Draft',
        enrollment: c._count?.enrollments || 0,
        rating: 4.8,
        progress: 100,
        price: c.price || 49.99,
        lastUpdated: c.updatedAt ? new Date(c.updatedAt).toLocaleDateString() : "Recently",
        image: c.thumbnailUrl || "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600",
        color: "blue"
      }));
      setCourses(mapped);
    } catch (_) {
      setCourses([]);
    }
  };

  const handleAiGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiTopic.trim()) return;
    setAiLoading(true);
    setAiMessage(null);
    try {
      const res = await api.post('/ai/lesson-plan', {
        subject: aiSubject.trim() || 'Computer Science',
        topic: aiTopic.trim(),
      });
      if (res.data) {
        setAiMessage({
          type: 'success',
          text: 'Course curriculum structure generated successfully!'
        });
        fetchCourses();
      }
    } catch (err: any) {
      setAiMessage({
        type: 'error',
        text: 'AI Service Not Configured: OpenAI or Google Gemini API credentials are not configured in this environment. Please configure provider credentials in system settings to enable AI course generation.'
      });
    } finally {
      setAiLoading(false);
    }
  };

  const filteredCourses = courses
    .filter(c => {
      const matchesTab = activeTab === "all" || c.status.toLowerCase() === activeTab;
      const matchesSearch = !searchQuery.trim() || 
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        c.code.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesSearch;
    })
    .sort((a, b) => {
      if (sortBy === "enrollment") return b.enrollment - a.enrollment;
      if (sortBy === "title") return a.title.localeCompare(b.title);
      return 0;
    });

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12 font-sans">
      <BackButton href="/instructor" />
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <BookOpen className="text-blue-600" size={32} /> Course Management
          </h1>
          <p className="text-gray-500 mt-1">Create, organize, and manage your curriculum.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/instructor/courses/create" className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg text-sm font-bold shadow-sm hover:from-blue-700 hover:to-indigo-700 transition-colors flex items-center gap-2">
            <Plus size={18} /> Create New Course
          </Link>
          <button 
            onClick={() => {
              setShowAiModal(true);
              setAiMessage(null);
            }}
            className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-blue-600 rounded-lg text-sm font-bold shadow-sm hover:bg-blue-50 dark:hover:bg-gray-800 transition-colors flex items-center gap-2 cursor-pointer"
          >
            <BrainCircuit size={18} /> AI Generator
          </button>
        </div>
      </div>

      {/* AI Generator Modal */}
      {showAiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-3">
              <div className="flex items-center gap-2 font-bold text-gray-900 dark:text-white">
                <BrainCircuit className="text-blue-600" size={20} />
                <span>AI Course Curriculum Generator</span>
              </div>
              <button 
                onClick={() => setShowAiModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAiGenerate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Subject / Domain</label>
                <input
                  type="text"
                  placeholder="e.g. Computer Science, Mechanical Engineering, Physics"
                  value={aiSubject}
                  onChange={(e) => setAiSubject(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Course Title or Topic *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Distributed Systems & Microservices"
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {aiMessage && (
                <div className={`p-3 rounded-xl text-xs font-medium ${
                  aiMessage.type === 'error'
                    ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                    : 'bg-green-50 dark:bg-green-950/40 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-800'
                }`}>
                  {aiMessage.text}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAiModal(false)}
                  className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={aiLoading}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2"
                >
                  {aiLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <BrainCircuit size={14} /> Generate Curriculum
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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
        <div className="flex gap-3 w-full md:w-auto relative">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search courses..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white placeholder:text-gray-400"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            )}
          </div>

          <div className="relative">
            <button 
              onClick={() => setShowFilterDropdown(!showFilterDropdown)}
              className={`p-2 border rounded-lg text-gray-500 hover:text-gray-900 dark:hover:text-white shrink-0 ${
                showFilterDropdown ? "bg-blue-50 border-blue-500 text-blue-600" : "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
              }`}
              title="Sort and filter options"
            >
              <Filter size={18} />
            </button>
            
            {showFilterDropdown && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl z-20 p-2 space-y-1 text-xs">
                <span className="block px-2 py-1 font-bold text-gray-400 uppercase tracking-wider text-[10px]">Sort by</span>
                <button
                  onClick={() => { setSortBy("newest"); setShowFilterDropdown(false); }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg font-medium transition-colors ${sortBy === "newest" ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600" : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                >
                  Newest First
                </button>
                <button
                  onClick={() => { setSortBy("enrollment"); setShowFilterDropdown(false); }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg font-medium transition-colors ${sortBy === "enrollment" ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600" : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                >
                  Most Enrolled
                </button>
                <button
                  onClick={() => { setSortBy("title"); setShowFilterDropdown(false); }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-lg font-medium transition-colors ${sortBy === "title" ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600" : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"}`}
                >
                  Title (A-Z)
                </button>
              </div>
            )}
          </div>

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
              <div className="h-36 relative overflow-hidden bg-gray-100 dark:bg-gray-800">
                <img src={course.image} alt={course.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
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
                
                <div className="flex items-center justify-between text-sm text-gray-500 mb-6">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5">
                      <Users size={16} className="text-gray-400" />
                      <span>{course.enrollment}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <BarChart size={16} className="text-gray-400" />
                      <span>{course.progress}% Avg</span>
                    </div>
                  </div>
                  <span className="font-extrabold text-blue-600 dark:text-blue-400 text-base">${Number(course.price).toFixed(2)}</span>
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
