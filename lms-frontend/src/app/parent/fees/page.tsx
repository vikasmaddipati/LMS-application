"use client";
import React, { useState } from "react";
import { CreditCard, Download, FileText, CheckCircle2, AlertTriangle, ShieldCheck, PieChart } from "lucide-react";
import { PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, Legend } from 'recharts';

export default function FeesPage() {
  const [activeTab, setActiveTab] = useState("outstanding");

  const pieData = [
    { name: 'Tuition Fee', value: 12000 },
    { name: 'Transport Fee', value: 1500 },
    { name: 'Library Fee', value: 300 },
    { name: 'Lab Fee', value: 800 },
  ];
  const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b'];

  const invoices = [
    { id: "INV-2024-001", title: "Term 2 Tuition Fee", amount: "$4,500.00", due: "Nov 30, 2024", status: "unpaid" },
    { id: "INV-2024-002", title: "Transport Fee - Nov", amount: "$150.00", due: "Nov 05, 2024", status: "overdue" },
    { id: "INV-2024-003", title: "Term 1 Tuition Fee", amount: "$4,500.00", due: "Aug 15, 2024", status: "paid", datePaid: "Aug 10, 2024" },
    { id: "INV-2024-004", title: "Library Deposit", amount: "$50.00", due: "Jul 20, 2024", status: "paid", datePaid: "Jul 18, 2024" },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Fee & Billing</h1>
          <p className="text-gray-500">Manage Emma's tuition, invoices, and payment history.</p>
        </div>
        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow-sm flex items-center gap-2">
          <CreditCard size={18} /> Make a Payment
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Total Outstanding</p>
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white">$4,650.00</h2>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-between text-sm">
            <span className="text-gray-500">2 Invoices Pending</span>
            <span className="text-red-500 font-bold flex items-center gap-1"><AlertTriangle size={14}/> 1 Overdue</span>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Total Paid (YTD)</p>
            <h2 className="text-4xl font-bold text-green-600">$4,550.00</h2>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-between text-sm text-gray-500">
            <span>Last payment: Aug 10, 2024</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-xl border border-blue-100 dark:border-blue-900/30 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-sm font-bold text-blue-800 dark:text-blue-300 uppercase tracking-wider mb-2 flex items-center gap-2">
              <ShieldCheck size={16} /> AutoPay Status
            </p>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Disabled</h2>
          </div>
          <button className="mt-4 w-full py-2 bg-white dark:bg-gray-800 border border-blue-200 dark:border-blue-800 rounded-lg text-sm font-bold text-blue-600 shadow-sm hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors">
            Enable AutoPay
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex space-x-6 border-b border-gray-200 dark:border-gray-800">
            {['Outstanding', 'Payment History', 'Scholarships'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab.toLowerCase().split(' ')[0])}
                className={`pb-4 text-sm font-bold border-b-2 transition-colors ${
                  activeTab === tab.toLowerCase().split(' ')[0] ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {invoices.filter(inv => activeTab === 'outstanding' ? inv.status !== 'paid' : inv.status === 'paid').map((inv) => (
              <div key={inv.id} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5 shadow-sm hover:border-blue-300 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    inv.status === 'paid' ? 'bg-green-100 text-green-600' :
                    inv.status === 'overdue' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'
                  }`}>
                    <FileText size={20} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-gray-900 dark:text-white">{inv.title}</h3>
                    <p className="text-sm text-gray-500">{inv.id}</p>
                    {inv.status === 'paid' ? (
                      <p className="text-xs font-bold text-green-600 mt-1">Paid on {inv.datePaid}</p>
                    ) : (
                      <p className={`text-xs font-bold mt-1 ${inv.status === 'overdue' ? 'text-red-600' : 'text-orange-500'}`}>
                        {inv.status === 'overdue' ? `Overdue since ${inv.due}` : `Due on ${inv.due}`}
                      </p>
                    )}
                  </div>
                </div>
                
                <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-4 sm:gap-2">
                  <span className="text-xl font-bold text-gray-900 dark:text-white">{inv.amount}</span>
                  {inv.status !== 'paid' ? (
                    <button className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow-sm">
                      Pay Now
                    </button>
                  ) : (
                    <button className="px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1 hover:bg-gray-50 dark:hover:bg-gray-700">
                      <Download size={14} /> Receipt
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Annual Fee Breakdown</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip formatter={(value) => `$${value}`} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', fontWeight: 'bold' }}/>
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="bg-blue-50 dark:bg-blue-900/10 p-5 rounded-xl border border-blue-100 dark:border-blue-900/30">
            <h3 className="text-sm font-bold text-blue-900 dark:text-blue-400 mb-2">Need Financial Assistance?</h3>
            <p className="text-xs text-blue-700 dark:text-blue-300 mb-4 leading-relaxed">
              Applications for the Spring Semester Merit Scholarship are open until Dec 15th. Check eligibility now.
            </p>
            <button className="w-full py-2 bg-blue-600 text-white rounded-lg text-sm font-bold shadow-sm hover:bg-blue-700">
              Apply for Scholarship
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
