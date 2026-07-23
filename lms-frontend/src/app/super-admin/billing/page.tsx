"use client";
import React from "react";
import { FileText, DollarSign, ArrowUpRight, Download, CreditCard } from "lucide-react";

export default function BillingPage() {
  const invoices = [
    { id: "INV-2026-001", org: "Global University", plan: "Enterprise", amount: "$2,499.00", status: "PAID", date: "Oct 01, 2026" },
    { id: "INV-2026-002", org: "Default Organization", plan: "Standard", amount: "$499.00", status: "PENDING", date: "Oct 15, 2026" },
    { id: "INV-2026-003", org: "Apex Global Academy", plan: "Enterprise", amount: "$1,999.00", status: "PAID", date: "Sep 28, 2026" },
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Billing & ERP Management</h1>
        <p className="text-gray-500 text-sm mt-1">Platform revenue, tenant subscriptions, and automated invoicing.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">Monthly Recurring Revenue</p>
            <h3 className="text-3xl font-bold mt-2 text-green-600">$48,900</h3>
          </div>
          <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 flex items-center justify-center">
            <DollarSign size={24} />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">Active Subscriptions</p>
            <h3 className="text-3xl font-bold mt-2 text-indigo-600">12 Tenants</h3>
          </div>
          <div className="w-12 h-12 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 flex items-center justify-center">
            <CreditCard size={24} />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500">Overdue Invoices</p>
            <h3 className="text-3xl font-bold mt-2 text-orange-600">$499.00</h3>
          </div>
          <div className="w-12 h-12 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-600 flex items-center justify-center">
            <FileText size={24} />
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h2 className="font-semibold text-gray-900 dark:text-white">Platform Invoices</h2>
          <button className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700 font-medium">
            <Download size={16} /> Export CSV
          </button>
        </div>

        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-900/50 text-xs font-semibold text-gray-500 uppercase">
              <th className="px-6 py-4">Invoice ID</th>
              <th className="px-6 py-4">Organization</th>
              <th className="px-6 py-4">Plan Tier</th>
              <th className="px-6 py-4">Amount</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4">Billing Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-700 text-sm">
            {invoices.map((inv) => (
              <tr key={inv.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                <td className="px-6 py-4 font-mono font-medium">{inv.id}</td>
                <td className="px-6 py-4 font-medium">{inv.org}</td>
                <td className="px-6 py-4">{inv.plan}</td>
                <td className="px-6 py-4 font-bold">{inv.amount}</td>
                <td className="px-6 py-4">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${inv.status === "PAID" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"}`}>
                    {inv.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-gray-500">{inv.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
