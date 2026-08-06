"use client";

import React, { useState } from "react";
import { Calendar as CalendarIcon, Filter, X } from "lucide-react";

export type DatePeriod =
  | "ALL"
  | "TODAY"
  | "YESTERDAY"
  | "LAST_7_DAYS"
  | "LAST_30_DAYS"
  | "THIS_MONTH"
  | "LAST_MONTH"
  | "THIS_YEAR"
  | "CUSTOM";

interface DateFilterBarProps {
  selectedPeriod: DatePeriod;
  onPeriodChange: (period: DatePeriod, startDate?: string, endDate?: string) => void;
}

export default function DateFilterBar({ selectedPeriod, onPeriodChange }: DateFilterBarProps) {
  const [showCustomModal, setShowCustomModal] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const presets: { id: DatePeriod; label: string }[] = [
    { id: "ALL", label: "All Time" },
    { id: "TODAY", label: "Today (Default)" },
    { id: "YESTERDAY", label: "Yesterday" },
    { id: "LAST_7_DAYS", label: "Last 7 Days" },
    { id: "LAST_30_DAYS", label: "Last 30 Days" },
    { id: "THIS_MONTH", label: "This Month" },
    { id: "LAST_MONTH", label: "Last Month" },
    { id: "THIS_YEAR", label: "This Year" },
    { id: "CUSTOM", label: "Custom Range" },
  ];

  const handleSelect = (id: DatePeriod) => {
    if (id === "CUSTOM") {
      setShowCustomModal(true);
    } else {
      setShowCustomModal(false);
      onPeriodChange(id);
    }
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate) return;
    onPeriodChange("CUSTOM", startDate, endDate);
    setShowCustomModal(false);
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-sans">
      <div className="flex items-center gap-2 text-xs font-black text-gray-800 dark:text-gray-200">
        <Filter size={16} className="text-indigo-600 dark:text-indigo-400" />
        <span>Dashboard Date Period Filter:</span>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
        {presets.map((p) => {
          const isActive = selectedPeriod === p.id;
          return (
            <button
              key={p.id}
              onClick={() => handleSelect(p.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                isActive
                  ? "bg-indigo-600 text-white shadow-md"
                  : "bg-gray-100 dark:bg-gray-900 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
              }`}
            >
              {p.id === "CUSTOM" && <CalendarIcon size={12} />}
              {p.label}
            </button>
          );
        })}
      </div>

      {showCustomModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 max-w-sm w-full rounded-3xl p-6 space-y-4 shadow-2xl relative">
            <button
              onClick={() => setShowCustomModal(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400"
            >
              <X size={16} />
            </button>

            <h4 className="text-sm font-black text-gray-900 dark:text-white flex items-center gap-2">
              <CalendarIcon size={16} className="text-indigo-600" /> Select Custom Date Range
            </h4>

            <form onSubmit={handleApplyCustom} className="space-y-3">
              <div>
                <label className="text-[11px] font-extrabold text-gray-600 dark:text-gray-400 block mb-1">Start Date</label>
                <input
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-extrabold text-gray-600 dark:text-gray-400 block mb-1">End Date</label>
                <input
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3.5 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl transition-colors shadow-md cursor-pointer"
              >
                Apply Custom Range
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
