"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import api from "@/lib/api";
import {
  User, Lock, Bell, Moon, Sun, Monitor, Palette, CreditCard, CheckCircle2,
  Shield, Key, Smartphone, AlertCircle, Trash2, Check, RefreshCw
} from "lucide-react";
import { useTheme } from "next-themes";

export default function SettingsPage() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState("profile");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Profile State
  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [bio, setBio] = useState("");

  // Security State
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Notification Preferences State
  const [prefs, setPrefs] = useState({
    emailNotifications: true,
    smsNotifications: true,
    whatsappNotifications: true,
    courseUpdates: true,
    examReminders: true,
  });

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || "");
      setLastName(user.lastName || "");
    }
    fetchPreferences();
  }, [user]);

  const fetchPreferences = async () => {
    try {
      const res = await api.get('/users/me/preferences');
      if (res.data?.widgetLayout) {
        setPrefs(prev => ({ ...prev, ...res.data.widgetLayout }));
      }
    } catch {
      // Keep default preferences state
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      await api.put('/profile', { firstName, lastName, bio });
      setMsg({ type: "success", text: "Profile details updated successfully!" });
    } catch (err: any) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to update profile." });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setMsg({ type: "error", text: "New password and confirmation do not match." });
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      await api.put('/users/me/password', { oldPassword, newPassword });
      setMsg({ type: "success", text: "Password changed successfully!" });
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to update password. Verify old password." });
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePref = async (key: keyof typeof prefs) => {
    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    try {
      await api.put('/users/me/preferences', { widgetLayout: updated });
    } catch {
      // Revert if API fails
    }
  };

  return (
    <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-8 pb-12 font-sans">
      
      {/* Settings Sidebar */}
      <div className="w-full md:w-64 flex-shrink-0">
        <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-6">Settings</h1>
        
        <div className="space-y-1">
          <button 
            onClick={() => { setActiveTab('profile'); setMsg(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === 'profile' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
          >
            <User size={18} /> Public Profile
          </button>
          <button 
            onClick={() => { setActiveTab('account'); setMsg(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === 'account' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
          >
            <Lock size={18} /> Account Security
          </button>
          <button 
            onClick={() => { setActiveTab('notifications'); setMsg(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === 'notifications' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
          >
            <Bell size={18} /> Notifications
          </button>
          <button 
            onClick={() => { setActiveTab('appearance'); setMsg(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === 'appearance' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
          >
            <Palette size={18} /> Appearance
          </button>
          <button 
            onClick={() => { setActiveTab('billing'); setMsg(null); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeTab === 'billing' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
          >
            <CreditCard size={18} /> Billing & Subscription
          </button>
        </div>
      </div>

      {/* Main Settings Area */}
      <div className="flex-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl shadow-sm p-6 md:p-10">
        
        {msg && (
          <div className={`p-4 mb-6 rounded-2xl border text-xs font-bold flex items-center gap-2 ${msg.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300' : 'bg-red-50 border-red-200 text-red-700 dark:bg-red-950/40 dark:border-red-800 dark:text-red-300'}`}>
            {msg.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{msg.text}</span>
          </div>
        )}

        {/* 1. PUBLIC PROFILE */}
        {activeTab === 'profile' && (
          <form onSubmit={handleSaveProfile} className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Public Profile</h2>
              <p className="text-xs text-gray-500">Update your account name, avatar, and personal details.</p>
            </div>
            
            <div className="flex items-center gap-6 border-b border-gray-100 dark:border-gray-800 pb-6">
              <div className="w-20 h-20 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xl font-bold shadow-md">
                {user?.firstName?.[0] || "U"}
              </div>
              <div>
                <p className="text-sm font-bold text-gray-900 dark:text-white">{user?.email}</p>
                <p className="text-xs text-gray-500 uppercase font-semibold">Role: {user?.role || 'STUDENT'}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300">First Name</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Last Name</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="md:col-span-2 space-y-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Bio</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Share a short bio or learning goals..."
                  className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
                ></textarea>
              </div>
            </div>
            
            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md disabled:opacity-50 cursor-pointer"
              >
                {saving ? "Saving Changes..." : "Save Changes"}
              </button>
            </div>
          </form>
        )}

        {/* 2. ACCOUNT SECURITY */}
        {activeTab === 'account' && (
          <form onSubmit={handleChangePassword} className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Account Security</h2>
              <p className="text-xs text-gray-500">Change your password and manage active authentication sessions.</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Current Password</label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={saving || !oldPassword || !newPassword}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md disabled:opacity-50 cursor-pointer"
              >
                {saving ? "Updating Password..." : "Update Password"}
              </button>
            </div>
          </form>
        )}

        {/* 3. NOTIFICATIONS */}
        {activeTab === 'notifications' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Notification Preferences</h2>
              <p className="text-xs text-gray-500">Configure how and when you receive system alerts and course updates.</p>
            </div>

            <div className="space-y-4 divide-y divide-gray-100 dark:divide-gray-800">
              {Object.entries(prefs).map(([key, value]) => (
                <div key={key} className="pt-4 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-gray-900 dark:text-white capitalize">
                      {key.replace(/([A-Z])/g, ' $1')}
                    </h4>
                    <p className="text-[11px] text-gray-500">Receive notifications for {key.toLowerCase()}.</p>
                  </div>
                  <button
                    onClick={() => handleTogglePref(key as any)}
                    className={`w-12 h-6 rounded-full transition-all relative p-0.5 cursor-pointer ${value ? 'bg-indigo-600' : 'bg-gray-300 dark:bg-gray-700'}`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-white shadow-md transition-all ${value ? 'translate-x-6' : 'translate-x-0'}`}></div>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 4. APPEARANCE */}
        {activeTab === 'appearance' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Appearance & Theme</h2>
              <p className="text-xs text-gray-500">Customize visual mode and theme settings.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div 
                onClick={() => setTheme('light')}
                className={`p-5 rounded-2xl border cursor-pointer transition-all ${theme === 'light' ? 'border-indigo-600 bg-indigo-50/20' : 'border-gray-200 dark:border-gray-800'}`}
              >
                <Sun size={28} className="text-amber-500 mb-3" />
                <h4 className="font-bold text-xs text-gray-900 dark:text-white">Light Mode</h4>
                <p className="text-[10px] text-gray-500 mt-1">Bright interface with high contrast text.</p>
              </div>

              <div 
                onClick={() => setTheme('dark')}
                className={`p-5 rounded-2xl border cursor-pointer transition-all ${theme === 'dark' ? 'border-indigo-600 bg-indigo-950/20' : 'border-gray-200 dark:border-gray-800'}`}
              >
                <Moon size={28} className="text-indigo-400 mb-3" />
                <h4 className="font-bold text-xs text-gray-900 dark:text-white">Dark Mode</h4>
                <p className="text-[10px] text-gray-500 mt-1">Sleek dark interface easy on the eyes.</p>
              </div>

              <div 
                onClick={() => setTheme('system')}
                className={`p-5 rounded-2xl border cursor-pointer transition-all ${theme === 'system' ? 'border-indigo-600 bg-indigo-50/20' : 'border-gray-200 dark:border-gray-800'}`}
              >
                <Monitor size={28} className="text-gray-400 mb-3" />
                <h4 className="font-bold text-xs text-gray-900 dark:text-white">System Default</h4>
                <p className="text-[10px] text-gray-500 mt-1">Automatically sync with operating system.</p>
              </div>
            </div>
          </div>
        )}

        {/* 5. BILLING & SUBSCRIPTION */}
        {activeTab === 'billing' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Billing & Subscription</h2>
              <p className="text-xs text-gray-500">Manage plan tier, payment history, and active subscriptions.</p>
            </div>

            <div className="p-6 bg-gradient-to-r from-indigo-900 to-slate-900 rounded-2xl text-white space-y-4 shadow-lg">
              <div className="flex justify-between items-center">
                <span className="px-3 py-1 bg-indigo-500/20 border border-indigo-400/30 rounded-full text-[10px] font-bold text-indigo-300 uppercase">
                  Active Tier
                </span>
                <span className="text-xs font-bold text-emerald-400">Enterprise Pro Access</span>
              </div>
              <h3 className="text-xl font-black">Unlimited Academic Subscription</h3>
              <p className="text-xs text-slate-300">Access to 500+ premium video courses, live classes, AI proctored mock exams, and 1-on-1 AI doubt resolution.</p>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
