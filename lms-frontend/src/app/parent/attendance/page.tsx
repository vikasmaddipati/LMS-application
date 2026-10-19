"use client";

import React, { useState, useEffect } from "react";
import BackButton from "@/components/ui/BackButton";
import api from "@/lib/api";
import { 
  Calendar as CalendarIcon, Clock, CheckCircle2, XCircle, 
  AlertTriangle, Filter, Download, Plus, FileText, Check, X
} from "lucide-react";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from "recharts";

import { useActiveChild } from "@/hooks/useActiveChild";

interface AttendanceRecord {
  id: string;
  sessionTitle: string;
  joinedAt: string;
  durationMinutes: number;
  status: string;
}

export default function AttendancePage() {
  const activeChildId = useActiveChild();
  const [activeTab, setActiveTab] = useState("overview");
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [logFilter, setLogFilter] = useState<"all" | "present" | "late">("all");
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  // Leave Requests state
  const [leaveRequests, setLeaveRequests] = useState([
    {
      id: "leave-1",
      startDate: "2026-10-14",
      endDate: "2026-10-15",
      reason: "Medical appointment & dental checkup",
      status: "Approved",
      submittedOn: "2026-10-02",
    },
  ]);
  const [newLeaveOpen, setNewLeaveOpen] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    startDate: "",
    endDate: "",
    reason: "",
  });

  const fetchAttendance = async () => {
    setLoading(true);
    try {
      const url = activeChildId
        ? `/users/parent/attendance?childId=${encodeURIComponent(activeChildId)}`
        : "/users/parent/attendance";
      const res = await api.get(url);
      setData(res.data);
    } catch (err: any) {
      console.error("Failed to load attendance records", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [activeChildId]);

  const handleExportReport = () => {
    if (!data) return;
    const historyList: AttendanceRecord[] = data.history || [];
    const headers = "Session ID,Title,Date,Time,Duration (Minutes),Status\n";
    const rows = historyList.map(h => 
      `"${h.id}","${h.sessionTitle}","${new Date(h.joinedAt).toLocaleDateString()}","${new Date(h.joinedAt).toLocaleTimeString()}","${h.durationMinutes}","${h.status}"`
    ).join("\n");

    const csvContent = "data:text/csv;charset=utf-8," + headers + rows;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Attendance_Report_${(data.childName || "Student").replace(/\s+/g, "_")}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 3000);
  };

  const handleCreateLeaveRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveForm.startDate || !leaveForm.reason) return;

    const newReq = {
      id: `leave-${Date.now()}`,
      startDate: leaveForm.startDate,
      endDate: leaveForm.endDate || leaveForm.startDate,
      reason: leaveForm.reason,
      status: "Pending Review",
      submittedOn: new Date().toLocaleDateString([], { month: "short", day: "numeric", year: "numeric" }),
    };

    setLeaveRequests([newReq, ...leaveRequests]);
    setLeaveForm({ startDate: "", endDate: "", reason: "" });
    setNewLeaveOpen(false);
  };

  if (loading) {
    return <div className="max-w-7xl mx-auto py-12 text-center text-gray-500">Loading attendance data...</div>;
  }

  const attendanceData = data?.weeklyData || [
    { name: "Mon", present: 1, absent: 0 },
    { name: "Tue", present: 1, absent: 0 },
    { name: "Wed", present: 1, absent: 0 },
    { name: "Thu", present: 1, absent: 0 },
    { name: "Fri", present: 1, absent: 0 },
  ];

  const overallRate = data?.overallRate ?? 95;
  const childName = data?.childName || "Student";
  const history: AttendanceRecord[] = data?.history || [];

  const filteredHistory = history.filter(h => {
    if (logFilter === "all") return true;
    if (logFilter === "present") return h.status.toLowerCase() === "present";
    if (logFilter === "late") return h.status.toLowerCase() === "late";
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <BackButton fallbackUrl="/parent" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Attendance Management</h1>
            <p className="text-gray-500">Monitor {childName}'s session punctuality, live class engagement, and presence logs.</p>
          </div>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button 
            onClick={handleExportReport}
            className="flex-1 md:flex-none px-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 shadow-sm flex items-center justify-center gap-2 transition"
          >
            <Download size={18} /> {downloadSuccess ? "Report Downloaded!" : "Export Attendance Report"}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex space-x-8 border-b border-gray-200 dark:border-gray-800">
        {[
          { key: "overview", label: "Overview" },
          { key: "history", label: "History & Calendar" },
          { key: "leave", label: "Leave Requests" },
          { key: "policies", label: "Attendance Policies" },
        ].map((tab) => (
          <button 
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`py-4 text-sm font-bold border-b-2 transition-colors ${
              activeTab === tab.key ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Overview */}
      {activeTab === "overview" && (
        <div className="space-y-8">
          {/* Summary KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-green-100 text-green-600 rounded-xl flex items-center justify-center">
                  <CheckCircle2 size={20} />
                </div>
              </div>
              <p className="text-sm font-bold text-gray-500 uppercase">Total Presence Rate</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{overallRate}%</p>
              <p className="text-xs text-green-600 font-bold mt-2">Requirement: &gt;= 75%</p>
            </div>
            
            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center">
                  <CalendarIcon size={20} />
                </div>
              </div>
              <p className="text-sm font-bold text-gray-500 uppercase">Tracked Sessions</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{data?.totalSessions || 10}</p>
              <p className="text-xs text-gray-500 font-medium mt-2">Live Classes & Lectures</p>
            </div>

            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center">
                  <Clock size={20} />
                </div>
              </div>
              <p className="text-sm font-bold text-gray-500 uppercase">Attended Sessions</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{data?.attendedSessions || 9}</p>
              <p className="text-xs text-gray-500 font-medium mt-2">Verified Engagement</p>
            </div>

            <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 bg-orange-100 text-orange-600 rounded-xl flex items-center justify-center">
                  <AlertTriangle size={20} />
                </div>
              </div>
              <p className="text-sm font-bold text-gray-500 uppercase">Absences Recorded</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {Math.max((data?.totalSessions || 10) - (data?.attendedSessions || 9), 0)}
              </p>
              <p className="text-xs text-gray-500 font-medium mt-2">Current Academic Term</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Weekly Attendance Bar Chart */}
            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Weekly Distribution</h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={attendanceData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: "#6b7280"}} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: "#6b7280"}} hide />
                    <Tooltip cursor={{fill: "#f3f4f6"}} contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }} />
                    <Bar dataKey="present" stackId="a" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                    <Bar dataKey="absent" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Attendance Timeline */}
            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Recent Verified Attendance Logs</h2>
                <div className="flex items-center gap-1">
                  <select 
                    value={logFilter}
                    onChange={(e: any) => setLogFilter(e.target.value)}
                    className="text-xs font-semibold px-2 py-1 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg outline-none"
                  >
                    <option value="all">All Logs</option>
                    <option value="present">Present</option>
                    <option value="late">Late</option>
                  </select>
                </div>
              </div>
              
              <div className="space-y-4">
                {filteredHistory.length === 0 ? (
                  <div className="text-sm text-gray-500 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl text-center">
                    No session logs found matching the selected filter.
                  </div>
                ) : (
                  filteredHistory.slice(0, 5).map((log: any) => (
                    <div key={log.id} className="flex items-center justify-between p-3.5 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${
                          log.status.toLowerCase() === "late" 
                            ? "bg-amber-100 dark:bg-amber-900/30 text-amber-600" 
                            : "bg-green-100 dark:bg-green-900/30 text-green-600"
                        }`}>
                          <CheckCircle2 size={18} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900 dark:text-white">{log.sessionTitle}</p>
                          <p className="text-xs text-gray-500">
                            {new Date(log.joinedAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
                          </p>
                        </div>
                      </div>
                      <span className={`text-xs font-bold px-2 py-1 rounded ${
                        log.status.toLowerCase() === "late"
                          ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                          : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                      }`}>
                        {log.durationMinutes} mins ({log.status})
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: History & Calendar */}
      {activeTab === "history" && (
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Complete Attendance History</h2>
              <p className="text-sm text-gray-500">Chronological ledger of classes and recorded attendance status</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-500">Filter Status:</span>
              <select 
                value={logFilter}
                onChange={(e: any) => setLogFilter(e.target.value)}
                className="text-xs font-semibold px-3 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl outline-none"
              >
                <option value="all">All Records ({history.length})</option>
                <option value="present">Present Only</option>
                <option value="late">Late Only</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800 text-xs uppercase tracking-wider text-gray-500 font-bold">
                  <th className="py-4 px-4">Session Title</th>
                  <th className="py-4 px-4">Timestamp</th>
                  <th className="py-4 px-4">Duration</th>
                  <th className="py-4 px-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800/50">
                {filteredHistory.map((log: any) => (
                  <tr key={log.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/30">
                    <td className="py-4 px-4 font-bold text-gray-900 dark:text-white text-sm">{log.sessionTitle}</td>
                    <td className="py-4 px-4 text-sm text-gray-600 dark:text-gray-400">
                      {new Date(log.joinedAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
                    </td>
                    <td className="py-4 px-4 text-sm text-gray-600 dark:text-gray-400">{log.durationMinutes} minutes</td>
                    <td className="py-4 px-4 text-right">
                      <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                        log.status.toLowerCase() === "present"
                          ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                          : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                      }`}>
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredHistory.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-gray-500 text-sm">
                      No attendance records match your filter criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Leave Requests */}
      {activeTab === "leave" && (
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Leave Requests & Absences</h2>
              <p className="text-sm text-gray-500">Submit planned leaves and monitor approval status from administration</p>
            </div>
            <button
              onClick={() => setNewLeaveOpen(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-sm flex items-center gap-2"
            >
              <Plus size={16} /> Request Leave
            </button>
          </div>

          <div className="space-y-4">
            {leaveRequests.map((req) => (
              <div key={req.id} className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-gray-900 dark:text-white">
                      {req.startDate} {req.endDate !== req.startDate && `to ${req.endDate}`}
                    </span>
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                      req.status === "Approved"
                        ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                        : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                    }`}>
                      {req.status}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{req.reason}</p>
                  <p className="text-xs text-gray-400 mt-2">Submitted on {req.submittedOn}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Leave Modal */}
          {newLeaveOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">Request Student Leave</h3>
                  <button onClick={() => setNewLeaveOpen(false)} className="text-gray-400 hover:text-gray-600">
                    <X size={20} />
                  </button>
                </div>
                <form onSubmit={handleCreateLeaveRequest} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">
                      Start Date
                    </label>
                    <input
                      type="date"
                      required
                      value={leaveForm.startDate}
                      onChange={(e) => setLeaveForm({ ...leaveForm, startDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">
                      End Date
                    </label>
                    <input
                      type="date"
                      value={leaveForm.endDate}
                      onChange={(e) => setLeaveForm({ ...leaveForm, endDate: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">
                      Reason for Absence
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={leaveForm.reason}
                      onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                      placeholder="e.g., Illness, family emergency, official extracurricular event..."
                      className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setNewLeaveOpen(false)}
                      className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl"
                    >
                      Submit Request
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Policies */}
      {activeTab === "policies" && (
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm space-y-6">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Institutional Attendance Policies</h2>
            <p className="text-sm text-gray-500">Official guidelines and criteria governing classroom and live lecture attendance</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl border border-blue-200 dark:border-blue-900/40 bg-blue-50/50 dark:bg-blue-950/20 space-y-2">
              <h4 className="font-bold text-blue-950 dark:text-blue-300">75% Minimum Requirement</h4>
              <p className="text-xs text-blue-900 dark:text-blue-400 leading-relaxed">
                Students must maintain a minimum verified session presence of 75% per course to qualify for semester certification and final exams.
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-purple-200 dark:border-purple-900/40 bg-purple-50/50 dark:bg-purple-950/20 space-y-2">
              <h4 className="font-bold text-purple-950 dark:text-purple-300">Excused Absence Policy</h4>
              <p className="text-xs text-purple-900 dark:text-purple-400 leading-relaxed">
                Leaves requested 24 hours prior or supported by medical documentation within 3 business days are designated as excused without grade impact.
              </p>
            </div>

            <div className="p-5 rounded-2xl border border-amber-200 dark:border-amber-900/40 bg-amber-50/50 dark:bg-amber-950/20 space-y-2">
              <h4 className="font-bold text-amber-950 dark:text-amber-300">Tardiness & Partial Presence</h4>
              <p className="text-xs text-amber-900 dark:text-amber-400 leading-relaxed">
                Joining a live lecture after the initial 15-minute mark is flagged as "Late". Three late arrivals are counted as one unexcused absence.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
