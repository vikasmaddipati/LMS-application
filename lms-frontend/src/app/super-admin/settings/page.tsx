"use client";
import React, { useState } from "react";
import { Settings, Key, Globe, Shield, Save } from "lucide-react";
import BackButton from "@/components/BackButton";

export default function GlobalIntegrationsPage() {
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <BackButton fallbackUrl="/super-admin" />
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Global Integrations & Security</h1>
        <p className="text-gray-500 text-sm mt-1">Manage global system API keys, LiveKit WebRTC credentials, and payment gateway options.</p>
      </div>

      <form onSubmit={handleSave} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm p-6 space-y-6 max-w-3xl">
        {saved && (
          <div className="p-3 bg-green-100 text-green-700 text-sm rounded-lg font-medium">
            Settings saved successfully.
          </div>
        )}

        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Globe className="text-indigo-500" size={20} /> LiveKit WebRTC Configuration
          </h3>
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase mb-1">LiveKit Host</label>
            <input type="text" defaultValue="https://livekit.cloud.example.com" className="w-full px-4 py-2 border rounded-lg dark:bg-gray-900 text-sm" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">API Key</label>
              <input type="text" defaultValue="APIsample123" className="w-full px-4 py-2 border rounded-lg dark:bg-gray-900 text-sm font-mono" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">API Secret</label>
              <input type="password" defaultValue="secretsample123" className="w-full px-4 py-2 border rounded-lg dark:bg-gray-900 text-sm font-mono" />
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-6 border-t">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Key className="text-indigo-500" size={20} /> Payment Gateway Credentials (Razorpay)
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Razorpay Key ID</label>
              <input type="text" defaultValue="rzp_test_sample123" className="w-full px-4 py-2 border rounded-lg dark:bg-gray-900 text-sm font-mono" />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Razorpay Key Secret</label>
              <input type="password" defaultValue="secret12345678" className="w-full px-4 py-2 border rounded-lg dark:bg-gray-900 text-sm font-mono" />
            </div>
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button type="submit" className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold text-sm transition-colors shadow-sm">
            <Save size={18} /> Save Configurations
          </button>
        </div>
      </form>
    </div>
  );
}
