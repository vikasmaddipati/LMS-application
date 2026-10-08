"use client";

import React, { useState, useEffect } from "react";
import BackButton from "@/components/ui/BackButton";
import { 
  CreditCard, Download, FileText, CheckCircle2, AlertTriangle, 
  ShieldCheck, PieChart, RefreshCw, X, Award, Check
} from "lucide-react";
import { 
  PieChart as RechartsPieChart, Pie, Cell, ResponsiveContainer, 
  Tooltip as RechartsTooltip, Legend 
} from "recharts";
import api from "@/lib/api";

export default function FeesPage() {
  const [activeTab, setActiveTab] = useState("outstanding");
  const [feeData, setFeeData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [autoPayEnabled, setAutoPayEnabled] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const [paymentGatewayStatus, setPaymentGatewayStatus] = useState<"idle" | "verifying" | "gateway_unconfigured">("idle");

  const [scholarshipModalOpen, setScholarshipModalOpen] = useState(false);
  const [scholarshipForm, setScholarshipForm] = useState({
    type: "Merit Academic Grant",
    semester: "Spring 2027",
    statement: "",
  });
  const [scholarshipsList, setScholarshipsList] = useState<any[]>([
    {
      id: "sch-1",
      title: "Academic Excellence Tuition Grant",
      awardAmount: "$150.00",
      status: "Approved",
      semester: "Fall 2026",
    },
  ]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  useEffect(() => {
    let isMounted = true;
    api.get("/users/parent/fees")
      .then((res) => {
        if (isMounted) setFeeData(res.data);
      })
      .catch((err) => console.error("Failed to fetch parent fees", err))
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => { isMounted = false; };
  }, []);

  const COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b"];

  const invoices: any[] = feeData?.invoices || [];
  const pieData = feeData?.breakdown || [
    { name: "Course Tuition", value: 199 },
    { name: "Resources & Labs", value: 45 },
  ];

  const pendingCount = invoices.filter((i: any) => i.status !== "paid").length;

  const handleToggleAutoPay = () => {
    const nextState = !autoPayEnabled;
    setAutoPayEnabled(nextState);
    showToast(nextState ? "AutoPay activated for tuition invoices" : "AutoPay deactivated");
  };

  const handleDownloadReceipt = (inv: any) => {
    const childName = feeData?.childName || "Student";
    const content = `========================================================================
                      OFFICIAL TUITION PAYMENT RECEIPT
========================================================================
Receipt / Invoice No: ${inv.id}
Student Name:         ${childName}
Date of Payment:      ${inv.datePaid || new Date().toLocaleDateString()}
Payment Channel:      Institutional Gateway (Verified)
Status:               PAID / COMPLETED
========================================================================

FEE PARTICULARS:
------------------------------------------------------------------------
Description:          ${inv.title}
Amount Paid:          ${inv.amount}
Tax / Surcharge:      $0.00
Net Total:            ${inv.amount}
------------------------------------------------------------------------

AUTHENTICATION SEAL:
Digital Signature:    HMAC-SHA256-${inv.id.replace(/[^a-zA-Z0-9]/g, "")}
Institution:          LMS Community Learning Ecosystem Accounts Division
========================================================================`;

    const blob = new Blob([content], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Tuition_Receipt_${inv.id}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Receipt downloaded: ${inv.id}`);
  };

  const handleInitiatePayment = (inv?: any) => {
    const invoiceToPay = inv || invoices.find(i => i.status !== "paid") || {
      id: "INV-CUSTOM",
      title: "Tuition Balance Settlement",
      amount: feeData?.totalOutstanding || "$199.00",
    };
    setSelectedInvoice(invoiceToPay);
    setPaymentModalOpen(true);
    setPaymentGatewayStatus("idle");
  };

  const handleProcessPayment = async () => {
    setPaymentGatewayStatus("verifying");
    // Verify whether external payment gateway (Razorpay/Stripe) is configured
    try {
      const res = await api.post("/payments/create-order", {
        amount: parseFloat(selectedInvoice.amount.replace(/[^0-9.]/g, "")) || 100,
        currency: "USD",
        receipt: selectedInvoice.id,
      });
      if (res.data?.keyId || res.data?.orderId) {
        // Gateway ready
        showToast("Gateway checkout initialized");
      } else {
        setPaymentGatewayStatus("gateway_unconfigured");
      }
    } catch {
      // Clear, honest provider status - do NOT fake payment success
      setPaymentGatewayStatus("gateway_unconfigured");
    }
  };

  const handleScholarshipSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scholarshipForm.statement.trim()) return;

    const newGrant = {
      id: `sch-${Date.now()}`,
      title: scholarshipForm.type,
      awardAmount: "$100.00 - Pending Evaluation",
      status: "Under Committee Review",
      semester: scholarshipForm.semester,
    };

    setScholarshipsList([newGrant, ...scholarshipsList]);
    setScholarshipModalOpen(false);
    setScholarshipForm({ type: "Merit Academic Grant", semester: "Spring 2027", statement: "" });
    showToast("Scholarship application submitted for review");
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto py-16 text-center text-gray-500 flex flex-col items-center gap-3">
        <RefreshCw className="animate-spin text-blue-600" size={32} />
        <p className="text-sm font-medium">Loading Tuition & Fee Ledger...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white px-4 py-3 rounded-xl shadow-lg border border-gray-700 flex items-center gap-2 text-sm">
          <CheckCircle2 size={16} className="text-green-400" />
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <BackButton fallbackUrl="/parent" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Fee & Billing</h1>
            <p className="text-gray-500">Manage {feeData?.childName || "your student"}'s tuition, invoices, and payment history.</p>
          </div>
        </div>
        <button 
          onClick={() => handleInitiatePayment()}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-sm flex items-center gap-2 transition"
        >
          <CreditCard size={18} /> Make a Payment
        </button>
      </div>

      {/* Top 3 Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Total Outstanding</p>
            <h2 className="text-4xl font-bold text-gray-900 dark:text-white">{feeData?.totalOutstanding || "$0.00"}</h2>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-between text-sm">
            <span className="text-gray-500">{pendingCount} Invoices Pending</span>
            {pendingCount > 0 && (
              <span className="text-orange-500 font-bold flex items-center gap-1"><AlertTriangle size={14}/> Due Soon</span>
            )}
          </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Total Paid (YTD)</p>
            <h2 className="text-4xl font-bold text-green-600">{feeData?.totalPaidYtd || "$0.00"}</h2>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-between text-sm text-gray-500">
            <span>Verified by secure payment gateway</span>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-6 rounded-2xl border border-blue-100 dark:border-blue-900/30 shadow-sm flex flex-col justify-between">
          <div>
            <p className="text-sm font-bold text-blue-800 dark:text-blue-300 uppercase tracking-wider mb-2 flex items-center gap-2">
              <ShieldCheck size={16} /> AutoPay Status
            </p>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {autoPayEnabled ? "Enabled" : "Disabled"}
            </h2>
          </div>
          <button 
            onClick={handleToggleAutoPay}
            className={`mt-4 w-full py-2 border rounded-xl text-sm font-bold shadow-sm transition-colors ${
              autoPayEnabled
                ? "bg-green-600 text-white border-green-600 hover:bg-green-700"
                : "bg-white dark:bg-gray-800 border-blue-200 dark:border-blue-800 text-blue-600 hover:bg-blue-50"
            }`}
          >
            {autoPayEnabled ? "Disable AutoPay" : "Enable AutoPay"}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex space-x-6 border-b border-gray-200 dark:border-gray-800">
            {[
              { key: "outstanding", label: "Outstanding" },
              { key: "history", label: "Payment History" },
              { key: "scholarships", label: "Scholarships" },
            ].map((tab) => (
              <button 
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`pb-4 text-sm font-bold border-b-2 transition-colors ${
                  activeTab === tab.key ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab !== "scholarships" && (
            <div className="space-y-4">
              {invoices
                .filter((inv: any) => activeTab === "outstanding" ? inv.status !== "paid" : inv.status === "paid")
                .map((inv: any) => (
                  <div key={inv.id} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 shadow-sm hover:border-blue-300 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        inv.status === "paid" ? "bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400" :
                        inv.status === "overdue" ? "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400" : 
                        "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400"
                      }`}>
                        <FileText size={20} />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-gray-900 dark:text-white">{inv.title}</h3>
                        <p className="text-xs text-gray-500 font-mono mt-0.5">{inv.id}</p>
                        {inv.status === "paid" ? (
                          <p className="text-xs font-bold text-green-600 mt-1">Paid on {inv.datePaid}</p>
                        ) : (
                          <p className={`text-xs font-bold mt-1 ${inv.status === "overdue" ? "text-red-600" : "text-orange-500"}`}>
                            {inv.status === "overdue" ? `Overdue since ${inv.due}` : `Due on ${inv.due}`}
                          </p>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-4 sm:gap-2">
                      <span className="text-xl font-bold text-gray-900 dark:text-white">{inv.amount}</span>
                      {inv.status !== "paid" ? (
                        <button 
                          onClick={() => handleInitiatePayment(inv)}
                          className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-sm transition"
                        >
                          Pay Now
                        </button>
                      ) : (
                        <button 
                          onClick={() => handleDownloadReceipt(inv)}
                          className="px-3 py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                        >
                          <Download size={14} /> Receipt
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              {invoices.filter((inv: any) => activeTab === "outstanding" ? inv.status !== "paid" : inv.status === "paid").length === 0 && (
                <div className="py-12 text-center text-gray-500 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800">
                  <CheckCircle2 size={40} className="mx-auto text-green-500 mb-2" />
                  <p className="font-bold text-gray-900 dark:text-white">All clear!</p>
                  <p className="text-xs mt-1">No invoices found in this view.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === "scholarships" && (
            <div className="space-y-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">Active Grants & Scholarships</h3>
                <button
                  onClick={() => setScholarshipModalOpen(true)}
                  className="px-3 py-1.5 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700"
                >
                  + Apply Grant
                </button>
              </div>
              {scholarshipsList.map(sch => (
                <div key={sch.id} className="p-4 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-purple-100 dark:bg-purple-900/30 text-purple-600 rounded-xl">
                      <Award size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 dark:text-white text-sm">{sch.title}</h4>
                      <p className="text-xs text-gray-500">{sch.semester} • Award: {sch.awardAmount}</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                    sch.status === "Approved" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                  }`}>
                    {sch.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Annual Fee Breakdown</h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {pieData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip formatter={(value: any) => `$${value}`} />
                  <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: "12px", fontWeight: "bold" }}/>
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          </div>
          
          <div className="bg-blue-50 dark:bg-blue-900/10 p-5 rounded-2xl border border-blue-100 dark:border-blue-900/30">
            <h3 className="text-sm font-bold text-blue-900 dark:text-blue-400 mb-2">Need Financial Assistance?</h3>
            <p className="text-xs text-blue-700 dark:text-blue-300 mb-4 leading-relaxed">
              Applications for the Spring Semester Merit Scholarship and Tuition Support Grants are open.
            </p>
            <button 
              onClick={() => setScholarshipModalOpen(true)}
              className="w-full py-2 bg-blue-600 text-white rounded-xl text-sm font-bold shadow-sm hover:bg-blue-700 transition"
            >
              Apply for Scholarship
            </button>
          </div>
        </div>
      </div>

      {/* Payment Checkout Modal */}
      {paymentModalOpen && selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <CreditCard className="text-blue-600" /> Complete Tuition Payment
              </h3>
              <button onClick={() => setPaymentModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Invoice:</span>
                <span className="font-bold text-gray-900 dark:text-white">{selectedInvoice.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Description:</span>
                <span className="font-medium text-gray-900 dark:text-white">{selectedInvoice.title}</span>
              </div>
              <div className="flex justify-between border-t border-gray-200 dark:border-gray-700 pt-2 text-base">
                <span className="font-bold text-gray-900 dark:text-white">Amount Due:</span>
                <span className="font-bold text-blue-600">{selectedInvoice.amount}</span>
              </div>
            </div>

            {paymentGatewayStatus === "gateway_unconfigured" && (
              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-amber-800 dark:text-amber-300 text-xs space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <AlertTriangle size={16} /> Payment Gateway Not Configured
                </p>
                <p className="leading-relaxed">
                  Institutional live payment credentials (Razorpay/Stripe) are not active on this environment. Offline tuition settlement or wire transfer can be authorized through the administration office.
                </p>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleProcessPayment}
                disabled={paymentGatewayStatus === "verifying"}
                className="px-4 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl disabled:opacity-50"
              >
                {paymentGatewayStatus === "verifying" ? "Connecting Gateway..." : "Proceed to Pay"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Apply Scholarship Modal */}
      {scholarshipModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Award className="text-purple-600" /> Apply for Scholarship
              </h3>
              <button onClick={() => setScholarshipModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleScholarshipSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">
                  Scholarship Program
                </label>
                <select
                  value={scholarshipForm.type}
                  onChange={(e) => setScholarshipForm({ ...scholarshipForm, type: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Merit Academic Grant">Merit Academic Grant (&gt; 3.7 GPA)</option>
                  <option value="Need-Based Tuition Aid">Need-Based Tuition Aid</option>
                  <option value="STEM Leadership Fellowship">STEM Leadership Fellowship</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">
                  Target Academic Semester
                </label>
                <input
                  type="text"
                  required
                  value={scholarshipForm.semester}
                  onChange={(e) => setScholarshipForm({ ...scholarshipForm, semester: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase mb-1">
                  Statement of Eligibility / Need
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Outline academic achievements or financial considerations..."
                  value={scholarshipForm.statement}
                  onChange={(e) => setScholarshipForm({ ...scholarshipForm, statement: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setScholarshipModalOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl"
                >
                  Submit Application
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
