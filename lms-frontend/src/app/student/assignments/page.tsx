"use client";
import React, { useState } from "react";
import { FileText, AlertCircle, CheckCircle2, Clock, UploadCloud, X } from "lucide-react";

export default function AssignmentsPage() {
  const [activeTab, setActiveTab] = useState("upcoming");
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null);

  const assignments = [
    {
      id: "a1",
      title: "Enterprise Architecture Case Study",
      course: "Advanced Next.js Patterns",
      dueDate: "Today, 11:59 PM",
      status: "pending",
      priority: "high",
      instructions: "Analyze the provided monolithic architecture and propose a micro-frontend based solution using Next.js App Router and Module Federation.",
      rubric: "Architecture (40%), Performance (30%), Code Quality (30%)"
    },
    {
      id: "a2",
      title: "UI Component Library Project",
      course: "Design Systems 101",
      dueDate: "Tomorrow, 5:00 PM",
      status: "pending",
      priority: "medium",
      instructions: "Build a reusable Button and Modal component using React, TailwindCSS, and Storybook. Ensure WCAG AA compliance.",
      rubric: "Accessibility (50%), Design (25%), Code Structure (25%)"
    },
    {
      id: "a3",
      title: "Server Components Quiz",
      course: "Advanced Next.js Patterns",
      dueDate: "Yesterday, 11:59 PM",
      status: "overdue",
      priority: "high",
    },
    {
      id: "a4",
      title: "React Hooks Implementation",
      course: "React Fundamentals",
      dueDate: "Last Week",
      status: "graded",
      grade: "95/100",
      feedback: "Excellent understanding of custom hooks. Your use of useCallback was perfect."
    }
  ];

  const filteredAssignments = assignments.filter(a => {
    if (activeTab === "upcoming") return a.status === "pending";
    if (activeTab === "overdue") return a.status === "overdue";
    if (activeTab === "graded") return a.status === "graded";
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Header & KPI */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Assignments</h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase">Due Soon</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">2</p>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center">
              <AlertCircle size={24} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase">Overdue</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">1</p>
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-500 uppercase">Graded</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">14</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 relative">
        {/* Assignment List */}
        <div className={`flex-1 space-y-6 ${selectedAssignment ? 'hidden lg:block lg:w-1/2 flex-none' : ''}`}>
          <div className="flex space-x-6 border-b border-gray-200 dark:border-gray-700">
            {['Upcoming', 'Overdue', 'Graded'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab.toLowerCase())}
                className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
                  activeTab === tab.toLowerCase() ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {filteredAssignments.map((assignment) => (
              <div 
                key={assignment.id} 
                onClick={() => setSelectedAssignment(assignment)}
                className={`p-5 rounded-xl border cursor-pointer transition-all ${
                  selectedAssignment?.id === assignment.id 
                    ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/10 ring-1 ring-primary-500' 
                    : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-primary-300'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-gray-900 dark:text-white text-lg">{assignment.title}</h3>
                  {assignment.status === "overdue" && <span className="bg-red-100 text-red-600 text-xs font-bold px-2 py-1 rounded">Overdue</span>}
                  {assignment.status === "graded" && <span className="bg-green-100 text-green-700 text-xs font-bold px-2 py-1 rounded">{assignment.grade}</span>}
                </div>
                <p className="text-sm text-gray-500 font-medium mb-4">{assignment.course}</p>
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <Clock size={16} /> Due: {assignment.dueDate}
                </div>
              </div>
            ))}
            
            {filteredAssignments.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                No assignments found in this category.
              </div>
            )}
          </div>
        </div>

        {/* Submission Workspace Panel */}
        {selectedAssignment && (
          <div className="flex-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl p-6 lg:p-8 sticky top-24">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{selectedAssignment.title}</h2>
                <p className="text-sm font-medium text-gray-500">{selectedAssignment.course}</p>
              </div>
              <button onClick={() => setSelectedAssignment(null)} className="text-gray-400 hover:text-gray-900 dark:hover:text-white lg:hidden">
                <X size={24} />
              </button>
            </div>

            {selectedAssignment.status === "graded" ? (
              <div className="space-y-6">
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-6 rounded-xl">
                  <h3 className="text-green-800 dark:text-green-300 font-bold mb-2">Grade: {selectedAssignment.grade}</h3>
                  <p className="text-green-700 dark:text-green-400 text-sm">{selectedAssignment.feedback}</p>
                </div>
              </div>
            ) : (
              <div className="space-y-8">
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white mb-2">Instructions</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{selectedAssignment.instructions || "Please complete the attached quiz or file."}</p>
                </div>

                {selectedAssignment.rubric && (
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white mb-2">Rubric</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-300">{selectedAssignment.rubric}</p>
                  </div>
                )}

                <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                  <h3 className="font-bold text-gray-900 dark:text-white mb-4">Submission Workspace</h3>
                  
                  {/* Mock File Uploader */}
                  <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-8 text-center hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer mb-4">
                    <UploadCloud size={48} className="mx-auto text-primary-500 mb-4" />
                    <p className="font-bold text-gray-900 dark:text-white mb-1">Drag and drop your files here</p>
                    <p className="text-sm text-gray-500">or click to browse (PDF, ZIP, DOCX)</p>
                  </div>

                  {/* Mock Rich Text Editor */}
                  <textarea 
                    className="w-full bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-4 text-sm focus:ring-2 focus:ring-primary-500 min-h-[150px]"
                    placeholder="Or type your response here..."
                  ></textarea>

                  <div className="flex justify-end gap-4 mt-6">
                    <button className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                      Save Draft
                    </button>
                    <button className="px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-bold shadow-sm">
                      Submit Assignment
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
