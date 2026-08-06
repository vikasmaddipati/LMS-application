"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import api from "@/lib/api";
import {
  History, Calendar, Filter, Search, Download, FileText, Play, CheckCircle2,
  AlertCircle, ArrowLeft, ChevronLeft, ChevronRight, Video, Users, Clock, Eye, X
} from "lucide-react";
import DateFilterBar, { DatePeriod } from "@/components/analytics/DateFilterBar";

export default function InstructorLiveClassHistoryPage() {
  const [loading, setLoading] = useState(true);
  const [sessions, setSessions] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Filters
  const [period, setPeriod] = useState<DatePeriod>("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSession, setSelectedSession] = useState<any>(null);

  const fetchHistory = useCallback(async (
    targetPage: number = page,
    targetPeriod: DatePeriod = period,
    targetStatus: string = statusFilter,
    targetSearch: string = searchQuery
  ) => {
    setLoading(true);
    try {
      const query = `?page=${targetPage}&limit=15&period=${targetPeriod}&status=${targetStatus}${targetSearch ? `&search=${encodeURIComponent(targetSearch)}` : ""}`;
      const res = await api.get(`/live-class/history${query}`);
      if (res.data) {
        setSessions(res.data.data || []);
        setTotal(res.data.total || 0);
        setPage(res.data.page || 1);
        setTotalPages(res.data.totalPages || 1);
      }
    } catch (_) {
      setSessions([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, period, statusFilter, searchQuery]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handlePeriodChange = (newPeriod: DatePeriod) => {
    setPeriod(newPeriod);
    setPage(1);
    fetchHistory(1, newPeriod, statusFilter, searchQuery);
  };

  const handleStatusChange = (newStatus: string) => {
    setStatusFilter(newStatus);
    setPage(1);
    fetchHistory(1, period, newStatus, searchQuery);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchHistory(1, period, statusFilter, searchQuery);
  };

  const handleExportCsv = async () => {
    try {
      const res = await api.get(`/live-class/reports/export?period=${period}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `live-class-history-${period.toLowerCase()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (_) {
      alert("Could not export history CSV.");
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16 font-sans">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/instructor/live-classes"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline mb-2"
          >
            <ArrowLeft size={14} /> Back to Today's Dashboard
          </Link>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <History className="text-indigo-600 dark:text-indigo-400" size={32} /> Live Class History Module
          </h1>
          <p className="text-gray-500 text-sm mt-1">Complete historical repository of previous-day live sessions, attendance logs, and recordings.</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleExportCsv}
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-2xl shadow-md transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Download size={16} /> Export History CSV
          </button>
        </div>
      </div>

      {/* Date Period Filter Bar */}
      <DateFilterBar selectedPeriod={period} onPeriodChange={handlePeriodChange} />

      {/* Search & Additional Status Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 border border-gray-100 dark:border-gray-700 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
          
          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="relative w-full md:w-96">
            <Search className="absolute left-3.5 top-3 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search session title or subject..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-xs font-bold text-gray-900 dark:text-white"
            />
          </form>

          {/* Status Filter Tabs */}
          <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-900 p-1.5 rounded-2xl flex-wrap">
            {["ALL", "COMPLETED", "TERMINATED", "CANCELLED"].map((st) => (
              <button
                key={st}
                onClick={() => handleStatusChange(st)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  statusFilter === st
                    ? "bg-white dark:bg-gray-800 text-indigo-600 dark:text-indigo-400 shadow-sm"
                    : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* History Table */}
        <div className="overflow-x-auto pt-2">
          {loading ? (
            <div className="py-16 text-center text-gray-400">
              <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
              <p className="text-xs font-bold">Loading historical session records...</p>
            </div>
          ) : sessions.length === 0 ? (
            <div className="p-12 text-center space-y-2 bg-gray-50 dark:bg-gray-900/50 rounded-3xl border border-dashed border-gray-200 dark:border-gray-700">
              <History size={40} className="mx-auto text-gray-400" />
              <p className="text-sm font-bold text-gray-700 dark:text-gray-300">No historical sessions found for selected filters.</p>
            </div>
          ) : (
            <table className="w-full text-left text-xs font-bold border-collapse">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-700 text-gray-400 uppercase text-[10px]">
                  <th className="py-3 px-4">Session Title</th>
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Scheduled Date</th>
                  <th className="py-3 px-4">Duration</th>
                  <th className="py-3 px-4">Attendees</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-gray-800 dark:text-gray-200">
                {sessions.map((s) => {
                  const isCompleted = s.status === "COMPLETED" || s.status === "ENDED";
                  const isTerminated = s.status === "TERMINATED";

                  return (
                    <tr key={s.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-900/50 transition-colors">
                      <td className="py-3.5 px-4 font-black text-gray-900 dark:text-white">
                        {s.title}
                      </td>
                      <td className="py-3.5 px-4 text-indigo-600 dark:text-indigo-400">
                        {s.courseTitle}
                      </td>
                      <td className="py-3.5 px-4 text-gray-500">{s.subject}</td>
                      <td className="py-3.5 px-4">
                        {s.scheduledAt ? new Date(s.scheduledAt).toLocaleString() : 'N/A'}
                      </td>
                      <td className="py-3.5 px-4">{s.durationMinutes} Mins</td>
                      <td className="py-3.5 px-4">👥 {s.participantCount}</td>
                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-0.5 rounded-md text-[10px] uppercase font-black ${
                          isCompleted
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300'
                            : isTerminated
                            ? 'bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300'
                            : 'bg-gray-100 dark:bg-gray-900 text-gray-600'
                        }`}>
                          {isCompleted ? "✓ COMPLETED" : isTerminated ? `⚠️ TERMINATED (${s.terminationReason || 'N/A'})` : s.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right space-x-2">
                        <button
                          onClick={() => setSelectedSession(s)}
                          className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-xl hover:bg-indigo-100 font-extrabold text-[11px] transition-colors cursor-pointer inline-flex items-center gap-1"
                        >
                          <Eye size={12} /> Details
                        </button>
                        {s.recordingUrl && (
                          <a
                            href={s.recordingUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-extrabold text-[11px] transition-colors cursor-pointer inline-flex items-center gap-1"
                          >
                            <Play size={12} /> Recording
                          </a>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-gray-100 dark:border-gray-700 pt-4 text-xs font-bold text-gray-500">
            <span>Showing Page {page} of {totalPages} ({total} Total Records)</span>

            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => {
                  const p = page - 1;
                  setPage(p);
                  fetchHistory(p, period, statusFilter, searchQuery);
                }}
                className="p-2 bg-gray-100 dark:bg-gray-900 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                disabled={page >= totalPages}
                onClick={() => {
                  const p = page + 1;
                  setPage(p);
                  fetchHistory(p, period, statusFilter, searchQuery);
                }}
                className="p-2 bg-gray-100 dark:bg-gray-900 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-40 cursor-pointer"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Session Details Modal */}
      {selectedSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fade-in font-sans">
          <div className="relative w-full max-w-2xl bg-white dark:bg-gray-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 border border-gray-100 dark:border-gray-700">
            <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-700 pb-4">
              <div>
                <span className="text-[10px] font-black uppercase text-indigo-600 dark:text-indigo-400">Historical Session Summary</span>
                <h3 className="text-xl font-black text-gray-900 dark:text-white">{selectedSession.title}</h3>
              </div>
              <button
                onClick={() => setSelectedSession(null)}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-full cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs font-bold">
              <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-2xl space-y-1">
                <span className="text-gray-400 block text-[10px] uppercase">Course Title</span>
                <span className="text-gray-900 dark:text-white font-extrabold">{selectedSession.courseTitle}</span>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-2xl space-y-1">
                <span className="text-gray-400 block text-[10px] uppercase">Scheduled Time</span>
                <span className="text-gray-900 dark:text-white font-extrabold">
                  {selectedSession.scheduledAt ? new Date(selectedSession.scheduledAt).toLocaleString() : 'N/A'}
                </span>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-2xl space-y-1">
                <span className="text-gray-400 block text-[10px] uppercase">Total Participants</span>
                <span className="text-gray-900 dark:text-white font-extrabold">👥 {selectedSession.participantCount} Students</span>
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-2xl space-y-1">
                <span className="text-gray-400 block text-[10px] uppercase">Status & Termination</span>
                <span className="text-gray-900 dark:text-white font-extrabold">
                  {selectedSession.status} {selectedSession.terminationReason ? `(${selectedSession.terminationReason})` : ''}
                </span>
              </div>
            </div>

            <div className="flex justify-between items-center pt-2">
              <a
                href={`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/live-class/${selectedSession.id}/attendance/export`}
                target="_blank"
                rel="noreferrer"
                className="px-5 py-2.5 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-bold text-xs rounded-2xl hover:bg-gray-300 transition-colors flex items-center gap-1.5"
              >
                <Download size={14} /> Export Attendance CSV
              </a>

              <button
                onClick={() => setSelectedSession(null)}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-2xl cursor-pointer"
              >
                Close Summary
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
