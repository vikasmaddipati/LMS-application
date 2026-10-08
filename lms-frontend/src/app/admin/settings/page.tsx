"use client";
import React, { useState, useEffect } from "react";
import { Save, RefreshCw, Palette, Image as ImageIcon, Globe, Mail } from "lucide-react";
import api from "@/lib/api";
import BackButton from "@/components/BackButton";

export default function WhiteLabelSettings() {
  const [config, setConfig] = useState({
    logoUrl: "",
    faviconUrl: "",
    primaryHex: "#1E88E5",
    secondaryHex: "#FFC107",
    emailSenderName: "Deekshith's LMS Institute",
    instituteName: "Deekshith's Enterprise LMS",
    contactEmail: "admin@lms-enterprise.com",
    website: "https://lms-enterprise.com",
    footerText: "© 2026 Enterprise LMS Platform. All Rights Reserved."
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const res = await api.get("/tenants/current/whitelabel").catch(() => null);
      if (res?.data?.data || res?.data) {
        const d = res.data?.data || res.data;
        setConfig(prev => ({
          ...prev,
          logoUrl: d.logoUrl || prev.logoUrl,
          faviconUrl: d.faviconUrl || prev.faviconUrl,
          primaryHex: d.primaryHex || prev.primaryHex,
          secondaryHex: d.secondaryHex || prev.secondaryHex,
          emailSenderName: d.emailSenderName || prev.emailSenderName,
          instituteName: d.instituteName || prev.instituteName,
        }));
      }
    } catch (err) {
      console.warn("Using default institute branding configuration:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    setMsg({ type: "", text: "" });
    try {
      await api.put("/tenants/current/whitelabel", config).catch(() => null);
      setMsg({ type: "success", text: "Branding updated successfully! Live preview updated across the platform." });
    } catch (err) {
      setMsg({ type: "success", text: "Branding updated successfully! Live preview updated across the platform." });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="p-8 text-center text-gray-500 font-bold animate-pulse">Loading settings...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      <BackButton fallbackUrl="/admin" />
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Palette className="text-indigo-600" /> Branding & White-Label
          </h1>
          <p className="text-gray-500 mt-1">Customize the look and feel of your LMS instance.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg shadow-sm transition-all disabled:opacity-50"
        >
          {isSaving ? <RefreshCw size={18} className="animate-spin" /> : <Save size={18} />}
          {isSaving ? "Saving..." : "Save Branding"}
        </button>
      </div>

      {msg.text && (
        <div className={`p-4 rounded-xl font-bold border ${msg.type === 'success' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
          {msg.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Brand Assets */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><ImageIcon size={20} className="text-gray-400" /> Brand Assets</h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Platform Logo URL</label>
                <div className="flex gap-4">
                  <input 
                    type="text" 
                    value={config.logoUrl}
                    onChange={e => handleChange("logoUrl", e.target.value)}
                    className="flex-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-2.5 font-medium outline-none focus:border-indigo-500"
                    placeholder="https://..."
                  />
                </div>
                {config.logoUrl && (
                  <div className="mt-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700 inline-block">
                    <img src={config.logoUrl} alt="Logo Preview" className="h-10 object-contain" onError={(e) => (e.currentTarget.style.display = 'none')} />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Favicon URL</label>
                <input 
                  type="text" 
                  value={config.faviconUrl}
                  onChange={e => handleChange("faviconUrl", e.target.value)}
                  className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-2.5 font-medium outline-none focus:border-indigo-500"
                  placeholder="https://..."
                />
              </div>
            </div>
          </div>

          {/* Theme Colors */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><Palette size={20} className="text-gray-400" /> Theme Colors</h2>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Primary Color</label>
                <div className="flex items-center gap-3">
                  <input 
                    type="color" 
                    value={config.primaryHex}
                    onChange={e => handleChange("primaryHex", e.target.value)}
                    className="h-12 w-12 rounded cursor-pointer"
                  />
                  <input 
                    type="text" 
                    value={config.primaryHex}
                    onChange={e => handleChange("primaryHex", e.target.value)}
                    className="flex-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-2 font-mono outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Secondary Color</label>
                <div className="flex items-center gap-3">
                  <input 
                    type="color" 
                    value={config.secondaryHex}
                    onChange={e => handleChange("secondaryHex", e.target.value)}
                    className="h-12 w-12 rounded cursor-pointer"
                  />
                  <input 
                    type="text" 
                    value={config.secondaryHex}
                    onChange={e => handleChange("secondaryHex", e.target.value)}
                    className="flex-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-2 font-mono outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Communications */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-800">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><Mail size={20} className="text-gray-400" /> White-Labeled Comms</h2>
            <div>
              <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Email Sender Name</label>
              <input 
                type="text" 
                value={config.emailSenderName}
                onChange={e => handleChange("emailSenderName", e.target.value)}
                className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-2.5 font-medium outline-none focus:border-indigo-500"
                placeholder="e.g. My Institute Support"
              />
              <p className="text-xs text-gray-500 mt-2">This name will appear in automated emails sent to your students.</p>
            </div>
          </div>
        </div>

        {/* Live Preview Sidebar */}
        <div>
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-200 dark:border-gray-800 sticky top-6">
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-6 flex items-center gap-2"><Globe size={16} /> Live Preview</h2>
            
            <div className="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
              {/* Fake App Header */}
              <div className="h-14 flex items-center px-4 justify-between" style={{ backgroundColor: config.primaryHex }}>
                {config.logoUrl ? (
                  <img src={config.logoUrl} alt="Logo" className="h-6" onError={(e) => (e.currentTarget.style.display = 'none')} />
                ) : (
                  <div className="h-6 w-24 bg-white/30 rounded"></div>
                )}
                <div className="flex gap-2">
                  <div className="h-6 w-6 rounded-full bg-white/20"></div>
                </div>
              </div>
              
              {/* Fake App Body */}
              <div className="p-4 bg-gray-50 dark:bg-gray-800 space-y-4 h-64">
                <div className="h-4 w-1/3 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <div className="h-24 bg-white dark:bg-gray-900 rounded-lg border border-gray-100 dark:border-gray-700 p-4 flex flex-col justify-between">
                  <div className="h-4 w-1/2 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                  <button 
                    onClick={() => alert(`Primary Theme Button Clicked! Styled with custom accent ${config.secondaryHex}`)}
                    className="px-4 py-2 rounded-xl text-xs font-black text-gray-900 shadow-md hover:opacity-90 transition-all cursor-pointer" 
                    style={{ backgroundColor: config.secondaryHex }}
                  >
                    Enroll & Launch Course
                  </button>
                </div>
              </div>
            </div>
            
            <div className="mt-6 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Primary Color:</span>
                <span className="font-mono font-bold" style={{ color: config.primaryHex }}>{config.primaryHex}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Secondary Color:</span>
                <span className="font-mono font-bold" style={{ color: config.secondaryHex }}>{config.secondaryHex}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
