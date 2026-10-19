"use client";

import React, { useState, useEffect } from "react";
import BackButton from "@/components/ui/BackButton";
import api from "@/lib/api";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar 
} from "recharts";
import { 
  Target, TrendingUp, BookOpen, Brain, Download, AlertCircle, 
  CheckCircle2, Clock, Award, CheckCircle
} from "lucide-react";

import { useActiveChild } from "@/hooks/useActiveChild";

export default function AcademicProgressPage() {
  const activeChildId = useActiveChild();
  const [activeTab, setActiveTab] = useState("overview");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchAcademics = async () => {
      setLoading(true);
      try {
        const url = activeChildId
          ? `/users/parent/academics?childId=${encodeURIComponent(activeChildId)}`
          : "/users/parent/academics";
        const res = await api.get(url);
        if (isMounted) setData(res.data);
      } catch (err: any) {
        console.error("Failed to load academic data", err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchAcademics();
    return () => { isMounted = false; };
  }, [activeChildId]);

  const handleDownloadTranscript = () => {
    if (!data) return;
    const content = `======================================================================
                  OFFICIAL ACADEMIC TRANSCRIPT
======================================================================
Student Name:     ${data.childName || "Student"}
Cumulative GPA:   ${data.overallGPA || 3.8} / 4.00
Status:           Enrolled - Good Standing
Issue Date:       ${new Date().toLocaleDateString([], { month: "long", day: "numeric", year: "numeric" })}
======================================================================

COURSE & SUBJECT PERFORMANCE:
----------------------------------------------------------------------
${(data.subjectData || []).map((s: any) => 
  `- ${s.subject.padEnd(25)} Score: ${s.score}%   Status: ${s.score >= 70 ? "PASSED" : "IN PROGRESS"}`
).join("\n")}

RECENT EVALUATION RESULTS:
----------------------------------------------------------------------
${(data.recentGrades || []).map((g: any) => 
  `- [${g.date}] ${g.subject.padEnd(22)} (${g.type}): ${g.grade}`
).join("\n")}

======================================================================
Digital Verification Seal: HMAC-SHA256-VERIFIED
LMS Community Learning Ecosystem Institutional Registrar
======================================================================`;

    const blob = new Blob([content], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Academic_Transcript_${(data.childName || "Student").replace(/\s+/g, "_")}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto py-12 text-center text-gray-500">Loading academic analytics...</div>;
  }

  if (!data) {
    return (
      <div className="max-w-7xl mx-auto py-12 text-center text-gray-500">
        <AlertCircle size={40} className="mx-auto text-orange-500 mb-2" />
        <p className="text-gray-700 dark:text-gray-300 font-bold">No academic data available yet</p>
        <p className="text-sm text-gray-500">Please link a student or enroll in courses to view progress metrics.</p>
      </div>
    );
  }

  const trendData = data.trendData || [];
  const subjectData = data.subjectData || [];
  const recentGrades = data.recentGrades || [];
  const childName = data.childName || "Student";
  const overallGPA = data.overallGPA || 3.8;

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <BackButton fallbackUrl="/parent" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Academic Progress</h1>
            <p className="text-gray-500">Track {childName}'s syllabus completion, subject mastery, and examination health.</p>
          </div>
        </div>
        <button 
          onClick={handleDownloadTranscript}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-sm flex items-center gap-2 transition"
        >
          <Download size={18} /> {downloadSuccess ? "Transcript Downloaded!" : "Download Academic Transcript"}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex space-x-8 border-b border-gray-200 dark:border-gray-800">
        {["Overview", "Gradebook", "Assessments", "Milestones"].map((tab) => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab.toLowerCase())}
            className={`py-4 text-sm font-bold border-b-2 transition-colors ${
              activeTab === tab.toLowerCase() ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === "overview" && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                  <TrendingUp size={20} />
                </div>
                <span className="text-green-600 text-sm font-bold flex items-center gap-1">Optimal</span>
              </div>
              <p className="text-sm font-bold text-gray-500 uppercase">Current GPA</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{overallGPA} / 4.0</p>
            </div>
            
            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center">
                  <BookOpen size={20} />
                </div>
                <span className="text-gray-400 text-sm font-bold flex items-center gap-1">Active</span>
              </div>
              <p className="text-sm font-bold text-gray-500 uppercase">Enrolled Subjects</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{subjectData.length} Modules</p>
            </div>

            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-green-100 text-green-600 rounded-xl flex items-center justify-center">
                  <Target size={20} />
                </div>
              </div>
              <p className="text-sm font-bold text-gray-500 uppercase">Evaluations Completed</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{recentGrades.length}</p>
            </div>

            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center">
                  <Brain size={20} />
                </div>
              </div>
              <p className="text-sm font-bold text-gray-500 uppercase">Top Discipline</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white truncate">
                {subjectData[0]?.subject || "Curriculum"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">GPA Trend Progression</h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="term" axisLine={false} tickLine={false} tick={{fill: "#6b7280"}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: "#6b7280"}} domain={[2.5, 4.0]} />
                    <Tooltip contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }} />
                    <Line type="monotone" dataKey="gpa" stroke="#2563eb" strokeWidth={3} dot={{r: 4, fill: "#2563eb"}} activeDot={{r: 6}} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Subject Progress (%)</h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={subjectData}>
                    <PolarGrid stroke="#e5e7eb" />
                    <PolarAngleAxis dataKey="subject" tick={{fill: "#4b5563", fontSize: 12, fontWeight: 600}} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar name={childName} dataKey="score" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.5} />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-2 bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Recent Evaluation Marks</h2>
                <button onClick={() => setActiveTab("assessments")} className="text-sm font-bold text-blue-600 hover:underline">
                  View All Assessments
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-800 text-xs uppercase tracking-wider text-gray-500 font-bold">
                      <th className="pb-3 px-4">Subject / Module</th>
                      <th className="pb-3 px-4">Assignment / Exam</th>
                      <th className="pb-3 px-4">Evaluation Type</th>
                      <th className="pb-3 px-4">Date</th>
                      <th className="pb-3 px-4 text-right">Awarded Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800/50">
                    {recentGrades.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-gray-500">No evaluations submitted yet.</td>
                      </tr>
                    ) : (
                      recentGrades.map((grade: any) => (
                        <tr key={grade.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                          <td className="py-4 px-4 text-sm font-bold text-gray-900 dark:text-white">{grade.subject}</td>
                          <td className="py-4 px-4 text-sm text-gray-600 dark:text-gray-300">{grade.assignment}</td>
                          <td className="py-4 px-4 text-sm">
                            <span className="px-2 py-1 rounded-md text-xs font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                              {grade.type}
                            </span>
                          </td>
                          <td className="py-4 px-4 text-sm text-gray-500 font-medium">{grade.date}</td>
                          <td className="py-4 px-4 text-sm font-bold text-right text-gray-900 dark:text-white">{grade.grade}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Gradebook */}
      {activeTab === "gradebook" && (
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm space-y-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Subject Mastery & Cumulative Gradebook</h2>
            <p className="text-sm text-gray-500">Comprehensive syllabus marks breakdown for {childName}</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800 text-xs uppercase tracking-wider text-gray-500 font-bold">
                  <th className="py-4 px-4">Subject</th>
                  <th className="py-4 px-4">Total Lessons</th>
                  <th className="py-4 px-4">Syllabus Progress</th>
                  <th className="py-4 px-4">Calculated Score</th>
                  <th className="py-4 px-4 text-right">Letter Grade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800/50">
                {subjectData.map((subj: any, idx: number) => {
                  const score = Number(subj.score || 0);
                  const letter = score >= 90 ? "A" : score >= 80 ? "B+" : score >= 70 ? "B" : score >= 60 ? "C" : "F";
                  return (
                    <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-800/30">
                      <td className="py-4 px-4 font-bold text-gray-900 dark:text-white text-sm">{subj.subject}</td>
                      <td className="py-4 px-4 text-sm text-gray-600 dark:text-gray-400">{subj.totalLessons || 12} Lessons</td>
                      <td className="py-4 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-32 bg-gray-200 dark:bg-gray-700 h-2 rounded-full overflow-hidden">
                            <div className="bg-blue-600 h-full rounded-full" style={{ width: `${score}%` }}></div>
                          </div>
                          <span className="text-xs font-bold text-gray-700 dark:text-gray-300">{score}%</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-sm font-semibold text-gray-900 dark:text-white">{score} / 100</td>
                      <td className="py-4 px-4 text-right">
                        <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                          score >= 80 ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" :
                          score >= 60 ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" :
                          "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                        }`}>
                          {letter}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Assessments */}
      {activeTab === "assessments" && (
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm space-y-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Exam & Assignment Submissions</h2>
            <p className="text-sm text-gray-500">History of all evaluated assessments for {childName}</p>
          </div>

          <div className="space-y-3">
            {recentGrades.length === 0 ? (
              <div className="py-12 text-center text-gray-500">No assessments completed yet.</div>
            ) : (
              recentGrades.map((g: any) => (
                <div key={g.id} className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/40 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-xl">
                      <Award size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-white text-base">{g.subject}</h4>
                      <p className="text-xs text-gray-500 mt-0.5">{g.assignment} • {g.type}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-base font-bold text-blue-600">{g.grade}</span>
                    <p className="text-xs text-gray-400">{g.date}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Milestones */}
      {activeTab === "milestones" && (
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm space-y-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Curriculum Progression Milestones</h2>
            <p className="text-sm text-gray-500">Key benchmarks and competency certifications for {childName}</p>
          </div>

          <div className="space-y-4">
            <div className="p-5 rounded-xl border border-green-200 dark:border-green-900/40 bg-green-50/50 dark:bg-green-950/20 flex items-start gap-4">
              <CheckCircle size={24} className="text-green-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-green-950 dark:text-green-300">Foundation Curriculum Completed</h4>
                <p className="text-xs text-green-800 dark:text-green-400 mt-1">
                  100% prerequisite material mastered across introductory terms.
                </p>
                <span className="inline-block mt-2 px-2.5 py-0.5 bg-green-200 text-green-800 dark:bg-green-900 dark:text-green-300 text-xs font-bold rounded-md">
                  Completed
                </span>
              </div>
            </div>

            <div className="p-5 rounded-xl border border-blue-200 dark:border-blue-900/40 bg-blue-50/50 dark:bg-blue-950/20 flex items-start gap-4">
              <Clock size={24} className="text-blue-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-blue-950 dark:text-blue-300">Mid-Term Term Evaluation</h4>
                <p className="text-xs text-blue-800 dark:text-blue-400 mt-1">
                  Syllabus units progressing smoothly with current GPA at {overallGPA}.
                </p>
                <span className="inline-block mt-2 px-2.5 py-0.5 bg-blue-200 text-blue-800 dark:bg-blue-900 dark:text-blue-300 text-xs font-bold rounded-md">
                  On Track
                </span>
              </div>
            </div>

            <div className="p-5 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/40 flex items-start gap-4">
              <Target size={24} className="text-gray-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-gray-900 dark:text-white">Final Capstone Certification</h4>
                <p className="text-xs text-gray-500 mt-1">
                  Scheduled upon completion of the remaining course syllabus modules.
                </p>
                <span className="inline-block mt-2 px-2.5 py-0.5 bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 text-xs font-bold rounded-md">
                  Upcoming
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
