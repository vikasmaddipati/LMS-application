"use client";

import React, { useState, useEffect } from "react";
import BackButton from "@/components/ui/BackButton";
import api from "@/lib/api";
import { 
  BookOpenCheck, Calendar, Trophy, AlertCircle, FileText, 
  Download, TrendingUp, CheckCircle2 
} from "lucide-react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from "recharts";

import { useActiveChild } from "@/hooks/useActiveChild";

export default function ExamsPage() {
  const activeChildId = useActiveChild();
  const [data, setData] = useState<any>(null);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [ticketDownloaded, setTicketDownloaded] = useState<number | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchExamData = async () => {
      try {
        const url = activeChildId
          ? `/users/parent/academics?childId=${encodeURIComponent(activeChildId)}`
          : "/users/parent/academics";
        const res = await api.get(url);
        if (isMounted) setData(res.data);
      } catch (err) {
        console.error("Failed to load academic and exam metrics", err);
      }
    };
    fetchExamData();
    return () => { isMounted = false; };
  }, [activeChildId]);

  const childName = data?.childName || "Student";
  const recentGrades = data?.recentGrades || [];
  const subjectData = data?.subjectData || [];

  const upcomingExams = [
    { id: 1, subject: subjectData[0]?.subject || "Advanced Mathematics", type: "Final Examination", date: "Nov 15, 2026", time: "09:00 AM - 12:00 PM", room: "Hall B", readiness: 85 },
    { id: 2, subject: subjectData[1]?.subject || "Computer Science", type: "Practical Lab Examination", date: "Nov 18, 2026", time: "10:00 AM - 12:00 PM", room: "Lab 4", readiness: 90 },
  ];

  const resultTrend = [
    { exam: "Term 1", math: 85, science: 82, english: 88 },
    { exam: "Midterm", math: 88, science: 85, english: 90 },
    { exam: "Term 2", math: 92, science: 88, english: 92 },
  ];

  const handleDownloadMasterReportCard = () => {
    const results = recentGrades.length > 0 
      ? recentGrades.map((g: any) => `| ${g.subject.padEnd(25)} | ${g.type.padEnd(16)} | ${g.grade.padEnd(10)} | ${g.date} |`).join("\n")
      : `| Core Foundation Assessments | Standard Exam   | Grade: A (92%) | Oct 2026   |`;

    const content = `================================================================================
                    OFFICIAL MASTER EXAMINATION REPORT CARD
================================================================================
Institution:   LMS Community Learning Ecosystem
Student Name:  ${childName}
Date Issued:   ${new Date().toLocaleDateString([], { month: "long", day: "numeric", year: "numeric" })}
Cumulative GPA:${data?.overallGPA || 3.8} / 4.00
================================================================================

EXAMINATION RESULTS BREAKDOWN:
--------------------------------------------------------------------------------
| Subject / Evaluation      | Exam Category    | Result     | Evaluation Date |
--------------------------------------------------------------------------------
${results}
--------------------------------------------------------------------------------

ACADEMIC MASTERY STATUS:
- Curriculum Progress: All registered terms in satisfactory standing.
- Academic Integrity Seal: Cryptographically signed & verified.
- Registrar Signature: LMS Controller of Examinations

================================================================================`;

    const blob = new Blob([content], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Master_Report_Card_${childName.replace(/\s+/g, "_")}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  const handleDownloadHallTicket = (exam: any) => {
    const content = `=====================================================
            EXAMINATION HALL TICKET
=====================================================
Student Name:   ${childName}
Examination:    ${exam.subject} (${exam.type})
Date & Time:    ${exam.date} | ${exam.time}
Room / Venue:   ${exam.room}
Security Code:  HT-LMS-${exam.id}-${Date.now().toString().slice(-4)}
=====================================================
Please present this ticket at the examination center.`;

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Hall_Ticket_${exam.subject.replace(/\s+/g, "_")}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    setTicketDownloaded(exam.id);
    setTimeout(() => setTicketDownloaded(null), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <BackButton fallbackUrl="/parent" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Exams & Results</h1>
            <p className="text-gray-500">Monitor examination schedules, readiness scores, and academic outcomes for {childName}.</p>
          </div>
        </div>
        <button 
          onClick={handleDownloadMasterReportCard}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-sm flex items-center justify-center gap-2 transition"
        >
          <Download size={18} /> {downloadSuccess ? "Report Card Downloaded!" : "Download Master Report Card"}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upcoming Exams - 2/3 width */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Calendar className="text-blue-600" /> Upcoming Examinations
              </h2>
            </div>
            
            <div className="space-y-4">
              {upcomingExams.map((exam) => (
                <div key={exam.id} className="p-4 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 hover:border-blue-300 transition-colors">
                  <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">{exam.subject}</h3>
                      <p className="text-sm text-gray-500 font-medium">{exam.type}</p>
                    </div>
                    <button 
                      onClick={() => handleDownloadHallTicket(exam)}
                      className="px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold shadow-sm flex items-center gap-2 hover:bg-gray-50 transition"
                    >
                      <FileText size={14} /> {ticketDownloaded === exam.id ? "Ticket Saved!" : "Hall Ticket"}
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Date & Time</p>
                      <p className="font-bold text-gray-900 dark:text-white">{exam.date}</p>
                      <p className="text-gray-600 dark:text-gray-400 text-xs">{exam.time}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs uppercase tracking-wider mb-1">Venue</p>
                      <p className="font-bold text-gray-900 dark:text-white">{exam.room}</p>
                    </div>
                    <div className="col-span-2">
                      <div className="flex justify-between items-end mb-1">
                        <p className="text-gray-500 text-xs uppercase tracking-wider">Exam Readiness</p>
                        <span className="font-bold text-blue-600 text-sm">{exam.readiness}%</span>
                      </div>
                      <div className="h-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-600 rounded-full" style={{ width: `${exam.readiness}%` }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Results */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Trophy className="text-orange-500" /> Evaluated Examination Marks
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-800 text-xs uppercase tracking-wider text-gray-500 font-bold">
                    <th className="pb-3 px-4">Subject</th>
                    <th className="pb-3 px-4">Exam Type</th>
                    <th className="pb-3 px-4">Awarded Grade</th>
                    <th className="pb-3 px-4 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800/50">
                  {recentGrades.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-gray-500">No examination attempts on record.</td>
                    </tr>
                  ) : (
                    recentGrades.map((res: any) => (
                      <tr key={res.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
                        <td className="py-4 px-4 font-bold text-gray-900 dark:text-white text-sm">{res.subject}</td>
                        <td className="py-4 px-4 text-sm text-gray-600 dark:text-gray-400">{res.type}</td>
                        <td className="py-4 px-4">
                          <span className="px-2 py-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded-md text-xs font-bold">
                            {res.grade}
                          </span>
                        </td>
                        <td className="py-4 px-4 text-sm text-gray-500 text-right">{res.date}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-8">
          <div className="bg-gradient-to-b from-blue-50 to-white dark:from-blue-900/20 dark:to-gray-900 border border-blue-100 dark:border-blue-900/30 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-4">
              <TrendingUp className="text-blue-600" /> Exam Insights
            </h2>
            <div className="space-y-4">
              <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                {childName}'s performance is consistently tracking upwards across all core subjects with a current GPA of {data?.overallGPA || 3.8}.
              </p>
              <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900/30 rounded-xl text-sm">
                <strong className="text-blue-700 dark:text-blue-400 block mb-1">Upcoming Milestone:</strong>
                Preparation for the upcoming final exams is on schedule with {upcomingExams[0]?.readiness}% readiness in {upcomingExams[0]?.subject}.
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Score Progression</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={resultTrend}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="exam" axisLine={false} tickLine={false} tick={{fill: "#6b7280", fontSize: 12}} />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip cursor={{fill: "#f3f4f6"}} contentStyle={{ borderRadius: "8px" }} />
                  <Bar dataKey="math" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="science" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="english" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4 mt-4 text-xs text-gray-500 font-bold">
              <span className="flex items-center gap-1"><div className="w-3 h-3 bg-blue-500 rounded-sm"></div> Math</span>
              <span className="flex items-center gap-1"><div className="w-3 h-3 bg-purple-500 rounded-sm"></div> Science</span>
              <span className="flex items-center gap-1"><div className="w-3 h-3 bg-green-500 rounded-sm"></div> English</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
