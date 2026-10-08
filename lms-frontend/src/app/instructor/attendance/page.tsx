"use client";

import React, { useState, useEffect } from "react";
import { 
  CalendarCheck, 
  Search, 
  Filter, 
  Check, 
  X, 
  Clock, 
  AlertCircle,
  Download,
  TrendingUp,
  Save,
  CheckCircle2,
  BookOpen
} from "lucide-react";
import api from "@/lib/api";
import BackButton from "@/components/ui/BackButton";

export default function InstructorAttendancePage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    fetchAttendanceData(selectedCourseId);
  }, [selectedCourseId]);

  const fetchCourses = async () => {
    try {
      const res = await api.get("/courses/instructor-courses");
      const list = res.data?.data || res.data || [];
      if (Array.isArray(list) && list.length > 0) {
        setCourses(list);
        setSelectedCourseId(list[0].id);
      }
    } catch (err) {
      console.error("Failed to load instructor courses", err);
    }
  };

  const fetchAttendanceData = async (courseId?: string) => {
    setLoading(true);
    setErrorMessage("");
    try {
      const res = await api.get("/attendance/students", {
        params: courseId ? { courseId } : {}
      });
      const rawList = res.data?.data || res.data || [];
      const items = Array.isArray(rawList) ? rawList : [];

      const list = items.map((u: any, idx: number) => ({
        id: u.id,
        name: u.name || `${u.firstName || 'Student'} ${u.lastName || ''}`.trim(),
        email: u.email || "",
        idNumber: `STU-${u.id ? u.id.substring(0, 6).toUpperCase() : (100 + idx)}`,
        status: u.status || "PRESENT",
        remarks: u.remarks || "",
        avatar: (u.name?.[0] || u.firstName?.[0] || 'S').toUpperCase(),
      }));

      setStudents(list);
    } catch (err: any) {
      console.error("Failed to load attendance roster", err);
      setStudents([]);
      setErrorMessage("Failed to load enrolled student roster from database.");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = (studentId: string, newStatus: string) => {
    setStudents(prev =>
      prev.map(s => (s.id === studentId ? { ...s, status: newStatus } : s))
    );
  };

  const handleSaveAttendance = async () => {
    if (students.length === 0) return;
    setSaving(true);
    setSaveSuccess(false);
    setErrorMessage("");
    try {
      const records = students.map(s => ({
        studentId: s.id,
        courseId: selectedCourseId,
        status: s.status,
        remarks: s.remarks,
        date: new Date().toISOString().split("T")[0]
      }));
      await api.post("/attendance/mark", { courseId: selectedCourseId, records });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err: any) {
      console.error("Failed to save attendance register", err);
      setErrorMessage(err.response?.data?.message || "Failed to save attendance register to database.");
      setTimeout(() => setErrorMessage(""), 4000);
    } finally {
      setSaving(false);
    }
  };

  const handleExportCSV = () => {
    if (students.length === 0) return;
    const today = new Date().toISOString().split("T")[0];
    const header = "Student Name,Email,Student ID,Status,Remarks,Date\n";
    const rows = students.map(s => 
      `"${s.name}","${s.email}","${s.idNumber}","${s.status}","${s.remarks || ''}","${today}"`
    ).join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `attendance_register_${today}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    s.idNumber.toLowerCase().includes(search.toLowerCase()) ||
    (s.email && s.email.toLowerCase().includes(search.toLowerCase()))
  );

  const presentCount = students.filter(s => s.status === "PRESENT").length;
  const absentCount = students.filter(s => s.status === "ABSENT").length;
  const lateCount = students.filter(s => s.status === "LATE" || s.status === "EXCUSED").length;
  const totalCount = students.length;
  const avgAttendancePct = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12 font-sans">
      <BackButton href="/instructor" />
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <CalendarCheck className="text-blue-600" size={32} /> Attendance Management
          </h1>
          <p className="text-gray-500 mt-1">Record, track, and synchronize verified enrolled student attendance with real-time backend persistence.</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleExportCSV}
            disabled={students.length === 0}
            className="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Download size={15} /> Export Register
          </button>
          <button 
            onClick={handleSaveAttendance} 
            disabled={saving || students.length === 0}
            className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-xs font-extrabold shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {saveSuccess ? <CheckCircle2 size={16} className="text-emerald-300" /> : <Save size={16} />}
            {saving ? "Saving Register..." : saveSuccess ? "Register Saved!" : "Save Attendance Register"}
          </button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 size={16} /> Attendance records saved to database successfully.
        </div>
      )}

      {errorMessage && (
        <div className="p-4 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300 border border-red-200 dark:border-red-800 rounded-xl text-xs font-bold flex items-center gap-2">
          <AlertCircle size={16} /> {errorMessage}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-gray-500 mb-1">Today's Avg Attendance</p>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{avgAttendancePct}%</h2>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center">
            <TrendingUp size={24} />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-emerald-600 mb-1">Present Today</p>
            <h2 className="text-2xl font-bold text-emerald-600">{presentCount}</h2>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 flex items-center justify-center">
            <Check size={24} />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-red-600 mb-1">Absent Today</p>
            <h2 className="text-2xl font-bold text-red-600">{absentCount}</h2>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-900/20 text-red-600 flex items-center justify-center">
            <X size={24} />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-bold text-orange-600 mb-1">Late / Excused</p>
            <h2 className="text-2xl font-bold text-orange-600">{lateCount}</h2>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-orange-50 dark:bg-orange-900/20 text-orange-600 flex items-center justify-center">
            <Clock size={24} />
          </div>
        </div>
      </div>

      {/* Directory Controls */}
      <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4">
        
        {/* Course Selector */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <BookOpen className="text-gray-400 shrink-0" size={18} />
          <select
            value={selectedCourseId}
            onChange={(e) => setSelectedCourseId(e.target.value)}
            className="px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {courses.map(c => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
            {courses.length === 0 && (
              <option value="">All Tenant Students</option>
            )}
          </select>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input 
            type="text"
            placeholder="Search roster by student name or email..."
            className="w-full pl-9 pr-4 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">✕</button>
          )}
        </div>
      </div>

      {/* Attendance Sheet Table */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-xs text-gray-400 font-bold animate-pulse">Loading active classroom roster from database...</div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-12 text-center text-gray-400 text-xs space-y-2">
            <CalendarCheck size={40} className="mx-auto text-gray-300 dark:text-gray-700" />
            <p className="font-bold text-sm text-gray-600 dark:text-gray-300">No students found</p>
            <p>Ensure students are enrolled in this course or registered in your organization.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 text-xs font-bold text-gray-500">
                  <th className="p-4">Student</th>
                  <th className="p-4 text-center">Attendance Status</th>
                  <th className="p-4">Remarks / Excuse Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-xs">
                {filteredStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300 flex items-center justify-center font-bold text-xs">
                          {s.avatar}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 dark:text-white">{s.name}</p>
                          <p className="text-[10px] text-gray-400 font-mono">{s.email || s.idNumber}</p>
                        </div>
                      </div>
                    </td>

                    {/* Status Pill Toggle Buttons */}
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-1.5 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl w-fit mx-auto">
                        {[
                          { val: "PRESENT", label: "Present", color: "bg-emerald-600 text-white shadow-sm" },
                          { val: "ABSENT", label: "Absent", color: "bg-red-600 text-white shadow-sm" },
                          { val: "LATE", label: "Late", color: "bg-amber-600 text-white shadow-sm" },
                          { val: "EXCUSED", label: "Excused", color: "bg-purple-600 text-white shadow-sm" },
                        ].map((opt) => (
                          <button
                            key={opt.val}
                            onClick={() => handleStatusChange(s.id, opt.val)}
                            className={`px-3 py-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer ${
                              s.status === opt.val
                                ? opt.color
                                : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </td>

                    <td className="p-4">
                      <input
                        type="text"
                        placeholder="Optional remarks..."
                        value={s.remarks}
                        onChange={(e) => {
                          const val = e.target.value;
                          setStudents(prev => prev.map(item => item.id === s.id ? { ...item, remarks: val } : item));
                        }}
                        className="w-full px-3 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-white"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
