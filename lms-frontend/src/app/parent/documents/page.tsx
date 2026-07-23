"use client";
import React, { useState } from "react";
import { FileText, Download, Share2, Search, Filter, ShieldCheck, Clock, FolderOpen, MoreVertical, File } from "lucide-react";

export default function DocumentsPage() {
  const [activeTab, setActiveTab] = useState("academic");

  const categories = [
    { id: "academic", label: "Academic Records", count: 12 },
    { id: "financial", label: "Financial & Receipts", count: 8 },
    { id: "medical", label: "Medical Records", count: 3 },
    { id: "certificates", label: "Certificates", count: 4 },
  ];

  const documents = [
    { id: 1, name: "Term 1 Report Card", type: "PDF", size: "2.4 MB", date: "Oct 15, 2024", verified: true, category: "academic" },
    { id: 2, name: "Attendance Transcript YTD", type: "PDF", size: "1.1 MB", date: "Nov 01, 2024", verified: true, category: "academic" },
    { id: 3, name: "Term 2 Tuition Receipt", type: "PDF", size: "0.8 MB", date: "Aug 10, 2024", verified: true, category: "financial" },
    { id: 4, name: "Annual Health Certificate", type: "PDF", size: "3.2 MB", date: "Jan 12, 2024", verified: true, category: "medical" },
    { id: 5, name: "Science Fair Merit Certificate", type: "JPEG", size: "4.5 MB", date: "Sep 20, 2024", verified: false, category: "certificates" },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Document Center</h1>
          <p className="text-gray-500">Securely access and manage Emma's academic, financial, and institutional records.</p>
        </div>
        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow-sm flex items-center gap-2">
          <FolderOpen size={18} /> Upload Document
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        
        {/* Left Sidebar - Categories */}
        <div className="w-full md:w-64 shrink-0 space-y-6">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-4 shadow-sm">
            <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">Categories</h2>
            <div className="space-y-1">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveTab(cat.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === cat.id 
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 font-bold' 
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
                >
                  <span className="flex items-center gap-2"><FolderOpen size={16} className={activeTab === cat.id ? 'text-blue-600' : 'text-gray-400'}/> {cat.label}</span>
                  <span className={`text-xs ${activeTab === cat.id ? 'bg-blue-200 dark:bg-blue-800 text-blue-800 dark:text-blue-200' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'} px-2 py-0.5 rounded-full`}>
                    {cat.count}
                  </span>
                </button>
              ))}
            </div>
          </div>
          
          <div className="bg-gradient-to-b from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-900 p-5 rounded-xl border border-blue-100 dark:border-blue-900/30">
            <h3 className="text-sm font-bold text-blue-900 dark:text-blue-400 mb-2 flex items-center gap-2">
              <ShieldCheck size={16} /> AI Verification
            </h3>
            <p className="text-xs text-blue-700 dark:text-blue-300 mb-4 leading-relaxed">
              All official institution documents are digitally signed and cryptographically verified.
            </p>
          </div>
        </div>

        {/* Main Area */}
        <div className="flex-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm flex flex-col">
          
          <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row justify-between items-center gap-4 bg-gray-50/50 dark:bg-gray-800/30 rounded-t-2xl">
            <div className="relative w-full sm:max-w-md">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search documents..." 
                className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
              />
            </div>
            <button className="px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center gap-2 shadow-sm w-full sm:w-auto justify-center">
              <Filter size={16} /> Filter
            </button>
          </div>

          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[600px]">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800 text-xs uppercase tracking-wider text-gray-500 font-bold bg-white dark:bg-gray-900">
                  <th className="py-4 px-6">Document Name</th>
                  <th className="py-4 px-6">Date Added</th>
                  <th className="py-4 px-6">Size / Type</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800/50">
                {documents.filter(d => d.category === activeTab).map((doc) => (
                  <tr key={doc.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors group">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                          doc.type === 'PDF' ? 'bg-red-50 text-red-600 dark:bg-red-900/20' : 'bg-blue-50 text-blue-600 dark:bg-blue-900/20'
                        }`}>
                          <FileText size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            {doc.name} 
                            {doc.verified && <span title="Officially Verified"><ShieldCheck size={14} className="text-green-500" /></span>}
                          </p>
                          <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><Clock size={12}/> Added by Institution</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-sm text-gray-600 dark:text-gray-400">{doc.date}</td>
                    <td className="py-4 px-6 text-sm text-gray-600 dark:text-gray-400">{doc.size} • {doc.type}</td>
                    <td className="py-4 px-6">
                      <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800 rounded-lg transition-colors" title="Download">
                          <Download size={18} />
                        </button>
                        <button className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800 rounded-lg transition-colors" title="Share Securely">
                          <Share2 size={18} />
                        </button>
                        <button className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                          <MoreVertical size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {documents.filter(d => d.category === activeTab).length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-gray-500">
                      <File size={48} className="mx-auto text-gray-300 mb-3" />
                      <p className="text-sm font-bold text-gray-900 dark:text-white">No documents found</p>
                      <p className="text-xs">There are no documents in this category.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

        </div>

      </div>
    </div>
  );
}
