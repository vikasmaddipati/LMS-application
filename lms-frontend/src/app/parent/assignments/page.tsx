"use client";

import React, { useState, useEffect } from "react";
import { BookOpen, Clock, CheckCircle2, AlertTriangle, FileText, Download, MessageSquare, BrainCircuit, Calendar } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadialBarChart, RadialBar, Legend } from 'recharts';
import api from "@/lib/api";
import { useActiveChild } from "@/hooks/useActiveChild";

import BackButton from "@/components/ui/BackButton";

export default function AssignmentsPage() {
  const activeChildId = useActiveChild();
  const [activeTab, setActiveTab] = useState("pending");
  const [assignments, setAssignments] = useState<any[]>([]);
  const [stats, setStats] = useState({
    pendingCount: 0,
    submittedCount: 0,
    gradedCount: 0,
    totalCount: 0,
    completionRate: 100,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchAssignments = async () => {
      setLoading(true);
      try {
        const url = activeChildId
          ? `/users/parent/assignments?childId=${encodeURIComponent(activeChildId)}`
          : "/users/parent/assignments";
        const res = await api.get(url);
        if (isMounted && res.data) {
          setAssignments(res.data.assignments || []);
          setStats({
            pendingCount: res.data.pendingCount || 0,
            submittedCount: res.data.submittedCount || 0,
            gradedCount: res.data.gradedCount || 0,
            totalCount: res.data.totalCount || 0,
            completionRate: res.data.completionRate ?? 100,
          });
        }
      } catch (err) {
        console.error("Failed to load parent assignments", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchAssignments();
    return () => { isMounted = false; };
  }, [activeChildId]);

  const workloadData = [
    { name: 'Pending', workload: stats.pendingCount, fill: '#f59e0b' },
    { name: 'Submitted', workload: stats.submittedCount, fill: '#3b82f6' },
    { name: 'Graded', workload: stats.gradedCount, fill: '#10b981' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <BackButton fallbackUrl="/parent" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Assignments & Homework</h1>
            <p className="text-gray-500">Monitor pending tasks, homework workload, and teacher feedback.</p>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-lg flex items-center justify-center">
              <Clock size={20} />
            </div>
            <span className="text-orange-600 text-xs font-bold px-2 py-1 bg-orange-50 rounded">Action Needed</span>
          </div>
          <p className="text-sm font-bold text-gray-500 uppercase">Pending Tasks</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.pendingCount}</p>
        </div>
        
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 bg-green-100 text-green-600 rounded-lg flex items-center justify-center">
              <CheckCircle2 size={20} />
            </div>
          </div>
          <p className="text-sm font-bold text-gray-500 uppercase">Completion Rate</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.completionRate}%</p>
        </div>

        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 bg-red-100 text-red-600 rounded-lg flex items-center justify-center">
              <AlertTriangle size={20} />
            </div>
          </div>
          <p className="text-sm font-bold text-gray-500 uppercase">Late / Overdue</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{assignments.filter((a) => a.status === 'late').length}</p>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-xl border border-blue-100 dark:border-blue-900/30 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center">
              <BrainCircuit size={20} />
            </div>
          </div>
          <p className="text-sm font-bold text-blue-800 dark:text-blue-300 uppercase">Est. Workload Today</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.pendingCount > 0 ? `${(stats.pendingCount * 1.5).toFixed(1)} hrs` : '0 hrs'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Tabs */}
          <div className="flex space-x-6 border-b border-gray-200 dark:border-gray-800">
            {['Pending', 'Submitted', 'Graded'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab.toLowerCase())}
                className={`pb-4 text-sm font-bold border-b-2 transition-colors ${
                  activeTab === tab.toLowerCase() ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {assignments.filter(a => activeTab === 'pending' ? (a.status === 'pending' || a.status === 'late') : a.status === activeTab).map((assignment) => (
              <div key={assignment.id} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm hover:border-blue-300 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-bold px-2 py-1 rounded ${
                      assignment.subject === 'Math' ? 'bg-blue-100 text-blue-700' :
                      assignment.subject === 'Science' ? 'bg-purple-100 text-purple-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {assignment.subject}
                    </span>
                    {assignment.priority === 'high' && (
                      <span className="text-xs font-bold text-red-600 flex items-center gap-1">
                        <AlertTriangle size={12} /> High Priority
                      </span>
                    )}
                  </div>
                  <span className={`text-xs font-bold ${
                    assignment.status === 'late' ? 'text-red-600' : 
                    assignment.status === 'pending' ? 'text-orange-500' : 'text-green-600'
                  }`}>
                    {assignment.status === 'late' ? 'LATE' : assignment.due}
                  </span>
                </div>
                
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{assignment.title}</h3>
                
                {assignment.status === 'graded' && (
                  <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-100 dark:border-gray-700">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-bold text-gray-900 dark:text-white">Grade: {assignment.grade}</span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2">
                      <MessageSquare size={16} className="mt-0.5 text-blue-500 shrink-0" />
                      {assignment.feedback}
                    </p>
                  </div>
                )}
                
                {assignment.status === 'pending' && (
                  <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1"><Clock size={16} /> Est. {assignment.estTime}</span>
                  </div>
                )}
              </div>
            ))}
          </div>

        </div>

        {/* Sidebar Analytics */}
        <div className="space-y-8">
          
          {/* Workload Distribution */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Subject Workload</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart cx="50%" cy="50%" innerRadius="20%" outerRadius="100%" barSize={10} data={workloadData}>
                  <RadialBar background dataKey="workload" cornerRadius={10} />
                  <Legend iconSize={10} layout="vertical" verticalAlign="middle" align="right" />
                  <Tooltip />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Insights */}
          <div className="bg-gradient-to-b from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-900 p-6 rounded-xl border border-blue-100 dark:border-blue-900/30 shadow-sm">
            <h2 className="text-sm font-bold text-blue-800 dark:text-blue-400 mb-4 flex items-center gap-2">
              <BrainCircuit size={18} /> AI Workload Insights
            </h2>
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed mb-4">
              Your student has upcoming assignments this week. Review pending items and milestones to help maintain consistent progress.
            </p>
            <div className="p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 text-sm font-medium">
              Suggestion: Encourage starting the Physics Lab Report tonight to avoid a backlog.
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
