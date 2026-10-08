"use client";

import React, { useState, useEffect } from "react";
import { 
  FileText, CheckCircle, Clock, Search, Filter, 
  ChevronRight, Mic, Play, MessageSquare, Award, AlertTriangle,
  Plus, X, BookOpen, User, Check, ExternalLink
} from "lucide-react";
import api from "@/lib/api";
import Link from "next/link";
import BackButton from "@/components/ui/BackButton";

export default function AssignmentGradingPortal() {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "PENDING" | "GRADED">("ALL");
  
  // Grading state
  const [gradeInput, setGradeInput] = useState("");
  const [feedbackInput, setFeedbackInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Create Assignment modal state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createCourseId, setCreateCourseId] = useState("");
  const [createTitle, setCreateTitle] = useState("");
  const [createSubject, setCreateSubject] = useState("");
  const [createDescription, setCreateDescription] = useState("");
  const [createMaxScore, setCreateMaxScore] = useState("100");
  const [createDueDate, setCreateDueDate] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [assRes, subRes, coursesRes] = await Promise.all([
        api.get("/assignment").catch(() => ({ data: [] })),
        api.get("/assignment/instructor").catch(() => ({ data: [] })),
        api.get("/courses/instructor-courses").catch(() => ({ data: [] }))
      ]);

      const assData = assRes.data?.data || assRes.data || [];
      const subData = subRes.data?.data || subRes.data || [];
      const courseList = coursesRes.data?.data || coursesRes.data || [];

      setAssignments(Array.isArray(assData) ? assData : []);
      setSubmissions(Array.isArray(subData) ? subData : []);
      setCourses(Array.isArray(courseList) ? courseList : []);
    } catch (err) {
      console.error("Failed to load assignment data", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectSubmission = (sub: any) => {
    setSelectedSubmission(sub);
    setGradeInput(sub.gradedScore !== null && sub.gradedScore !== undefined ? String(sub.gradedScore) : "");
    setFeedbackInput(sub.teacherNote || "");
  };

  const handleGradeSubmit = async () => {
    if (!selectedSubmission) return;
    setIsSubmitting(true);
    setMessage(null);
    try {
      const scoreVal = parseFloat(gradeInput);
      if (isNaN(scoreVal)) {
        setMessage({ text: "Please enter a valid numeric grade.", type: 'error' });
        setIsSubmitting(false);
        return;
      }

      await api.put(`/assignment/submissions/${selectedSubmission.id}/grade`, {
        gradedScore: scoreVal,
        teacherNote: feedbackInput.trim()
      });

      setMessage({ text: "Grade submitted and saved successfully!", type: 'success' });
      
      // Update local state
      setSubmissions(prev => prev.map(s => s.id === selectedSubmission.id ? {
        ...s,
        gradedScore: scoreVal,
        teacherNote: feedbackInput.trim(),
        isGraded: true
      } : s));

      setSelectedSubmission((prev: any) => prev ? {
        ...prev,
        gradedScore: scoreVal,
        teacherNote: feedbackInput.trim(),
        isGraded: true
      } : null);

      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      console.error(err);
      setMessage({ text: "Failed to submit grade.", type: 'error' });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createTitle.trim()) return;

    setIsCreating(true);
    try {
      const payload = {
        title: createTitle.trim(),
        subject: createSubject.trim() || "Computer Science",
        courseId: createCourseId || (courses[0]?.id || "c1"),
        description: createDescription.trim() || "Complete the lab assignment.",
        maxScore: parseInt(createMaxScore) || 100,
        dueDate: createDueDate ? new Date(createDueDate).toISOString() : new Date(Date.now() + 7 * 86400000).toISOString(),
      };

      const res = await api.post("/assignment", payload);
      const newAss = res.data?.data || res.data;

      setAssignments(prev => [newAss, ...prev]);
      setShowCreateModal(false);
      setCreateTitle("");
      setCreateDescription("");
      setCreateSubject("");
      setCreateDueDate("");
      setMessage({ text: "Assignment created successfully!", type: "success" });
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      console.error(err);
      setMessage({ text: "Failed to create assignment.", type: "error" });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setIsCreating(false);
    }
  };

  // Filtered submissions list
  const filteredSubmissions = submissions.filter(sub => {
    const isGraded = sub.gradedScore !== null && sub.gradedScore !== undefined;
    if (statusFilter === "PENDING" && isGraded) return false;
    if (statusFilter === "GRADED" && !isGraded) return false;

    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const assTitle = (sub.assignment?.title || sub.title || "").toLowerCase();
    const studentName = (sub.student ? `${sub.student.firstName} ${sub.student.lastName || ''}` : sub.studentName || "").toLowerCase();
    const studentEmail = (sub.student?.email || sub.studentEmail || "").toLowerCase();

    return assTitle.includes(q) || studentName.includes(q) || studentEmail.includes(q);
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 font-sans">
      <BackButton href="/instructor" />

      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <FileText className="text-indigo-600" size={32} /> Assignment & Grading Portal
          </h1>
          <p className="text-gray-500 mt-1">Review student lab submissions, evaluate rubrics, and publish assignments.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold shadow-sm transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus size={18} /> Create New Assignment
          </button>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-xl shadow-md text-sm font-bold flex items-center justify-between ${
          message.type === 'success' 
            ? 'bg-green-50 text-green-800 border border-green-200 dark:bg-green-950/40 dark:text-green-300 dark:border-green-800' 
            : 'bg-red-50 text-red-800 border border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800'
        }`}>
          <span>{message.text}</span>
          <button onClick={() => setMessage(null)} className="text-xs opacity-70 hover:opacity-100">✕</button>
        </div>
      )}

      {/* Main Layout */}
      <div className="h-[calc(100vh-14rem)] min-h-[550px] flex flex-col md:flex-row gap-6 relative">
        
        {/* Left Column: Submissions Inbox */}
        <div className={`${selectedSubmission ? 'hidden md:flex md:w-5/12 lg:w-4/12' : 'w-full'} flex flex-col bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden`}>
          <div className="p-4 border-b border-gray-200 dark:border-gray-800 space-y-3">
            <div className="flex justify-between items-center">
              <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <FileText className="text-indigo-600" size={18} /> Submissions Inbox
              </h2>
              <span className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-800 rounded-full font-bold text-gray-500">
                {filteredSubmissions.length}
              </span>
            </div>

            {/* Filter Pills */}
            <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl text-xs font-bold">
              {(["ALL", "PENDING", "GRADED"] as const).map(tab => (
                <button
                  key={tab}
                  onClick={() => setStatusFilter(tab)}
                  className={`flex-1 py-1 rounded-lg transition-all ${
                    statusFilter === tab 
                      ? "bg-white dark:bg-gray-700 text-indigo-600 dark:text-indigo-300 shadow-sm" 
                      : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  {tab === "ALL" ? "All" : tab === "PENDING" ? "Pending" : "Graded"}
                </button>
              ))}
            </div>

            {/* Search input */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student or assignment..." 
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-xs text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Submissions scrollable list */}
          <div className="flex-1 overflow-y-auto divide-y divide-gray-100 dark:divide-gray-800">
            {isLoading ? (
              <div className="p-8 text-center text-gray-500 text-xs animate-pulse">Loading submissions...</div>
            ) : filteredSubmissions.length > 0 ? (
              filteredSubmissions.map((sub: any) => {
                const studentDisplayName = sub.student 
                  ? `${sub.student.firstName} ${sub.student.lastName || ''}`.trim()
                  : sub.studentName || `Student ${sub.studentId?.substring(0, 6) || ''}`;
                const isGraded = sub.gradedScore !== null && sub.gradedScore !== undefined;
                const isSelected = selectedSubmission?.id === sub.id;

                return (
                  <div 
                    key={sub.id} 
                    onClick={() => handleSelectSubmission(sub)}
                    className={`p-4 cursor-pointer hover:bg-indigo-50/50 dark:hover:bg-indigo-950/20 transition-all flex flex-col gap-1.5 ${
                      isSelected ? 'bg-indigo-50 dark:bg-indigo-950/30 border-l-4 border-indigo-600' : 'border-l-4 border-transparent'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold text-gray-900 dark:text-white text-xs line-clamp-1">
                        {sub.assignment?.title || sub.title || "Engineering Assignment"}
                      </h4>
                      {isGraded ? (
                        <span className="shrink-0 flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 rounded-md">
                          <CheckCircle size={12} /> {sub.gradedScore} pts
                        </span>
                      ) : (
                        <span className="shrink-0 flex items-center gap-1 text-[11px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded-md">
                          <Clock size={12} /> Pending
                        </span>
                      )}
                    </div>

                    <div className="flex justify-between items-center text-[11px] text-gray-500">
                      <span className="font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1">
                        <User size={11} /> {studentDisplayName}
                      </span>
                      <span>
                        {sub.submittedAt ? new Date(sub.submittedAt).toLocaleDateString() : "Recent"}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-8 text-center text-gray-500 text-xs space-y-2">
                <FileText size={32} className="mx-auto text-gray-300 dark:text-gray-700" />
                <p className="font-bold">No submissions found</p>
                <p className="text-[11px] text-gray-400">
                  {searchQuery ? "Try a different search query." : "When enrolled students submit assignments, they will appear here."}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Grading Workspace */}
        {selectedSubmission ? (
          <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
            
            {/* Header */}
            <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-900">
              <div>
                <button 
                  onClick={() => setSelectedSubmission(null)}
                  className="md:hidden text-gray-500 mb-2 flex items-center gap-1 text-xs hover:text-indigo-600"
                >
                  ← Back to Submissions
                </button>
                <h2 className="font-bold text-gray-900 dark:text-white text-base">
                  {selectedSubmission.assignment?.title || selectedSubmission.title || "Assignment Submission"}
                </h2>
                <p className="text-xs text-gray-500">
                  Student: {selectedSubmission.student 
                    ? `${selectedSubmission.student.firstName} ${selectedSubmission.student.lastName || ''} (${selectedSubmission.student.email})`
                    : selectedSubmission.studentName || selectedSubmission.studentId}
                </p>
              </div>

              {selectedSubmission.plagiarismScore !== undefined && selectedSubmission.plagiarismScore !== null && (
                <div className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold border ${
                  selectedSubmission.plagiarismScore > 10 
                    ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
                }`}>
                  <AlertTriangle size={14} /> Plagiarism: {selectedSubmission.plagiarismScore}%
                </div>
              )}
            </div>

            <div className="flex-1 overflow-y-auto flex flex-col lg:flex-row">
              {/* Submission Content Area */}
              <div className="flex-1 p-6 bg-gray-50 dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 overflow-y-auto space-y-6">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">Student Response / Code</h3>
                  <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm text-sm whitespace-pre-wrap font-mono text-gray-800 dark:text-gray-200 min-h-[220px]">
                    {selectedSubmission.submissionText || selectedSubmission.content || "No textual answer provided by student."}
                  </div>
                </div>

                {selectedSubmission.fileUrl && (
                  <div className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-800 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileText className="text-indigo-600" size={24} />
                      <div>
                        <p className="text-xs font-bold text-gray-900 dark:text-white">Attached File / Artifact</p>
                        <p className="text-[11px] text-gray-400 truncate max-w-sm">{selectedSubmission.fileUrl}</p>
                      </div>
                    </div>
                    <a 
                      href={selectedSubmission.fileUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg text-xs font-bold hover:bg-indigo-100 flex items-center gap-1.5"
                    >
                      <span>Open Document</span>
                      <ExternalLink size={13} />
                    </a>
                  </div>
                )}
              </div>

              {/* Rubric & Grading Controls */}
              <div className="w-full lg:w-80 flex flex-col bg-white dark:bg-gray-900 shrink-0">
                <div className="p-5 flex-1 overflow-y-auto space-y-5">
                  {/* Rubric Criteria */}
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white text-xs uppercase tracking-wider text-gray-500 mb-3 flex items-center gap-1.5">
                      <Award size={15} className="text-indigo-600" /> Evaluation Rubric
                    </h3>
                    <div className="space-y-2">
                      {selectedSubmission.assignment?.rubrics?.map((rubric: any, idx: number) => (
                        <div key={idx} className="p-2.5 bg-gray-50 dark:bg-gray-800/60 rounded-xl border border-gray-200 dark:border-gray-700/60 flex justify-between items-center text-xs">
                          <span className="font-medium text-gray-700 dark:text-gray-300">{rubric.criterion}</span>
                          <span className="font-bold text-indigo-600">/{rubric.maxPoints} pts</span>
                        </div>
                      ))}
                      {(!selectedSubmission.assignment?.rubrics || selectedSubmission.assignment.rubrics.length === 0) && (
                        <p className="text-xs text-gray-400 italic">Standard rubric (100 pts)</p>
                      )}
                    </div>
                  </div>

                  {/* Feedback Notes */}
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-1.5">
                      <MessageSquare size={15} className="text-indigo-600" /> Instructor Feedback
                    </label>
                    <textarea 
                      value={feedbackInput}
                      onChange={(e) => setFeedbackInput(e.target.value)}
                      placeholder="Write constructive evaluation notes and feedback..."
                      className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[100px] text-gray-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* Submit Grade Bar */}
                <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-gray-600 dark:text-gray-400">Awarded Score</label>
                    <div className="flex items-center gap-1.5">
                      <input 
                        type="number" 
                        value={gradeInput}
                        onChange={(e) => setGradeInput(e.target.value)}
                        placeholder="0"
                        className="w-20 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg px-2.5 py-1.5 font-bold text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-center"
                      />
                      <span className="text-xs font-bold text-gray-500">
                        / {selectedSubmission.assignment?.maxScore || 100}
                      </span>
                    </div>
                  </div>

                  <button 
                    onClick={handleGradeSubmit}
                    disabled={isSubmitting || !gradeInput}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isSubmitting ? "Saving..." : "Submit & Save Grade"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="hidden md:flex flex-1 flex-col items-center justify-center bg-gray-50 dark:bg-gray-900/50 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-800 p-8 text-center">
            <FileText size={48} className="text-gray-300 dark:text-gray-700 mb-3" />
            <h3 className="text-base font-bold text-gray-700 dark:text-gray-300">Select a submission to grade</h3>
            <p className="text-xs text-gray-400 max-w-sm mt-1">
              Choose a student from the inbox on the left to inspect their code, evaluate against rubrics, and provide feedback.
            </p>
          </div>
        )}
      </div>

      {/* Create Assignment Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 max-w-lg w-full shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-3">
              <div className="flex items-center gap-2 font-bold text-gray-900 dark:text-white">
                <FileText className="text-indigo-600" size={20} />
                <span>Create New Engineering Assignment</span>
              </div>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateAssignment} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Target Course *</label>
                <select
                  value={createCourseId}
                  onChange={(e) => setCreateCourseId(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {courses.map(c => (
                    <option key={c.id} value={c.id}>{c.title} ({c.code || "COURSE"})</option>
                  ))}
                  {courses.length === 0 && (
                    <option value="c1">Default Engineering Course</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Assignment Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lab 4: Binary Search Trees & AVL Balancing"
                  value={createTitle}
                  onChange={(e) => setCreateTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Subject</label>
                  <input
                    type="text"
                    placeholder="e.g. Data Structures"
                    value={createSubject}
                    onChange={(e) => setCreateSubject(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Max Score</label>
                  <input
                    type="number"
                    value={createMaxScore}
                    onChange={(e) => setCreateMaxScore(e.target.value)}
                    className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Due Date</label>
                <input
                  type="date"
                  value={createDueDate}
                  onChange={(e) => setCreateDueDate(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Instructions / Description</label>
                <textarea
                  rows={3}
                  placeholder="Detail the technical requirements and submission instructions..."
                  value={createDescription}
                  onChange={(e) => setCreateDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2 cursor-pointer"
                >
                  {isCreating ? "Creating..." : "Publish Assignment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
