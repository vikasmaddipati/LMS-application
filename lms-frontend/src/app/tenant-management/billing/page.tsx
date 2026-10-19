"use client";

import React, { useState } from "react";
import {
  CreditCard, DollarSign, CheckCircle2, Clock, AlertTriangle,
  Download, ArrowUpRight, Zap, ShieldCheck
} from "lucide-react";
import BackButton from "@/components/ui/BackButton";

export default function TenantBillingPage() {
  const [downloading, setDownloading] = useState<string | null>(null);

  const handleDownloadInvoice = (id: string) => {
    setDownloading(id);
    setTimeout(() => {
      setDownloading(null);
      alert(`Invoice ${id} downloaded successfully.`);
    }, 500);
  };

  return (
    <div className="space-y-8 font-sans max-w-6xl">
      <BackButton label="Back to Tenant Dashboard" fallbackUrl="/tenant-management" />

      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
          <CreditCard className="text-indigo-600" size={32} /> Tenant Subscription & Licensing Billing
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Monitor enterprise SaaS licenses, seat allocations, platform invoices, and automated renewal schedules.
        </p>
      </div>

      {/* Plan Card */}
      <div className="rounded-3xl bg-gradient-to-r from-indigo-900 via-indigo-950 to-slate-900 p-8 text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-indigo-800/40">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 rounded-full text-[10px] font-black uppercase tracking-wider">
              Active Tier
            </span>
            <span className="text-emerald-400 text-xs font-bold flex items-center gap-1">
              <ShieldCheck size={14} /> Multi-Tenant License Active
            </span>
          </div>
          <h2 className="text-2xl font-black">Enterprise Unlimited Plan</h2>
          <p className="text-xs text-slate-300 max-w-xl">
            Unlimited tenant partitions, dedicated white-label CNAME routing, high-concurrency LiveKit classroom servers, and 10TB cloud storage.
          </p>
        </div>

        <div className="bg-white/10 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/20 text-center shrink-0">
          <span className="text-2xl font-black block">$2,499.00</span>
          <span className="text-[11px] text-slate-300">Billed Annually</span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <span className="text-xs font-bold text-gray-500 block mb-1">Active Tenant Seats</span>
          <p className="text-2xl font-black text-gray-900 dark:text-white">12 / 20 Allocated</p>
          <span className="text-[11px] text-emerald-600 font-bold mt-1 inline-block">8 seats available</span>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <span className="text-xs font-bold text-gray-500 block mb-1">Storage Consumed</span>
          <p className="text-2xl font-black text-gray-900 dark:text-white">4.2 TB / 10 TB</p>
          <span className="text-[11px] text-indigo-600 font-bold mt-1 inline-block">42% total quota</span>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <span className="text-xs font-bold text-gray-500 block mb-1">Next Renewal Date</span>
          <p className="text-2xl font-black text-gray-900 dark:text-white">Jan 15, 2027</p>
          <span className="text-[11px] text-emerald-600 font-bold mt-1 inline-block">Auto-renewal enabled</span>
        </div>
      </div>

      {/* Invoices List */}
      <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-800">
          <h3 className="font-extrabold text-sm text-gray-900 dark:text-white">Tenant SaaS Invoices</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 text-gray-500 uppercase tracking-wider font-bold">
                <th className="py-4 px-6">Invoice #</th>
                <th className="py-4 px-6">Description</th>
                <th className="py-4 px-6">Date</th>
                <th className="py-4 px-6">Amount</th>
                <th className="py-4 px-6">Status</th>
                <th className="py-4 px-6 text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {[
                { id: "INV-TENANT-001", desc: "Annual Enterprise Multi-Tenant License", date: "Jan 15, 2026", amount: "$2,499.00", status: "PAID" },
                { id: "INV-TENANT-002", desc: "LiveKit Additional Concurrent Streams (1,000 slots)", date: "Jun 10, 2026", amount: "$499.00", status: "PAID" },
              ].map((inv) => (
                <tr key={inv.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="py-4 px-6 font-mono font-bold text-indigo-600 dark:text-indigo-400">{inv.id}</td>
                  <td className="py-4 px-6 font-bold text-gray-900 dark:text-white">{inv.desc}</td>
                  <td className="py-4 px-6 text-gray-500">{inv.date}</td>
                  <td className="py-4 px-6 font-black text-gray-900 dark:text-white">{inv.amount}</td>
                  <td className="py-4 px-6">
                    <span className="px-3 py-1 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-[10px] font-bold">
                      {inv.status}
                    </span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={() => handleDownloadInvoice(inv.id)}
                      className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-xl font-bold transition-all inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download size={14} /> Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
