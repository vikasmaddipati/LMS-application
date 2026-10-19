"use client";

import React, { useState } from "react";
import {
  ShieldCheck, Lock, Key, AlertTriangle, CheckCircle2,
  Users, Globe, RefreshCw, Eye, Save
} from "lucide-react";
import BackButton from "@/components/ui/BackButton";
import Link from "next/link";

export default function AdminSecurityPage() {
  const [mfaEnforced, setMfaEnforced] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState("60");
  const [maxLoginAttempts, setMaxLoginAttempts] = useState("5");
  const [ipWhitelisting, setIpWhitelisting] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSaveSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg({ type: "success", text: "Security and compliance policies updated successfully!" });
    setTimeout(() => setMsg(null), 4000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16 font-sans">
      <BackButton label="Back to Admin Console" fallbackUrl="/admin" />

      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
          <ShieldCheck className="text-emerald-600" size={32} /> Institution Security & Compliance
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Configure multi-factor authentication (MFA), password complexity standards, audit controls, and session lifetime policies.
        </p>
      </div>

      {msg && (
        <div className={`p-4 rounded-2xl font-bold text-xs flex items-center gap-2 border ${
          msg.type === "success" ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-red-50 text-red-700 border-red-200"
        }`}>
          <CheckCircle2 size={16} />
          <span>{msg.text}</span>
        </div>
      )}

      {/* Security Status Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex items-center gap-2 text-emerald-600 mb-2">
            <Lock size={20} />
            <span className="text-xs font-bold text-gray-500">MFA Status</span>
          </div>
          <p className="text-xl font-black text-gray-900 dark:text-white">Enforced (Faculty & Admins)</p>
          <span className="text-[11px] text-emerald-600 font-bold mt-1 inline-block">TOTP / Authenticator App</span>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex items-center gap-2 text-indigo-600 mb-2">
            <Globe size={20} />
            <span className="text-xs font-bold text-gray-500">Encryption Level</span>
          </div>
          <p className="text-xl font-black text-gray-900 dark:text-white">TLS 1.3 / AES-256</p>
          <span className="text-[11px] text-indigo-600 font-bold mt-1 inline-block">Data encrypted at rest & transit</span>
        </div>

        <div className="p-6 rounded-3xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 shadow-sm">
          <div className="flex items-center gap-2 text-blue-600 mb-2">
            <Eye size={20} />
            <span className="text-xs font-bold text-gray-500">Audit Logging</span>
          </div>
          <p className="text-xl font-black text-gray-900 dark:text-white">Active Telemetry</p>
          <Link href="/admin/health" className="text-[11px] text-blue-600 font-bold mt-1 inline-block hover:underline">
            View Live Audit Logs →
          </Link>
        </div>
      </div>

      {/* Policy Settings Form */}
      <form onSubmit={handleSaveSecurity} className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
        <h3 className="font-extrabold text-base text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3 flex items-center gap-2">
          <Key size={18} className="text-indigo-600" /> Authentication & Session Policies
        </h3>

        <div className="space-y-6 divide-y divide-gray-100 dark:divide-gray-800">
          <div className="pt-4 flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-gray-900 dark:text-white">Mandatory Two-Factor Authentication (2FA)</h4>
              <p className="text-[11px] text-gray-500">Require all instructors and administrative personnel to verify login via Authenticator app.</p>
            </div>
            <button
              type="button"
              onClick={() => setMfaEnforced(!mfaEnforced)}
              className={`w-12 h-6 rounded-full transition-all relative p-0.5 cursor-pointer ${mfaEnforced ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-700'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-md transition-all ${mfaEnforced ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="pt-4 flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-gray-900 dark:text-white">Restrict Admin Access by IP Whitelist</h4>
              <p className="text-[11px] text-gray-500">Only permit administrative dashboard access from verified corporate or institutional network ranges.</p>
            </div>
            <button
              type="button"
              onClick={() => setIpWhitelisting(!ipWhitelisting)}
              className={`w-12 h-6 rounded-full transition-all relative p-0.5 cursor-pointer ${ipWhitelisting ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-700'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-md transition-all ${ipWhitelisting ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-bold">
            <div>
              <label className="text-gray-700 dark:text-gray-300 block mb-1">Session Inactivity Timeout (minutes)</label>
              <select
                value={sessionTimeout}
                onChange={(e) => setSessionTimeout(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              >
                <option value="15">15 Minutes</option>
                <option value="30">30 Minutes</option>
                <option value="60">60 Minutes (Standard)</option>
                <option value="120">2 Hours</option>
              </select>
            </div>

            <div>
              <label className="text-gray-700 dark:text-gray-300 block mb-1">Max Failed Login Attempts Before Lockout</label>
              <select
                value={maxLoginAttempts}
                onChange={(e) => setMaxLoginAttempts(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              >
                <option value="3">3 Attempts</option>
                <option value="5">5 Attempts (Recommended)</option>
                <option value="10">10 Attempts</option>
              </select>
            </div>
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <Save size={16} /> Save Security Policies
          </button>
        </div>
      </form>
    </div>
  );
}
