"use client";

import React, { useState, useEffect } from "react";
import { CreditCard, Receipt, Clock, CheckCircle, AlertTriangle, Download, XCircle } from "lucide-react";
import api from "@/lib/api";
import BackButton from "@/components/ui/BackButton";

export default function BillingPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await api.get("/payment/orders");
      setOrders(res.data?.data || res.data || []);
    } catch (err) {
      console.error("Failed to load orders", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadReceipt = async (order: any) => {
    setDownloadingId(order.id);
    try {
      let invoiceData = order.invoice;
      if (!invoiceData) {
        try {
          const res = await api.get(`/payment/invoice/${order.id}`);
          invoiceData = res.data?.data || res.data;
        } catch (_) {}
      }

      const invoiceNum = invoiceData?.invoiceNumber || `INV-${order.id.substring(0, 8).toUpperCase()}`;
      const itemsList = (order.items || [])
        .map(
          (i: any, idx: number) =>
            `  ${idx + 1}. ${i.course?.title || "Course"} - INR ${Number(i.price || order.totalAmount).toFixed(2)}`
        )
        .join("\n");

      const totalVal = Number(order.totalAmount || 0);
      const subtotalVal = (totalVal / 1.18).toFixed(2);
      const taxVal = (totalVal - totalVal / 1.18).toFixed(2);

      const receiptContent = `=====================================================
               OFFICIAL PAYMENT RECEIPT & INVOICE
=====================================================
Invoice Number : ${invoiceNum}
Order ID       : ${order.id}
Date           : ${new Date(order.createdAt).toLocaleString()}
Payment Status : ${order.status}
Payment Method : ${order.paymentMethod || "Online Gateway"}
-----------------------------------------------------
ITEMS PURCHASED:
${itemsList || "  1. Enrolled Course Modules"}
-----------------------------------------------------
Subtotal       : INR ${subtotalVal}
GST (18%)      : INR ${taxVal}
TOTAL AMOUNT   : INR ${totalVal.toFixed(2)}
=====================================================
Thank you for learning with LMS Enterprise.
`;

      const blob = new Blob([receiptContent], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${invoiceNum}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to download receipt", err);
      alert("Could not download receipt document.");
    } finally {
      setDownloadingId(null);
    }
  };

  const isOrderPaid = (status: string) => {
    const s = (status || "").toUpperCase();
    return s === "PAID" || s === "CAPTURED" || s === "SUCCESS";
  };

  if (isLoading) {
    return (
      <div className="p-8 text-center text-gray-500 font-bold animate-pulse">
        Loading billing and payment history...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <BackButton label="Back to Dashboard" fallbackUrl="/student" />

      {/* Header */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-800 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <CreditCard className="text-indigo-600" size={32} /> Billing & Invoices
          </h1>
          <p className="text-gray-500 mt-2 text-sm">
            Manage your purchases, subscriptions, and payment history.
          </p>
        </div>
      </div>

      {/* Order History */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
          <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 text-sm">
            <Receipt size={18} className="text-gray-500" /> Transaction History
          </h2>
        </div>

        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {orders.map((order) => {
            const paid = isOrderPaid(order.status);
            const isExpired = order.status === "EXPIRED";
            const isRefunded = order.status === "REFUNDED";

            return (
              <div
                key={order.id}
                className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-bold text-gray-900 dark:text-white">
                      Order #{order.id.substring(0, 8).toUpperCase()}
                    </span>
                    {paid ? (
                      <span className="px-2 py-0.5 rounded text-xs font-bold bg-green-100 text-green-700 flex items-center gap-1">
                        <CheckCircle size={12} /> PAID
                      </span>
                    ) : isRefunded ? (
                      <span className="px-2 py-0.5 rounded text-xs font-bold bg-purple-100 text-purple-700 flex items-center gap-1">
                        <CheckCircle size={12} /> REFUNDED
                      </span>
                    ) : isExpired ? (
                      <span className="px-2 py-0.5 rounded text-xs font-bold bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 flex items-center gap-1">
                        <XCircle size={12} /> EXPIRED
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-xs font-bold bg-orange-100 text-orange-700 flex items-center gap-1">
                        <Clock size={12} /> PENDING
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mb-2">
                    Placed on {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                  <div className="space-y-1">
                    {order.items?.map((item: any) => (
                      <div
                        key={item.id}
                        className="text-xs text-gray-700 dark:text-gray-300 flex items-center gap-2"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                        {item.course?.title || "Enrolled Course"}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col md:items-end gap-3">
                  <div className="text-lg font-black text-gray-900 dark:text-white">
                    INR {Number(order.totalAmount || 0).toFixed(2)}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownloadReceipt(order)}
                    disabled={!paid || downloadingId === order.id}
                    className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                  >
                    <Download size={14} />
                    {downloadingId === order.id ? "Downloading..." : "Download Receipt"}
                  </button>
                </div>
              </div>
            );
          })}

          {orders.length === 0 && (
            <div className="p-12 text-center flex flex-col items-center">
              <Receipt size={48} className="text-gray-300 dark:text-gray-700 mb-4" />
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                No transactions yet
              </h3>
              <p className="text-gray-500 mt-1 max-w-md text-xs">
                When you purchase courses from the marketplace, your receipts and order history will appear here.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
