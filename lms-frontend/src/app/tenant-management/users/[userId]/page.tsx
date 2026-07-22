"use client";
import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, User, ShieldAlert, LogIn, Lock, Trash2, Ban } from "lucide-react";
import UserProfileTabs from "@/components/tenant-management/users/UserProfileTabs";

export default function UserDetailView({ params }: { params: { userId: string } }) {
  const userId = params.userId || "usr-12345";
  
  const [showImpersonateModal, setShowImpersonateModal] = useState(false);

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Back Navigation */}
      <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
        <Link href="/tenant-management/users" className="hover:text-primary-600 transition-colors flex items-center">
          <ArrowLeft size={16} className="mr-1" /> Back to Global Directory
        </Link>
      </div>

      {/* Header Profile Card */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-md">
            JD
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
              John Doe
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                Active
              </span>
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">john.doe@example.com • ID: {userId}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={() => setShowImpersonateModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700"
          >
            <LogIn size={16} /> Impersonate
          </button>
          <div className="h-8 w-px bg-gray-200 dark:bg-gray-700 hidden md:block"></div>
          <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-orange-600 rounded-md text-sm font-medium hover:bg-orange-50 dark:hover:bg-gray-700">
            <Ban size={16} /> Suspend
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-red-300 text-red-600 rounded-md text-sm font-medium hover:bg-red-50 dark:hover:bg-gray-700">
            <Trash2 size={16} /> Delete
          </button>
        </div>
      </div>

      {/* Main Tabbed Interface */}
      <UserProfileTabs userId={userId} />

      {/* Impersonation Security Modal */}
      {showImpersonateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-orange-50 dark:bg-orange-900/20">
              <div className="flex items-center gap-3 text-orange-600 dark:text-orange-400 mb-2">
                <ShieldAlert size={24} />
                <h3 className="text-xl font-bold">Secure Impersonation</h3>
              </div>
              <p className="text-sm text-orange-800 dark:text-orange-300">
                You are about to log in as <strong>John Doe</strong>. This action is highly sensitive and will be strictly audited.
              </p>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Justification (Required for Audit Log)
                </label>
                <textarea 
                  rows={3}
                  className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none"
                  placeholder="e.g., Investigating ticket #40921 regarding course access issues."
                ></textarea>
              </div>
              <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-900 rounded-lg border border-gray-200 dark:border-gray-700">
                <Lock size={18} className="text-gray-500 mt-0.5 shrink-0" />
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed">
                  Your session will be limited to <strong>60 minutes</strong>. Certain destructive actions (e.g., deleting organizations or processing refunds) are disabled during impersonation.
                </p>
              </div>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-3">
              <button 
                onClick={() => setShowImpersonateModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Cancel
              </button>
              <button 
                onClick={() => { alert('Impersonation session started.'); setShowImpersonateModal(false); }}
                className="px-4 py-2 text-sm font-medium text-white bg-orange-600 rounded-md hover:bg-orange-700 shadow-sm"
              >
                Start Session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
