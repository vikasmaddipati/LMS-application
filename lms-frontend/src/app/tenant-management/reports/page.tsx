"use client";

import React, { useState } from "react";
import {
  FileText, Download, BarChart2, PieChart, Users, Building,
  Calendar, CheckCircle2
} from "lucide-react";
import BackButton from "@/components/ui/BackButton";

export default function TenantReportsPage() {
  const [exporting, setExporting] = useState<string | null>(null);

  const handleExport = (type: string) => {
    setExporting(type);
    setTimeout(() => {
      setExporting(null);
      const element = document.createElement("a");
      const file = new Blob([`LMS ENTERPRISE - TENANT AUDIT REPORT\nReport: ${type}\nGenerated: ${new Date().toISOString()}`], { type: 'text/plain' });
      element.href = URL.createObjectURL(file);
      element.download = `${type.toLowerCase().replace(/\s+/g, '_')}_report.csv`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }, 600);
  };

  return (
    <div className="space-y-8 font-sans max-w-6xl">
      <BackButton label="Back to Tenant Dashboard" fallbackUrl="/tenant-management" />

      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
          <FileText className="text-indigo-600" size={32} /> Multi-Tenant Platform Reports
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Export aggregated usage analytics, tenant performance audits, seat utilization, and financial statements.
        </p>
      </div>

      {/* Available Reports Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          {
            title: "Tenant Utilization & Quota Audit",
            desc: "Detailed breakdown of storage usage, active seats, and resource consumption per tenant.",
            type: "Tenant Utilization",
            period: "Monthly",
          },
          {
            title: "Live Concurrency & Bandwidth Report",
            desc: "Telemetry data for LiveKit live classroom streaming hours and peak attendee concurrency.",
            type: "Live Streaming Telemetry",
            period: "Real-time / Monthly",
          },
          {
            title: "Cross-Tenant User Enrollment Statistics",
            desc: "Aggregate counts of enrolled students, certified graduates, and active faculty across institutes.",
            type: "User Enrollment Summary",
            period: "Quarterly",
          },
          {
            title: "Financial Billing & License Ledger",
            desc: "Full accounting ledger for annual subscription fees, addons, and white-label domain charges.",
            type: "Billing Ledger",
            period: "Annual / MTD",
          },
        ].map((rep, idx) => (
          <div
            key={idx}
            className="p-6 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl shadow-sm flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="px-3 py-1 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 font-bold text-[10px] rounded-full uppercase">
                  {rep.period}
                </span>
                <BarChart2 size={18} className="text-gray-400" />
              </div>
              <h3 className="font-extrabold text-base text-gray-900 dark:text-white">{rep.title}</h3>
              <p className="text-xs text-gray-500 mt-1">{rep.desc}</p>
            </div>

            <div className="pt-2">
              <button
                onClick={() => handleExport(rep.type)}
                disabled={exporting === rep.type}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
              >
                <Download size={14} />
                {exporting === rep.type ? "Generating CSV..." : "Export CSV Report"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
