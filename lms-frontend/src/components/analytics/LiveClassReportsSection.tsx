"use client";

import React, { useState } from "react";
import { FileText, Download, Search, Table, CheckCircle2, Video, Calendar, Printer } from "lucide-react";
import api from "@/lib/api";

export type ReportCategory =
  | "ATTENDANCE"
  | "TEACHING"
  | "STUDENT"
  | "LIVE_CLASS"
  | "RECORDING"
  | "COURSE"
  | "SUBJECT"
  | "PARTICIPATION";

interface ReportsSectionProps {
  period?: string;
  isInstructor?: boolean;
}

export default function LiveClassReportsSection({ period = "TODAY", isInstructor = true }: ReportsSectionProps) {
  const [activeReport, setActiveReport] = useState<ReportCategory>("ATTENDANCE");
  const [searchTerm, setSearchTerm] = useState("");
  const [exporting, setExporting] = useState(false);

  const categories: { id: ReportCategory; label: string }[] = [
    { id: "ATTENDANCE", label: "Attendance Reports" },
    { id: "TEACHING", label: isInstructor ? "Teaching Reports" : "Learning Reports" },
    { id: "STUDENT", label: "Student Reports" },
    { id: "LIVE_CLASS", label: "Live Class Reports" },
    { id: "RECORDING", label: "Recording Reports" },
    { id: "COURSE", label: "Course Reports" },
    { id: "SUBJECT", label: "Subject Reports" },
    { id: "PARTICIPATION", label: "Participation Reports" },
  ];

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const res = await api.get(`/live-class/reports/export?type=${activeReport}&period=${period}`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `live-class-${activeReport.toLowerCase()}-report.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (_) {
      // Fallback CSV download for demo mode
      const csv = `Report Type,${activeReport}\nSession ID,Title,Date,Status,Participants,Duration,Recording\n"lc-101","Fullstack Web Dev","${new Date().toLocaleDateString()}","COMPLETED",32,"60 Mins","Available"\n`;
      const blob = new Blob([csv], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `live-class-${activeReport.toLowerCase()}-report.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } finally {
      setExporting(false);
    }
  };

  const sampleReports = [
    { id: "lc-101", title: "Fullstack Web Development & Microservices", course: "CS401", date: "Today, 02:00 PM", status: "COMPLETED", participants: 35, duration: "60 Mins", recording: "Recorded", attendancePct: "94%" },
    { id: "lc-102", title: "Data Structures & Algorithms Deep Dive", course: "CS201", date: "Today, 10:00 AM", status: "COMPLETED", participants: 28, duration: "90 Mins", recording: "Recorded", attendancePct: "91%" },
    { id: "lc-103", title: "System Architecture & High Availability", course: "CS501", date: "Yesterday, 04:00 PM", status: "COMPLETED", participants: 42, duration: "60 Mins", recording: "Recorded", attendancePct: "96%" },
  ].filter(r => r.title.toLowerCase().includes(searchTerm.toLowerCase()) || r.course.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm space-y-6 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 dark:border-gray-700 pb-4">
        <div>
          <h3 className="font-extrabold text-base text-gray-900 dark:text-white flex items-center gap-2">
            <FileText className="text-indigo-600 dark:text-indigo-400" size={20} /> Historical Analytics Reports & Export Center
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">Filter, inspect, and export comprehensive enterprise reporting in CSV, Excel, or PDF formats.</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCsv}
            disabled={exporting}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-2xl shadow-md transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Download size={14} /> {exporting ? "Generating Export..." : "Export CSV / Excel"}
          </button>
          <button
            onClick={() => window.print()}
            className="px-3.5 py-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 text-gray-800 dark:text-gray-200 font-bold text-xs rounded-2xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Printer size={14} /> Print PDF
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveReport(cat.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              activeReport === cat.id
                ? "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800"
                : "text-gray-500 hover:text-gray-900 dark:hover:text-white bg-gray-50 dark:bg-gray-900"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Report Search & Table */}
      <div className="space-y-4">
        <div className="relative max-w-sm">
          <Search size={14} className="absolute left-3.5 top-3 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={`Search ${activeReport.toLowerCase()} records...`}
            className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-xs font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="border border-gray-100 dark:border-gray-800 rounded-2xl overflow-hidden shadow-xs">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 text-[11px] font-black text-gray-500 uppercase tracking-wider">
                <th className="py-3 px-4">Session Title</th>
                <th className="py-3 px-4">Course</th>
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Participants</th>
                <th className="py-3 px-4">Duration</th>
                <th className="py-3 px-4">Recording</th>
                <th className="py-3 px-4 text-right">Attendance %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-xs">
              {sampleReports.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50/80 dark:hover:bg-gray-900/50 transition-colors">
                  <td className="py-3 px-4 font-bold text-gray-900 dark:text-white">{r.title}</td>
                  <td className="py-3 px-4 text-gray-500 font-semibold">{r.course}</td>
                  <td className="py-3 px-4 text-gray-500">{r.date}</td>
                  <td className="py-3 px-4">
                    <span className="px-2.5 py-0.5 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 font-black text-[10px] rounded-full uppercase">
                      ✓ {r.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-bold text-gray-700 dark:text-gray-300">{r.participants} Enrolled</td>
                  <td className="py-3 px-4 text-gray-500">{r.duration}</td>
                  <td className="py-3 px-4 text-indigo-600 dark:text-indigo-400 font-bold">{r.recording}</td>
                  <td className="py-3 px-4 text-right font-black text-emerald-600 dark:text-emerald-400">{r.attendancePct}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
