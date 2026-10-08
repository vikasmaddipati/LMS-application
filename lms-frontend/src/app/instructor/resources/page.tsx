"use client";

import React, { useState } from "react";
import {
  FolderOpen, FileText, Video, Presentation, FileCode, Search, Filter,
  Plus, Download, Trash2, Edit3, Eye, Sparkles, Check, X, BookOpen, Layers
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import BackButton from "@/components/BackButton";

export interface ResourceItem {
  id: string;
  title: string;
  category: "PDFs" | "PPTs" | "Videos" | "Notes" | "Assignments" | "Previous Year Papers" | "Sample Question Papers" | "Coding Resources";
  subject: string;
  fileSize: string;
  downloadUrl: string;
  uploadedAt: string;
  downloadsCount: number;
  description: string;
}

const INITIAL_RESOURCES: ResourceItem[] = [
  {
    id: "res-1",
    title: "Red-Black Trees & B-Tree Indexing Reference Notes",
    category: "PDFs",
    subject: "Data Structures",
    fileSize: "4.2 MB",
    downloadUrl: "https://w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    uploadedAt: "Jul 28, 2026",
    downloadsCount: 142,
    description: "Complete theoretical and algorithm reference for self-balancing search trees."
  },
  {
    id: "res-2",
    title: "Microservices Architecture & System Design Lecture Deck",
    category: "PPTs",
    subject: "Software Engineering",
    fileSize: "12.8 MB",
    downloadUrl: "https://w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    uploadedAt: "Jul 26, 2026",
    downloadsCount: 98,
    description: "Presentation slides covering DDD, API Gateways, and Raft Consensus."
  },
  {
    id: "res-3",
    title: "Operating Systems Page Replacement Algorithms Walkthrough",
    category: "Videos",
    subject: "Operating Systems",
    fileSize: "145 MB",
    downloadUrl: "https://w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    uploadedAt: "Jul 24, 2026",
    downloadsCount: 230,
    description: "HD Video walkthrough demonstrating FIFO vs LRU page fault calculations."
  },
  {
    id: "res-4",
    title: "GATE CS 2025 Previous Year Question Paper with Solutions",
    category: "Previous Year Papers",
    subject: "Computer Science",
    fileSize: "8.5 MB",
    downloadUrl: "https://w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    uploadedAt: "Jul 20, 2026",
    downloadsCount: 310,
    description: "Official GATE CS past exam paper with step-by-step solution keys."
  },
  {
    id: "res-5",
    title: "React 19 Custom Hooks & Virtualized Grid Sample Repo",
    category: "Coding Resources",
    subject: "React & Next.js",
    fileSize: "1.2 MB",
    downloadUrl: "https://w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    uploadedAt: "Jul 18, 2026",
    downloadsCount: 185,
    description: "Starter repository demonstrating high-performance list virtualization."
  },
  {
    id: "res-6",
    title: "SQL Query Tuning & B-Tree Indexing Sample Question Paper",
    category: "Sample Question Papers",
    subject: "Database Systems",
    fileSize: "2.6 MB",
    downloadUrl: "https://w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
    uploadedAt: "Jul 15, 2026",
    downloadsCount: 115,
    description: "Sample exam paper for database execution plan optimization."
  }
];

const CATEGORIES = [
  "All Resources",
  "PDFs",
  "PPTs",
  "Videos",
  "Notes",
  "Assignments",
  "Previous Year Papers",
  "Sample Question Papers",
  "Coding Resources"
];

export default function InstructorResourcesPage() {
  const [resources, setResources] = useState<ResourceItem[]>(INITIAL_RESOURCES);
  const [selectedCategory, setSelectedCategory] = useState("All Resources");
  const [searchQuery, setSearchQuery] = useState("");
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Upload Form State
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ResourceItem["category"]>("PDFs");
  const [subject, setSubject] = useState("Data Structures");
  const [description, setDescription] = useState("");
  const [fileUrl, setFileUrl] = useState("https://w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf");

  const filteredResources = resources.filter((r) => {
    const matchesCat = selectedCategory === "All Resources" || r.category === selectedCategory;
    const matchesSearch = searchQuery === "" ||
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.subject.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleUploadResource = (e: React.FormEvent) => {
    e.preventDefault();
    const newRes: ResourceItem = {
      id: `res-${Date.now()}`,
      title: title || "New Study Resource",
      category,
      subject,
      fileSize: "3.5 MB",
      downloadUrl: fileUrl,
      uploadedAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      downloadsCount: 0,
      description: description || "Course reference material for students."
    };

    setResources((prev) => [newRes, ...prev]);
    setShowUploadModal(false);
    setTitle("");
    setDescription("");
  };

  const handleDeleteResource = (id: string) => {
    setResources((prev) => prev.filter((r) => r.id !== id));
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case "PDFs": return <FileText className="text-red-500" size={18} />;
      case "PPTs": return <Presentation className="text-amber-500" size={18} />;
      case "Videos": return <Video className="text-indigo-500" size={18} />;
      case "Coding Resources": return <FileCode className="text-emerald-500" size={18} />;
      default: return <BookOpen className="text-blue-500" size={18} />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16 font-sans">
      <BackButton href="/instructor" />
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <FolderOpen size={32} className="text-indigo-600 dark:text-indigo-400" /> Academic Resources & Study Materials
          </h1>
          <p className="text-xs text-gray-500 mt-1">Upload and organize PDFs, PPTs, lecture videos, notes, past papers, and code repositories.</p>
        </div>

        <button
          onClick={() => setShowUploadModal(true)}
          className="px-5 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-2xl shadow-lg transition-colors flex items-center gap-2 cursor-pointer self-start sm:self-auto"
        >
          <Plus size={18} /> Upload New Resource
        </button>
      </div>

      {/* Category Pills & Search */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-xl space-y-4">
        
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search resources, topics, or subjects..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-xs font-bold text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <span className="text-xs text-indigo-600 dark:text-indigo-400 font-extrabold">
            {filteredResources.length} Files Available
          </span>
        </div>

        {/* Category Scroll Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 text-xs font-bold rounded-2xl whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? "bg-indigo-600 text-white shadow-md"
                  : "bg-gray-100 dark:bg-gray-900 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Resources Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredResources.map((res) => (
          <div
            key={res.id}
            className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-xl flex flex-col justify-between space-y-4 hover:shadow-2xl transition-all duration-300 group"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-3 py-1 bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-extrabold text-[10px] rounded-full uppercase tracking-wider border border-indigo-200 dark:border-indigo-800 flex items-center gap-1.5">
                  {getCategoryIcon(res.category)} {res.category}
                </span>
                <span className="text-[10px] font-bold text-gray-400">{res.fileSize}</span>
              </div>

              <h3 className="font-extrabold text-base text-gray-900 dark:text-white line-clamp-2 group-hover:text-indigo-600 transition-colors">
                {res.title}
              </h3>
              <p className="text-xs text-gray-500 line-clamp-3 leading-relaxed">
                {res.description}
              </p>
            </div>

            <div className="space-y-3 pt-4 border-t border-gray-100 dark:border-gray-700/60">
              <div className="flex justify-between items-center text-[10px] font-bold text-gray-400">
                <span>Subject: {res.subject}</span>
                <span>{res.downloadsCount} Downloads</span>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={res.downloadUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition-colors flex items-center justify-center gap-2"
                >
                  <Download size={16} /> Download File
                </a>
                <button
                  onClick={() => handleDeleteResource(res.id)}
                  title="Delete Resource"
                  className="p-2.5 rounded-xl bg-red-50 dark:bg-red-950/40 hover:bg-red-100 text-red-600 cursor-pointer transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Upload Resource Modal */}
      <AnimatePresence>
        {showUploadModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 font-sans">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 max-w-lg w-full rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl relative"
            >
              <button
                onClick={() => setShowUploadModal(false)}
                className="absolute top-6 right-6 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400"
              >
                <X size={20} />
              </button>

              <div>
                <h3 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2">
                  <FolderOpen className="text-indigo-600" /> Upload Academic Resource
                </h3>
                <p className="text-xs text-gray-500 mt-1">Publish study notes, previous year papers, or videos for students.</p>
              </div>

              <form onSubmit={handleUploadResource} className="space-y-4">
                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Resource Title</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Operating Systems LRU Page Fault Notes"
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-xs font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as any)}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-xs font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="PDFs">PDFs</option>
                      <option value="PPTs">PPTs</option>
                      <option value="Videos">Videos</option>
                      <option value="Notes">Notes</option>
                      <option value="Assignments">Assignments</option>
                      <option value="Previous Year Papers">Previous Year Papers</option>
                      <option value="Sample Question Papers">Sample Question Papers</option>
                      <option value="Coding Resources">Coding Resources</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Subject</label>
                    <input
                      type="text"
                      required
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder="e.g. Data Structures"
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-xs font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">File URL / Attachment</label>
                  <input
                    type="url"
                    required
                    value={fileUrl}
                    onChange={(e) => setFileUrl(e.target.value)}
                    placeholder="https://domain.com/file.pdf"
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-xs font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Brief description of the study material..."
                    className="w-full p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-xs font-medium text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs rounded-2xl shadow-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Plus size={16} /> Publish Resource to Portal
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
