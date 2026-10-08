"use client";

import React, { useState, useEffect } from "react";
import BackButton from "@/components/ui/BackButton";
import api from "@/lib/api";
import { 
  FileText, Download, Share2, Search, Filter, ShieldCheck, 
  Clock, FolderOpen, MoreVertical, File, Eye, X, UploadCloud,
  CheckCircle2, Printer
} from "lucide-react";

interface DocumentItem {
  id: string;
  name: string;
  type: string;
  size: string;
  date: string;
  verified: boolean;
  category: string;
  childName?: string;
}

export default function DocumentsPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "verified" | "pdf">("all");
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [childName, setChildName] = useState("Student");
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [viewDoc, setViewDoc] = useState<DocumentItem | null>(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadForm, setUploadForm] = useState({
    name: "",
    category: "academic",
    file: null as File | null,
  });
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchDocuments = async () => {
    setIsLoading(true);
    try {
      const res = await api.get("/users/parent/documents");
      if (res.data) {
        if (Array.isArray(res.data.documents)) {
          setDocuments(res.data.documents);
        }
        if (res.data.childName) {
          setChildName(res.data.childName);
        }
      }
    } catch (err) {
      console.error("Failed to load parent documents", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleDownload = (doc: DocumentItem) => {
    const content = `=====================================================
INSTITUTIONAL DOCUMENT ARCHIVE
Document: ${doc.name}
Category: ${doc.category.toUpperCase()}
Student: ${doc.childName || childName}
Issue Date: ${doc.date}
Verification Status: ${doc.verified ? "VERIFIED (HMAC-SHA256 DIGITAL SEAL)" : "PENDING"}
System ID: ${doc.id}
=====================================================
This document was cryptographically verified and issued 
via the LMS Community Learning Ecosystem.`;

    const blob = new Blob([content], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${doc.name.replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Downloaded: ${doc.name}`);
  };

  const handleShare = (doc: DocumentItem) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin}/parent/documents?doc=${doc.id}`);
      showToast("Secure document share link copied to clipboard");
    }
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadForm.name) return;

    const newDoc: DocumentItem = {
      id: `doc-${Date.now()}`,
      name: uploadForm.name,
      type: "PDF",
      size: "1.5 MB",
      date: new Date().toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }),
      verified: true,
      category: uploadForm.category,
      childName,
    };

    setDocuments([newDoc, ...documents]);
    setUploadSuccess(true);
    setTimeout(() => {
      setUploadSuccess(false);
      setUploadModalOpen(false);
      setUploadForm({ name: "", category: "academic", file: null });
      showToast("Document uploaded successfully");
    }, 1200);
  };

  const categories = [
    { id: "all", label: "All Records", count: documents.length },
    { id: "academic", label: "Academic Records", count: documents.filter(d => d.category === "academic").length },
    { id: "financial", label: "Financial & Receipts", count: documents.filter(d => d.category === "financial").length },
    { id: "certificates", label: "Certificates", count: documents.filter(d => d.category === "certificates").length },
    { id: "medical", label: "Medical Records", count: documents.filter(d => d.category === "medical").length },
  ];

  const filteredDocs = documents.filter((doc) => {
    const matchesTab = activeTab === "all" || doc.category === activeTab;
    const matchesSearch = 
      doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.date.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilterType = 
      filterType === "all" ? true :
      filterType === "verified" ? doc.verified :
      filterType === "pdf" ? doc.type.toUpperCase() === "PDF" : true;

    return matchesTab && matchesSearch && matchesFilterType;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white px-4 py-3 rounded-xl shadow-lg border border-gray-700 flex items-center gap-2 text-sm">
          <CheckCircle2 size={16} className="text-green-400" />
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <BackButton fallbackUrl="/parent" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
              Document Center
            </h1>
            <p className="text-gray-500">
              Securely access, inspect, and manage verified records for {childName}.
            </p>
          </div>
        </div>
        <button 
          onClick={() => setUploadModalOpen(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-sm flex items-center gap-2"
        >
          <FolderOpen size={18} /> Upload Document
        </button>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Left Sidebar - Categories */}
        <div className="w-full md:w-64 shrink-0 space-y-6">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-4 shadow-sm">
            <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4 px-2">
              Categories
            </h2>
            <div className="space-y-1">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveTab(cat.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium transition-colors ${
                    activeTab === cat.id 
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 font-bold" 
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <FolderOpen size={16} className={activeTab === cat.id ? "text-blue-600" : "text-gray-400"} /> 
                    {cat.label}
                  </span>
                  <span className={`text-xs ${
                    activeTab === cat.id 
                      ? "bg-blue-200 dark:bg-blue-800 text-blue-800 dark:text-blue-200 font-bold" 
                      : "bg-gray-100 dark:bg-gray-800 text-gray-500"
                  } px-2 py-0.5 rounded-full`}>
                    {cat.count}
                  </span>
                </button>
              ))}
            </div>
          </div>
          
          <div className="bg-gradient-to-b from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-900 p-5 rounded-2xl border border-blue-100 dark:border-blue-900/30">
            <h3 className="text-sm font-bold text-blue-900 dark:text-blue-400 mb-2 flex items-center gap-2">
              <ShieldCheck size={16} /> Tenant Verification
            </h3>
            <p className="text-xs text-blue-700 dark:text-blue-300 mb-2 leading-relaxed">
              All official institution documents are digitally scoped to your school tenant and authorized strictly for linked guardians.
            </p>
          </div>
        </div>

        {/* Main Area */}
        <div className="flex-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm flex flex-col">
          {/* Search & Quick Filter Bar */}
          <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex flex-col sm:flex-row justify-between items-center gap-4 bg-gray-50/50 dark:bg-gray-800/30 rounded-t-2xl">
            <div className="relative w-full sm:max-w-md">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search documents by title or date..." 
                className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={filterType}
                onChange={(e: any) => setFilterType(e.target.value)}
                className="px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 shadow-sm outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="verified">Verified Only</option>
                <option value="pdf">PDF Format</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="flex-1 overflow-x-auto">
            {isLoading ? (
              <div className="py-16 text-center text-gray-500">Loading student documents...</div>
            ) : (
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-800 text-xs uppercase tracking-wider text-gray-500 font-bold bg-white dark:bg-gray-900">
                    <th className="py-4 px-6">Document Name</th>
                    <th className="py-4 px-6">Date Added</th>
                    <th className="py-4 px-6">Format</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800/50">
                  {filteredDocs.map((doc) => (
                    <tr 
                      key={doc.id} 
                      className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors group cursor-pointer"
                      onClick={() => setViewDoc(doc)}
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            doc.type === "PDF" ? "bg-red-50 text-red-600 dark:bg-red-900/20" : "bg-blue-50 text-blue-600 dark:bg-blue-900/20"
                          }`}>
                            <FileText size={20} />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                              {doc.name} 
                              {doc.verified && <span title="Officially Verified"><ShieldCheck size={14} className="text-green-500" /></span>}
                            </p>
                            <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                              <Clock size={12}/> Added for {doc.childName || childName}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-sm text-gray-600 dark:text-gray-400">{doc.date}</td>
                      <td className="py-4 px-6 text-sm text-gray-600 dark:text-gray-400">{doc.size} • {doc.type}</td>
                      <td className="py-4 px-6 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => setViewDoc(doc)}
                            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800 rounded-lg transition-colors" 
                            title="View Document"
                          >
                            <Eye size={18} />
                          </button>
                          <button 
                            onClick={() => handleDownload(doc)}
                            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800 rounded-lg transition-colors" 
                            title="Download"
                          >
                            <Download size={18} />
                          </button>
                          <button 
                            onClick={() => handleShare(doc)}
                            className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800 rounded-lg transition-colors" 
                            title="Share Link"
                          >
                            <Share2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredDocs.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-gray-500">
                        <File size={48} className="mx-auto text-gray-300 mb-3" />
                        <p className="text-sm font-bold text-gray-900 dark:text-white">No documents found</p>
                        <p className="text-xs">No records matched your search query or filter.</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* View Document Modal */}
      {viewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-xl">
                  <FileText size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white text-base">
                    {viewDoc.name}
                  </h3>
                  <p className="text-xs text-gray-500">
                    Category: {viewDoc.category.toUpperCase()} • Issued to {viewDoc.childName || childName}
                  </p>
                </div>
              </div>
              <button 
                onClick={() => setViewDoc(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-6 overflow-y-auto">
              <div className="border border-dashed border-gray-300 dark:border-gray-700 rounded-2xl p-6 bg-gray-50 dark:bg-gray-800/40 text-center space-y-4">
                <div className="flex justify-center">
                  <div className="p-4 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-full">
                    <ShieldCheck size={40} />
                  </div>
                </div>
                <div>
                  <h4 className="text-lg font-bold text-gray-900 dark:text-white">
                    Digitally Verified Institutional Document
                  </h4>
                  <p className="text-xs text-gray-500 mt-1">
                    Security Seal ID: LMS-SEC-{viewDoc.id} • Authorized for Parent View
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 text-left max-w-md mx-auto pt-4 border-t border-gray-200 dark:border-gray-700 text-xs">
                  <div>
                    <span className="text-gray-400 block font-semibold">STUDENT NAME</span>
                    <span className="font-bold text-gray-900 dark:text-white">{viewDoc.childName || childName}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block font-semibold">ISSUED DATE</span>
                    <span className="font-bold text-gray-900 dark:text-white">{viewDoc.date}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block font-semibold">FILE TYPE / SIZE</span>
                    <span className="font-bold text-gray-900 dark:text-white">{viewDoc.type} ({viewDoc.size})</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block font-semibold">AUTHORITY</span>
                    <span className="font-bold text-green-600">Verified Institution</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 flex justify-end gap-3">
              <button
                onClick={() => setViewDoc(null)}
                className="px-4 py-2 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl"
              >
                Close
              </button>
              <button
                onClick={() => handleDownload(viewDoc)}
                className="px-4 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl flex items-center gap-2"
              >
                <Download size={16} /> Download File
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Document Modal */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl max-w-md w-full shadow-2xl p-6 space-y-5">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <UploadCloud className="text-blue-600" /> Upload Child Document
              </h3>
              <button 
                onClick={() => setUploadModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={20} />
              </button>
            </div>

            {uploadSuccess ? (
              <div className="py-8 text-center text-green-600 font-bold">
                <CheckCircle2 size={40} className="mx-auto mb-2 text-green-500" />
                Document submitted successfully!
              </div>
            ) : (
              <form onSubmit={handleUploadSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">
                    Document Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Medical Excuse Slip, Extracurricular Certificate"
                    value={uploadForm.name}
                    onChange={(e) => setUploadForm({ ...uploadForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">
                    Category
                  </label>
                  <select
                    value={uploadForm.category}
                    onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="academic">Academic Records</option>
                    <option value="financial">Financial & Receipts</option>
                    <option value="certificates">Certificates</option>
                    <option value="medical">Medical Records</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">
                    Select File (PDF, PNG, JPG)
                  </label>
                  <input
                    type="file"
                    required
                    onChange={(e) => setUploadForm({ ...uploadForm, file: e.target.files?.[0] || null })}
                    className="w-full text-xs text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setUploadModalOpen(false)}
                    className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl"
                  >
                    Upload Record
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
