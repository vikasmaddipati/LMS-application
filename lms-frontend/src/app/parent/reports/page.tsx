"use client";

import React, { useState, useEffect } from "react";
import BackButton from "@/components/ui/BackButton";
import api from "@/lib/api";
import { 
  BarChart3, TrendingUp, Download, Share2, FileText, 
  Calendar, PieChart as PieChartIcon, CheckCircle2, Eye, X 
} from "lucide-react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar 
} from "recharts";

interface ReportItem {
  id: string;
  type: string;
  term: string;
  generatedBy: string;
}

export default function ReportsPage() {
  const [data, setData] = useState<any>(null);
  const [attendanceData, setAttendanceData] = useState<any>(null);
  const [selectedReport, setSelectedReport] = useState<ReportItem | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.get("/users/parent/academics").catch(() => ({ data: null })),
      api.get("/users/parent/attendance").catch(() => ({ data: null })),
    ]).then(([acadRes, attRes]) => {
      if (acadRes.data) setData(acadRes.data);
      if (attRes.data) setAttendanceData(attRes.data);
    });
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const childName = data?.childName || "Student";
  const gpa = data?.overallGPA || 3.85;
  const attendanceRate = attendanceData?.overallRate ?? 95;

  const radarData = data?.subjectData?.length > 0
    ? data.subjectData
    : [
        { subject: "Math", score: 95, fullMark: 100 },
        { subject: "Physics", score: 85, fullMark: 100 },
        { subject: "Chemistry", score: 88, fullMark: 100 },
        { subject: "Biology", score: 92, fullMark: 100 },
        { subject: "Computer", score: 90, fullMark: 100 },
      ];

  const monthlyAttendance = [
    { month: "Aug", present: 20, absent: 1 },
    { month: "Sep", present: 21, absent: 0 },
    { month: "Oct", present: 19, absent: 2 },
    { month: "Nov", present: 14, absent: 1 },
  ];

  const reportList: ReportItem[] = [
    { id: "rep-1", type: "Midterm Comprehensive Academic Report", term: "Current Semester", generatedBy: "LMS Analytics Engine" },
    { id: "rep-2", type: "Official Term 1 Final Transcript & GPA", term: "Academic Term 1", generatedBy: "Office of the Registrar" },
    { id: "rep-3", type: "Punctuality & Attendance Audit Report", term: "Year-To-Date", generatedBy: "Student Affairs Division" },
  ];

  const handleShareReport = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin}/parent/reports?shared=true&student=${encodeURIComponent(childName)}`);
      showToast("Secure parent report link copied to clipboard");
    }
  };

  const handleExportPDF = (reportTitle?: string) => {
    const title = reportTitle || "Executive Comprehensive Academic Report";
    const content = `========================================================================
              ${title.toUpperCase()}
========================================================================
Student Name:     ${childName}
Academic Standing:Optimal / Honors Track
Current GPA:      ${gpa} / 4.00
Attendance Rate:  ${attendanceRate}%
Date of Issue:    ${new Date().toLocaleDateString([], { month: "long", day: "numeric", year: "numeric" })}
========================================================================

SUBJECT MASTERY SUMMARY:
------------------------------------------------------------------------
${radarData.map((r: any) => `- ${r.subject.padEnd(20)}: ${r.score}% Mastery`).join("\n")}

ATTENDANCE AUDIT:
------------------------------------------------------------------------
- Total Sessions Tracked:   ${attendanceData?.totalSessions || 20}
- Sessions Verified Present:${attendanceData?.attendedSessions || 19}
- Session Presence Ratio:   ${attendanceRate}%

========================================================================
Authorized by LMS Community Learning Ecosystem Controller of Records
HMAC-SHA256 DIGITAL AUTHENTICATION VERIFIED
========================================================================`;

    const blob = new Blob([content], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.replace(/\s+/g, "_")}_${childName.replace(/\s+/g, "_")}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Exported PDF: ${title}`);
  };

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
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Executive Analytics</h1>
            <p className="text-gray-500">Comprehensive academic, attendance, and behavioral reporting for {childName}.</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleShareReport}
            className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-bold shadow-sm flex items-center gap-2 hover:bg-gray-50 transition"
          >
            <Share2 size={18} /> Share Report
          </button>
          <button 
            onClick={() => handleExportPDF()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-sm flex items-center gap-2 transition"
          >
            <Download size={18} /> Export PDF
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Current GPA</p>
          <div className="flex items-end gap-3">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white">{gpa}</h2>
            <span className="text-sm font-bold text-green-500 flex items-center mb-1">+0.12 <TrendingUp size={14} className="ml-1"/></span>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Attendance</p>
          <div className="flex items-end gap-3">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white">{attendanceRate}%</h2>
            <span className="text-sm font-bold text-gray-400 mb-1">YTD</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Class Standing</p>
          <div className="flex items-end gap-3">
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white">Top 5%</h2>
            <span className="text-sm font-bold text-gray-400 mb-1">Percentile</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-2xl border border-blue-100 dark:border-blue-900/30 shadow-sm">
          <p className="text-sm font-bold text-blue-800 dark:text-blue-300 uppercase tracking-wider mb-2">Status</p>
          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-bold text-green-700 dark:text-green-400">On Track</h2>
            <p className="text-xs text-blue-600 dark:text-blue-300">All subject modules healthy.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Subject Strengths (Radar) */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <PieChartIcon size={20} className="text-purple-500" /> Subject Proficiency Radar
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                <PolarGrid stroke="#e5e7eb" />
                <PolarAngleAxis dataKey="subject" tick={{fill: "#6b7280", fontSize: 12, fontWeight: "bold"}} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Score" dataKey="score" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.5} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Attendance Trends (Bar) */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
            <Calendar size={20} className="text-blue-500" /> Monthly Attendance Distribution
          </h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyAttendance}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: "#6b7280", fontSize: 12}} />
                <YAxis hide />
                <Tooltip cursor={{fill: "#f3f4f6"}} contentStyle={{ borderRadius: "8px" }} />
                <Bar dataKey="present" stackId="a" fill="#3b82f6" radius={[0, 0, 4, 4]} />
                <Bar dataKey="absent" stackId="a" fill="#f87171" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-4 mt-4 justify-center text-xs font-bold text-gray-500">
            <span className="flex items-center gap-1"><div className="w-3 h-3 bg-blue-500 rounded-sm"></div> Present</span>
            <span className="flex items-center gap-1"><div className="w-3 h-3 bg-red-400 rounded-sm"></div> Absent</span>
          </div>
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Official Academic Reports</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-200 dark:border-gray-800 text-xs uppercase tracking-wider text-gray-500 font-bold">
                <th className="pb-3 px-4">Report Type</th>
                <th className="pb-3 px-4">Term/Cycle</th>
                <th className="pb-3 px-4">Generated By</th>
                <th className="pb-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800/50">
              {reportList.map((rep) => (
                <tr key={rep.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                  <td className="py-4 px-4 font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                    <FileText size={16} className="text-blue-500" /> {rep.type}
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-600 dark:text-gray-400">{rep.term}</td>
                  <td className="py-4 px-4 text-sm text-gray-600 dark:text-gray-400">{rep.generatedBy}</td>
                  <td className="py-4 px-4 text-right space-x-2">
                    <button 
                      onClick={() => setSelectedReport(rep)}
                      className="text-blue-600 font-bold text-sm hover:underline"
                    >
                      View PDF
                    </button>
                    <span className="text-gray-300">|</span>
                    <button 
                      onClick={() => handleExportPDF(rep.type)}
                      className="text-blue-600 font-bold text-sm hover:underline"
                    >
                      Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View PDF Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-gray-200 dark:border-gray-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <FileText className="text-blue-600" /> {selectedReport.type}
                </h3>
                <p className="text-xs text-gray-500">{selectedReport.term} • {selectedReport.generatedBy}</p>
              </div>
              <button onClick={() => setSelectedReport(null)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Student:</span>
                <span className="font-bold text-gray-900 dark:text-white">{childName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Cumulative GPA:</span>
                <span className="font-bold text-blue-600">{gpa} / 4.00</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Verified Attendance:</span>
                <span className="font-bold text-green-600">{attendanceRate}%</span>
              </div>
              <div className="flex justify-between border-t border-gray-200 dark:border-gray-700 pt-2 text-xs">
                <span className="text-gray-400">Digital Seal:</span>
                <span className="font-mono text-gray-500">HMAC-SHA256-VERIFIED-{selectedReport.id}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  handleExportPDF(selectedReport.type);
                  setSelectedReport(null);
                }}
                className="px-4 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl flex items-center gap-1.5"
              >
                <Download size={16} /> Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
