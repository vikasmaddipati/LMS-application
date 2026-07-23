"use client";
import React, { useState, useEffect } from "react";
import { CreditCard, Receipt, Clock, CheckCircle, AlertTriangle, Download } from "lucide-react";
import axios from "axios";

export default function BillingPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await axios.get("/payment/orders");
      setOrders(res.data.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center text-gray-500 font-bold animate-pulse">Loading billing history...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      
      {/* Header */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-800 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <CreditCard className="text-indigo-600" size={32} /> Billing & Invoices
          </h1>
          <p className="text-gray-500 mt-2">Manage your purchases, subscriptions, and payment history.</p>
        </div>
      </div>

      {/* Order History */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
          <h2 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Receipt size={18} className="text-gray-500" /> Transaction History
          </h2>
        </div>
        
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {orders.map((order) => (
            <div key={order.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors">
              
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-bold text-gray-900 dark:text-white">
                    Order #{order.id.substring(0,8).toUpperCase()}
                  </span>
                  {order.status === 'PAID' ? (
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-green-100 text-green-700 flex items-center gap-1">
                      <CheckCircle size={12} /> PAID
                    </span>
                  ) : order.status === 'SUCCESS' ? (
                     <span className="px-2 py-0.5 rounded text-xs font-bold bg-green-100 text-green-700 flex items-center gap-1">
                      <CheckCircle size={12} /> PAID
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded text-xs font-bold bg-orange-100 text-orange-700 flex items-center gap-1">
                      <Clock size={12} /> PENDING
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500 mb-2">Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
                <div className="space-y-1">
                  {order.items?.map((item: any) => (
                    <div key={item.id} className="text-sm text-gray-700 dark:text-gray-300 flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                      {item.course?.title || "Unknown Course"}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col md:items-end gap-3">
                <div className="text-xl font-black text-gray-900 dark:text-white">
                  ${Number(order.totalAmount).toFixed(2)}
                </div>
                <button 
                  className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                  disabled={order.status !== 'PAID' && order.status !== 'SUCCESS'}
                >
                  <Download size={16} /> Receipt
                </button>
              </div>

            </div>
          ))}

          {orders.length === 0 && (
            <div className="p-12 text-center flex flex-col items-center">
              <Receipt size={48} className="text-gray-300 dark:text-gray-700 mb-4" />
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">No transactions yet</h3>
              <p className="text-gray-500 mt-1 max-w-md">When you purchase courses from the marketplace, your receipts and order history will appear here.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
