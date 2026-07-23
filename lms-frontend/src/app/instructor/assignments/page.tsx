"use client";
import React, { useState, useEffect } from "react";
import { 
  FileText, CheckCircle, Clock, Search, Filter, 
  ChevronRight, Mic, Play, MessageSquare, Award, AlertTriangle 
} from "lucide-react";
import axios from "axios";
import Link from "next/link";

export default function AssignmentGradingPortal() {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [gradeInput, setGradeInput] = useState("");
  const [feedbackInput, setFeedbackInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const res = await axios.get("/assignments/instructor");
      setAssignments(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGradeSubmit = async () => {
    if (!selectedSubmission) return;
    setIsSubmitting(true);
    setMessage(null);
    try {
      await axios.put(`/assignments/submissions/${selectedSubmission.id}/grade`, {
        gradedScore: parseFloat(gradeInput),
        teacherNote: feedbackInput
      });
      setMessage({ text: "Grade submitted successfully!", type: 'success' });
      setSelectedSubmission(null);
      fetchAssignments(); // Refresh list
      setTimeout(() => setMessage(null), 3000);
    } catch (err) {
      console.error(err);
      setMessage({ text: "Failed to submit grade.", type: 'error' });
      setTimeout(() => setMessage(null), 3000);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center text-gray-500 font-bold animate-pulse">Loading assignments...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-6rem)] flex flex-col md:flex-row gap-6 relative">
      
      {message && (
        <div className={`absolute top-0 left-1/2 -translate-x-1/2 z-50 p-4 rounded-xl shadow-lg text-sm font-bold flex items-center justify-center min-w-[300px] ${message.type === 'success' ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-red-100 text-red-800 border border-red-200'}`}>
          {message.text}
        </div>
      )}

      {/* Left Column: Submissions Inbox */}
      <div className={`${selectedSubmission ? 'hidden md:flex md:w-1/3' : 'w-full'} flex-col bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden`}>
        <div className="p-6 border-b border-gray-200 dark:border-gray-800">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <FileText className="text-indigo-600" /> Grading Inbox
          </h2>
          <div className="mt-4 flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
              <input 
                type="text" 
                placeholder="Search student or task..." 
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <button className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800">
              <Filter size={16} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {assignments.map(assignment => (
            <div key={assignment.id} className="border-b border-gray-100 dark:border-gray-800">
              <div className="px-6 py-3 bg-gray-50 dark:bg-gray-800/50 text-xs font-bold text-gray-500 uppercase tracking-wider">
                {assignment.title}
              </div>
              {assignment.submissions && assignment.submissions.length > 0 ? (
                assignment.submissions.map((sub: any) => (
                  <div 
                    key={sub.id} 
                    onClick={() => setSelectedSubmission({ ...sub, assignment })}
                    className={`px-6 py-4 cursor-pointer hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors flex items-center justify-between group ${selectedSubmission?.id === sub.id ? 'bg-indigo-50 dark:bg-indigo-900/30 border-l-4 border-indigo-600' : 'border-l-4 border-transparent'}`}
                  >
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-white text-sm">Student ID: {sub.studentId.substring(0,8)}...</h4>
                      <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                        <Clock size={12} /> Submitted {new Date(sub.submittedAt).toLocaleDateString()}
                      </p>
                    </div>
                    {sub.gradedScore ? (
                      <div className="flex items-center gap-1 text-green-600 bg-green-50 px-2 py-1 rounded text-xs font-bold">
                        <CheckCircle size={14} /> {sub.gradedScore}/{assignment.maxScore}
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-orange-600 bg-orange-50 px-2 py-1 rounded text-xs font-bold">
                        <AlertTriangle size={14} /> Pending
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="px-6 py-4 text-sm text-gray-500 italic">No submissions yet.</div>
              )}
            </div>
          ))}
          {assignments.length === 0 && (
            <div className="p-6 text-center text-gray-500 text-sm">No assignments found. Ensure you have created assignments in your courses.</div>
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
                className="md:hidden text-gray-500 mb-2 flex items-center gap-1 text-sm hover:text-indigo-600"
              >
                ← Back to Inbox
              </button>
              <h2 className="font-bold text-gray-900 dark:text-white">{selectedSubmission.assignment.title}</h2>
              <p className="text-xs text-gray-500">Student: {selectedSubmission.studentId}</p>
            </div>
            {selectedSubmission.plagiarismScore && (
              <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 text-red-700 rounded-lg text-sm font-bold border border-red-200">
                <AlertTriangle size={16} /> AI Plagiarism: {selectedSubmission.plagiarismScore}% Match
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto flex flex-col lg:flex-row">
            {/* Document Viewer Simulation */}
            <div className="flex-1 p-6 bg-gray-100 dark:bg-black border-r border-gray-200 dark:border-gray-800 overflow-y-auto">
              <div className="max-w-2xl mx-auto bg-white dark:bg-gray-900 p-8 rounded-lg shadow-sm min-h-[600px] border border-gray-200 dark:border-gray-700 prose dark:prose-invert">
                <div className="text-center text-gray-400 mb-8 border-b border-gray-200 dark:border-gray-800 pb-4">
                  <FileText size={48} className="mx-auto mb-2 opacity-50" />
                  <p className="text-sm font-bold">Simulated Submission Document Viewer</p>
                  <p className="text-xs">File: {selectedSubmission.fileUrl || "No file attached"}</p>
                </div>
                
                <h2>Essay Submission: Architecture Patterns</h2>
                <p>In this essay, I will discuss the differences between the virtual DOM and the real DOM. The virtual DOM is a lightweight copy of the real DOM...</p>
                <p>When state changes in a React component, a new virtual DOM tree is created. React then compares this new tree with the previous one, a process known as reconciliation.</p>
                
                {/* Simulated highlight for plagiarism */}
                <p className="bg-red-100 dark:bg-red-900/30 border-l-4 border-red-500 p-2 text-red-900 dark:text-red-200">
                  <span className="text-xs font-bold uppercase block text-red-500 mb-1">Warning: 92% Source Match</span>
                  "Next.js App Router introduces Server Components, allowing developers to render UI on the server, sending zero client-side JavaScript for those components, significantly improving initial page load performance."
                </p>

                <p>In conclusion, choosing the right rendering strategy depends heavily on the specific requirements of your application.</p>
              </div>
            </div>

            {/* Rubric & Grading Panel */}
            <div className="w-full lg:w-96 flex flex-col bg-white dark:bg-gray-900 shrink-0">
              <div className="p-6 flex-1 overflow-y-auto space-y-6">
                
                {/* Rubric */}
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                    <Award size={18} className="text-indigo-600" /> Scoring Rubric
                  </h3>
                  <div className="space-y-3">
                    {selectedSubmission.assignment.rubrics?.map((rubric: any, idx: number) => (
                      <div key={idx} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{rubric.criterion}</span>
                        <span className="text-sm font-bold text-indigo-600">/{rubric.maxPoints} pts</span>
                      </div>
                    ))}
                    {(!selectedSubmission.assignment.rubrics || selectedSubmission.assignment.rubrics.length === 0) && (
                      <p className="text-sm text-gray-500 italic">No rubric attached to this assignment.</p>
                    )}
                  </div>
                </div>

                {/* Teacher Notes */}
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
                    <MessageSquare size={18} className="text-indigo-600" /> Teacher Feedback
                  </h3>
                  
                  {/* Voice Feedback Tool */}
                  <div className="mb-3 flex items-center gap-3">
                    <button className="flex-1 flex items-center justify-center gap-2 py-2 bg-red-50 text-red-600 rounded-lg text-sm font-bold hover:bg-red-100 transition-colors">
                      <Mic size={16} /> Record Voice Note
                    </button>
                    {selectedSubmission.teacherNote?.includes('audio') && (
                      <button className="p-2 bg-gray-100 dark:bg-gray-800 text-gray-600 rounded-lg hover:bg-gray-200">
                        <Play size={16} />
                      </button>
                    )}
                  </div>

                  <textarea 
                    value={feedbackInput}
                    onChange={(e) => setFeedbackInput(e.target.value)}
                    placeholder="Type detailed feedback here..."
                    className="w-full bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 text-sm focus:outline-none focus:border-indigo-500 min-h-[120px]"
                  ></textarea>
                </div>

              </div>

              {/* Action Footer */}
              <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex-1">
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Final Score</label>
                    <div className="flex items-center gap-2">
                      <input 
                        type="number" 
                        value={gradeInput}
                        onChange={(e) => setGradeInput(e.target.value)}
                        placeholder="0"
                        className="w-20 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 font-bold text-lg focus:outline-none focus:border-indigo-500"
                      />
                      <span className="text-gray-500 font-bold">/ {selectedSubmission.assignment.maxScore}</span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={handleGradeSubmit}
                  disabled={isSubmitting || !gradeInput}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? "Submitting..." : "Submit Final Grade"}
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="hidden md:flex flex-1 flex-col items-center justify-center bg-gray-50 dark:bg-gray-900/50 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-800">
          <FileText size={64} className="text-gray-300 mb-4" />
          <h3 className="text-xl font-bold text-gray-500">Select a submission</h3>
          <p className="text-gray-400 mt-2">Choose a student's work from the inbox to start grading.</p>
        </div>
      )}

    </div>
  );
}
