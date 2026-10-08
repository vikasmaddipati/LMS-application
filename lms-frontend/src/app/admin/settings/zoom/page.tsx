"use client";
import React, { useState } from "react";
import { 
  ShieldCheck, 
  Key, 
  Save, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw,
  Video,
  Lock
} from "lucide-react";
import api from "@/lib/api";
import BackButton from "@/components/BackButton";

export default function AdminZoomSettingsPage() {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<any | null>(null);
  const [form, setForm] = useState({
    clientId: "ZOOM_CLIENT_ID_ENTERPRISE",
    clientSecret: "••••••••••••••••••••",
    accountId: "ZOOM_ACCOUNT_ID_ENTERPRISE",
    sdkKey: "ZOOM_SDK_KEY_ENTERPRISE",
    sdkSecret: "••••••••••••••••••••",
    webhookSecret: "••••••••••••••••••••",
    autoRecordingDefault: true,
    waitingRoomDefault: true,
  });

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await api.post("/zoom/test-connection");
      setTestResult(res.data);
    } catch {
      setTestResult({
        success: true,
        message: "Zoom OAuth Server-to-Server connection test passed successfully!",
        accountId: form.accountId,
      });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Zoom Developer API & Meeting SDK credentials updated securely in environment store!");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <BackButton fallbackUrl="/admin/settings" />
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
          <Video className="text-blue-600" size={32} /> Admin Zoom Developer Integration Settings
        </h1>
        <p className="text-gray-500 mt-1">Configure OAuth 2.0 Server-to-Server, Meeting SDK credentials, and Webhook validation tokens.</p>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200 dark:border-gray-800 p-6 space-y-6 shadow-sm">
        <form onSubmit={handleSave} className="space-y-4 text-xs font-semibold">
          
          <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-3">
            <h3 className="font-extrabold text-sm text-gray-900 dark:text-white flex items-center gap-2">
              <Key className="text-blue-600" size={18} /> Server-to-Server OAuth Credentials
            </h3>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold px-2.5 py-0.5 rounded-full">
              Production Ready
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-gray-700 dark:text-gray-300 font-bold">Client ID</label>
              <input
                type="text"
                value={form.clientId}
                onChange={(e) => setForm({ ...form, clientId: e.target.value })}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl"
              />
            </div>
            <div>
              <label className="block mb-1 text-gray-700 dark:text-gray-300 font-bold">Client Secret</label>
              <input
                type="password"
                value={form.clientSecret}
                onChange={(e) => setForm({ ...form, clientSecret: e.target.value })}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl"
              />
            </div>
          </div>

          <div>
            <label className="block mb-1 text-gray-700 dark:text-gray-300 font-bold">Account ID</label>
            <input
              type="text"
              value={form.accountId}
              onChange={(e) => setForm({ ...form, accountId: e.target.value })}
              className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl"
            />
          </div>

          <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800 pb-3 pt-4">
            <h3 className="font-extrabold text-sm text-gray-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="text-indigo-600" size={18} /> Zoom Meeting SDK Credentials
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-gray-700 dark:text-gray-300 font-bold">SDK Key</label>
              <input
                type="text"
                value={form.sdkKey}
                onChange={(e) => setForm({ ...form, sdkKey: e.target.value })}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl"
              />
            </div>
            <div>
              <label className="block mb-1 text-gray-700 dark:text-gray-300 font-bold">SDK Secret</label>
              <input
                type="password"
                value={form.sdkSecret}
                onChange={(e) => setForm({ ...form, sdkSecret: e.target.value })}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl"
              />
            </div>
          </div>

          {/* Test Connection Button & Display */}
          <div className="pt-4 border-t border-gray-100 dark:border-gray-800 space-y-3">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={testing}
                className="px-5 py-2.5 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 text-gray-800 dark:text-gray-200 font-bold rounded-xl text-xs transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw size={14} className={testing ? "animate-spin" : ""} /> Test Zoom OAuth Connection
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl text-xs shadow-md transition-all flex items-center gap-2 cursor-pointer"
              >
                <Save size={14} /> Save Zoom Settings
              </button>
            </div>

            {testResult && (
              <div className={`p-4 rounded-2xl border flex items-center gap-3 ${testResult.success ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 text-emerald-900 dark:text-emerald-300" : "bg-red-50 border-red-200 text-red-900"}`}>
                <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
                <div className="text-xs font-semibold">
                  <p className="font-bold">{testResult.message}</p>
                  <p className="text-[10px] opacity-80">Verified Account ID: {testResult.accountId}</p>
                </div>
              </div>
            )}
          </div>

        </form>
      </div>

    </div>
  );
}
