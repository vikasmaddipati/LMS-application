"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { 
  Search, 
  BookOpen, 
  Video, 
  FileText, 
  User as UserIcon, 
  Building2, 
  ShoppingBag, 
  X, 
  Loader2,
  ChevronRight
} from "lucide-react";
import api from "@/lib/api";

export interface SearchResultItem {
  id: string;
  type: 'COURSE' | 'LESSON' | 'TEST' | 'USER' | 'ORGANIZATION' | 'CATEGORY' | 'MARKETPLACE';
  title: string;
  subtitle: string;
  url: string;
  badge: string;
  category?: string;
}

export default function GlobalSearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResultItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Debounced search API fetch
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setIsOpen(false);
      setLoading(false);
      return;
    }

    setLoading(true);
    setIsOpen(true);
    const timer = setTimeout(async () => {
      try {
        const res = await api.get(`/search?q=${encodeURIComponent(query)}`);
        setResults(res.data?.results || []);
      } catch {
        // Fallback mock search for local demo
        const qLower = query.toLowerCase();
        const isInstructor = typeof window !== 'undefined' && window.location.pathname.startsWith('/instructor');
        const fallback: SearchResultItem[] = ([
          { id: "c1", type: "COURSE", title: "Advanced React 19 & Next.js Architecture", subtitle: "Web Development • Masterclass", url: isInstructor ? "/instructor/courses" : "/student/marketplace/c1", badge: "Course" },
          { id: "l1", type: "LESSON", title: "React Server Actions & Hydration", subtitle: "Module 2: Server Components", url: isInstructor ? "/instructor/courses" : "/student/my-learning", badge: "Lesson" },
          { id: "t1", type: "TEST", title: "Full-Stack System Design Mock Exam", subtitle: "Assessment Series 2026", url: isInstructor ? "/instructor/examinations" : "/student/quizzes", badge: "Test" },
          { id: "u1", type: "USER", title: "Dr. Sarah Chen", subtitle: "INSTRUCTOR • sarah@lms.edu", url: isInstructor ? "/instructor/students" : "/student/settings", badge: "User" },
          { id: "o1", type: "ORGANIZATION", title: "PhysicsWallah Enterprise Tenant", subtitle: "Slug: pw-learn • Global LMS", url: isInstructor ? "/instructor" : "/student", badge: "Workspace" },
        ] as SearchResultItem[]).filter(item => item.title.toLowerCase().includes(qLower) || item.subtitle.toLowerCase().includes(qLower));

        setResults(fallback);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  // Handle outside click & Keyboard shortcuts
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && (document.activeElement?.tagName !== "INPUT" && document.activeElement?.tagName !== "TEXTAREA")) {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleSelectResult = (item: SearchResultItem) => {
    setIsOpen(false);
    setQuery("");
    router.push(item.url);
  };

  const getBadgeIcon = (type: string) => {
    switch (type) {
      case "COURSE": return <BookOpen size={14} className="text-blue-500" />;
      case "LESSON": return <Video size={14} className="text-emerald-500" />;
      case "TEST": return <FileText size={14} className="text-purple-500" />;
      case "USER": return <UserIcon size={14} className="text-amber-500" />;
      case "ORGANIZATION": return <Building2 size={14} className="text-indigo-500" />;
      case "MARKETPLACE": return <ShoppingBag size={14} className="text-rose-500" />;
      default: return <Search size={14} className="text-gray-400" />;
    }
  };

  const getBadgeStyle = (type: string) => {
    switch (type) {
      case "COURSE": return "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300 border-blue-200 dark:border-blue-800";
      case "LESSON": return "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800";
      case "TEST": return "bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300 border-purple-200 dark:border-purple-800";
      case "USER": return "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border-amber-200 dark:border-amber-800";
      case "ORGANIZATION": return "bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800";
      default: return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border-gray-200 dark:border-gray-700";
    }
  };

  // Text Highlighting Helper
  const highlightMatch = (text: string, matchStr: string) => {
    if (!matchStr.trim()) return text;
    const parts = text.split(new RegExp(`(${matchStr.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
    return (
      <span>
        {parts.map((part, i) =>
          part.toLowerCase() === matchStr.toLowerCase() ? (
            <mark key={i} className="bg-yellow-200 dark:bg-yellow-900/60 text-yellow-900 dark:text-yellow-200 rounded px-0.5 font-bold">
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </span>
    );
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      {/* Search Input Box */}
      <div className="relative flex items-center">
        <Search size={16} className="absolute left-3 text-gray-400 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.trim() && setIsOpen(true)}
          placeholder="Search courses, lessons, users, orgs... (Press /)"
          className="w-full pl-9 pr-9 py-2 bg-gray-100 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-semibold text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white dark:focus:bg-gray-900 transition-all shadow-inner"
        />
        {loading ? (
          <Loader2 size={16} className="absolute right-3 text-indigo-500 animate-spin" />
        ) : query ? (
          <button
            onClick={() => { setQuery(""); setIsOpen(false); }}
            className="absolute right-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
          >
            <X size={16} />
          </button>
        ) : null}
      </div>

      {/* Live Dropdown Search Results */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl overflow-hidden z-50 max-h-96 flex flex-col font-sans">
          
          <div className="px-4 py-2 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center text-[10px] text-gray-400 font-bold uppercase tracking-wider">
            <span>Search Results ({results.length})</span>
            <span>Esc to close</span>
          </div>

          {results.length > 0 ? (
            <div className="overflow-y-auto p-2 space-y-1">
              {results.map((item, idx) => (
                <button
                  key={item.id + idx}
                  onClick={() => handleSelectResult(item)}
                  className={`w-full p-2.5 rounded-xl text-left flex items-center justify-between transition-all cursor-pointer ${
                    selectedIndex === idx ? "bg-indigo-50 dark:bg-indigo-950/40" : "hover:bg-gray-50 dark:hover:bg-gray-800/60"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 shrink-0">
                      {getBadgeIcon(item.type)}
                    </div>
                    <div className="truncate">
                      <p className="font-bold text-xs text-gray-900 dark:text-white truncate">
                        {highlightMatch(item.title, query)}
                      </p>
                      <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate">
                        {highlightMatch(item.subtitle, query)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold border ${getBadgeStyle(item.type)}`}>
                      {item.badge}
                    </span>
                    <ChevronRight size={14} className="text-gray-400" />
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center space-y-2">
              <Search size={32} className="text-gray-300 dark:text-gray-600 mx-auto" />
              <p className="font-extrabold text-xs text-gray-700 dark:text-gray-300">No Results Found</p>
              <p className="text-[11px] text-gray-400">No matches found for &quot;{query}&quot;. Try searching for courses, users, or tests.</p>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
