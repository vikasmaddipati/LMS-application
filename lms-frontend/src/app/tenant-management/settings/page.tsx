"use client";

import React, { useState } from "react";
import {
  Settings, Globe, Shield, Database, Save, CheckCircle2,
  Lock, RefreshCw, Key
} from "lucide-react";
import BackButton from "@/components/ui/BackButton";

export default function TenantManagementSettingsPage() {
  const [defaultDomain, setDefaultDomain] = useState("zerosyntax.in");
  const [defaultStorageGb, setDefaultStorageGb] = useState("500");
  const [autoSsl, setAutoSsl] = useState(true);
  const [allowPublicSignup, setAllowPublicSignup] = useState(true);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg({ type: "success", text: "Global tenant management settings updated successfully!" });
    setTimeout(() => setMsg(null), 4000);
  };

  return (
    <div className="space-y-8 font-sans max-w-5xl">
      <BackButton label="Back to Tenant Dashboard" fallbackUrl="/tenant-management" />

      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
          <Settings className="text-indigo-600" size={32} /> Platform & Multi-Tenant Settings
        </h1>
        <p className="text-xs text-gray-500 mt-1">
          Configure default provisioning rules, DNS routing, storage limits, and security policies applied to all institutions.
        </p>
      </div>

      {msg && (
        <div className="p-4 rounded-2xl font-bold text-xs flex items-center gap-2 border bg-emerald-50 text-emerald-700 border-emerald-200">
          <CheckCircle2 size={16} />
          <span>{msg.text}</span>
        </div>
      )}

      {/* Settings Form */}
      <form onSubmit={handleSave} className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
        <h3 className="font-extrabold text-base text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3 flex items-center gap-2">
          <Globe size={18} className="text-indigo-600" /> Provisioning & Domain Routing
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-bold">
          <div>
            <label className="text-gray-700 dark:text-gray-300 block mb-1">Primary Multi-Tenant Domain Suffix</label>
            <input
              type="text"
              value={defaultDomain}
              onChange={(e) => setDefaultDomain(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
            />
            <span className="text-[10px] text-gray-400 mt-1 block">New institutes will be allocated: [subdomain].{defaultDomain}</span>
          </div>

          <div>
            <label className="text-gray-700 dark:text-gray-300 block mb-1">Default Storage Quota Per Institute (GB)</label>
            <input
              type="number"
              value={defaultStorageGb}
              onChange={(e) => setDefaultStorageGb(e.target.value)}
              className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-gray-900 dark:text-white">Automatic Let's Encrypt SSL Provisioning</h4>
              <p className="text-[11px] text-gray-500">Automatically provision TLS/SSL certificates when a tenant sets a custom white-label CNAME.</p>
            </div>
            <button
              type="button"
              onClick={() => setAutoSsl(!autoSsl)}
              className={`w-12 h-6 rounded-full transition-all relative p-0.5 cursor-pointer ${autoSsl ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-700'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-md transition-all ${autoSsl ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div>
              <h4 className="text-xs font-bold text-gray-900 dark:text-white">Allow Public Student Registration</h4>
              <p className="text-[11px] text-gray-500">Allow self-serve registration on institution portals without admin approval.</p>
            </div>
            <button
              type="button"
              onClick={() => setAllowPublicSignup(!allowPublicSignup)}
              className={`w-12 h-6 rounded-full transition-all relative p-0.5 cursor-pointer ${allowPublicSignup ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-700'}`}
            >
              <div className={`w-5 h-5 rounded-full bg-white shadow-md transition-all ${allowPublicSignup ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>

        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer"
          >
            <Save size={16} /> Save Platform Settings
          </button>
        </div>
      </form>
    </div>
  );
}
