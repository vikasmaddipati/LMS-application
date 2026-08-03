"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import api from "@/lib/api";
import {
  User, Lock, Bell, Moon, Sun, Monitor, Palette, CreditCard, CheckCircle2,
  AlertCircle
} from "lucide-react";
import { useTheme } from "next-themes";
import ProfilePhotoUploader from "@/components/profile/ProfilePhotoUploader";

export default function SettingsPage() {
  const { user, reload } = useAuth();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");

  useEffect(() => {
    setMounted(true);
  }, []);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Profile State
  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || "");
  const [bio, setBio] = useState("");
  const [mobile, setMobile] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("Unspecified");
  const [address, setAddress] = useState("");
  const [timezone, setTimezone] = useState("Asia/Kolkata (IST)");
  const [language, setLanguage] = useState("English (US)");
  const [academicLevel, setAcademicLevel] = useState("Undergraduate");
  const [goals, setGoals] = useState("");
  const [interests, setInterests] = useState("");
  const [skills, setSkills] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [github, setGithub] = useState("");
  const [completionPct, setCompletionPct] = useState(0);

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
    // Check URL query tab parameter
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get("tab");
      if (tabParam && ["profile", "account", "notifications", "appearance", "billing"].includes(tabParam)) {
        setActiveTab(tabParam);
      }
    }
    fetchProfile();
    fetchPreferences();
  }, [user]);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/users/me');
      const data = res.data?.data || res.data;
      if (data) {
        if (data.firstName) setFirstName(data.firstName);
        if (data.lastName) setLastName(data.lastName);
        if (data.email) setEmail(data.email);
        if (data.avatarUrl) setAvatarUrl(data.avatarUrl);
        const p = data.studentProfile || {};
        if (p.mobile) setMobile(p.mobile);
        if (p.bio) setBio(p.bio);
        if (p.dob) setDob(p.dob);
        if (p.gender) setGender(p.gender);
        if (p.address) setAddress(p.address);
        if (p.timezone) setTimezone(p.timezone);
        if (p.language) setLanguage(p.language);
        if (p.academicLevel) setAcademicLevel(p.academicLevel);
        if (p.goals) setGoals(Array.isArray(p.goals) ? p.goals.join(', ') : p.goals);
        if (p.interests) setInterests(Array.isArray(p.interests) ? p.interests.join(', ') : p.interests);
        if (p.skills) setSkills(Array.isArray(p.skills) ? p.skills.join(', ') : p.skills);
        if (p.socialLinks) {
          const links = typeof p.socialLinks === 'string' ? JSON.parse(p.socialLinks) : p.socialLinks;
          if (links.linkedin) setLinkedin(links.linkedin);
          if (links.github) setGithub(links.github);
        }
        if (p.completionPct !== undefined) setCompletionPct(p.completionPct);
      }
    } catch {
      // Keep state defaults
    }
  };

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
      const payload = {
        firstName,
        lastName,
        email,
        bio,
        avatarUrl,
        mobile,
        dob,
        gender,
        address,
        timezone,
        language,
        academicLevel,
        goals: typeof goals === 'string' ? goals.split(',').map(s => s.trim()).filter(Boolean) : goals,
        interests: typeof interests === 'string' ? interests.split(',').map(s => s.trim()).filter(Boolean) : interests,
        skills: typeof skills === 'string' ? skills.split(',').map(s => s.trim()).filter(Boolean) : skills,
        socialLinks: { linkedin, github },
      };
      let res;
      try {
        res = await api.put('/profile', payload);
      } catch (firstErr: any) {
        if (firstErr.response?.status === 404) {
          res = await api.put('/users/me', payload);
        } else {
          throw firstErr;
        }
      }
      setMsg({ type: "success", text: "Profile details & preferences updated successfully!" });
      if (res.data?.profile?.completionPct !== undefined) {
        setCompletionPct(res.data.profile.completionPct);
      }
      if (reload) await reload();
    } catch (err: any) {
      const errorText = err.response?.data?.message || err.message || "Failed to update profile.";
      setMsg({ type: "error", text: Array.isArray(errorText) ? errorText.join(', ') : errorText });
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
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to change password." });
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
    <div className="max-w-5xl mx-auto space-y-6 pb-12 font-sans text-gray-900 dark:text-white">
      {/* Settings Navigation */}
      <div className="flex flex-col md:flex-row gap-6">
        {/* Sidebar Nav */}
        <div className="w-full md:w-64 space-y-2 shrink-0">
          <h1 className="text-2xl font-black text-gray-900 dark:text-white mb-6">Settings</h1>
          
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-colors cursor-pointer ${activeTab === 'profile' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
          >
            <User size={18} />
            <span>Public Profile</span>
          </button>

          <button
            onClick={() => setActiveTab('account')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-colors cursor-pointer ${activeTab === 'account' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
          >
            <Lock size={18} />
            <span>Account Security</span>
          </button>

          <button
            onClick={() => setActiveTab('notifications')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-colors cursor-pointer ${activeTab === 'notifications' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
          >
            <Bell size={18} />
            <span>Notifications</span>
          </button>

          <button
            onClick={() => setActiveTab('appearance')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-colors cursor-pointer ${activeTab === 'appearance' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
          >
            <Palette size={18} />
            <span>Appearance</span>
          </button>

          <button
            onClick={() => setActiveTab('billing')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-colors cursor-pointer ${activeTab === 'billing' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
          >
            <CreditCard size={18} />
            <span>Billing</span>
          </button>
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
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Public Profile</h2>
                  <p className="text-xs text-gray-500">Update your profile, skills, goals, and academic details.</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{completionPct}% Complete</span>
                  <div className="w-28 h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden mt-1">
                    <div className="h-full bg-indigo-600 rounded-full transition-all duration-500" style={{ width: `${completionPct}%` }}></div>
                  </div>
                </div>
              </div>
              
              <ProfilePhotoUploader
                user={{ ...user, firstName, lastName, avatarUrl }}
                onAvatarUpdated={async (newUrl) => {
                  setAvatarUrl(newUrl || "");
                  if (reload) await reload();
                }}
              />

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

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@example.com"
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Mobile Number</label>
                  <input
                    type="text"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="+91 9876543210"
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Date of Birth</label>
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Unspecified">Prefer not to say</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Non-Binary">Non-Binary</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Academic Level</label>
                  <select
                    value={academicLevel}
                    onChange={(e) => setAcademicLevel(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="High School">High School</option>
                    <option value="Undergraduate">Undergraduate</option>
                    <option value="Postgraduate">Postgraduate</option>
                    <option value="Professional">Professional</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Time Zone</label>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Asia/Kolkata (IST)">Asia/Kolkata (IST, UTC+05:30)</option>
                    <option value="America/New_York (EST)">America/New_York (EST, UTC-05:00)</option>
                    <option value="Europe/London (GMT)">Europe/London (GMT, UTC+00:00)</option>
                    <option value="Asia/Tokyo (JST)">Asia/Tokyo (JST, UTC+09:00)</option>
                    <option value="UTC">UTC (Coordinated Universal Time)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Language Preference</label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  >
                    <option value="English (US)">English (US)</option>
                    <option value="Spanish">Spanish (Español)</option>
                    <option value="French">French (Français)</option>
                    <option value="German">German (Deutsch)</option>
                    <option value="Hindi">Hindi (हिन्दी)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Residential Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="City, State, Country"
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

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Goals (comma-separated)</label>
                  <input
                    type="text"
                    value={goals}
                    onChange={(e) => setGoals(e.target.value)}
                    placeholder="Full Stack Engineering, AI & Data Science"
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Interests (comma-separated)</label>
                  <input
                    type="text"
                    value={interests}
                    onChange={(e) => setInterests(e.target.value)}
                    placeholder="System Architecture, Machine Learning"
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="md:col-span-2 space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Skills (comma-separated)</label>
                  <input
                    type="text"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="TypeScript, React, Node.js, Python, SQL"
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">LinkedIn Profile</label>
                  <input
                    type="text"
                    value={linkedin}
                    onChange={(e) => setLinkedin(e.target.value)}
                    placeholder="https://linkedin.com/in/username"
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300">GitHub Profile</label>
                  <input
                    type="text"
                    value={github}
                    onChange={(e) => setGithub(e.target.value)}
                    placeholder="https://github.com/username"
                    className="w-full bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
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
                <p className="text-xs text-gray-500">Customize visual mode and theme settings for the Student Portal.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div 
                  onClick={() => setTheme('light')}
                  className={`p-5 rounded-2xl border cursor-pointer transition-all ${mounted && theme === 'light' ? 'border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/40 ring-2 ring-indigo-600' : 'border-gray-200 dark:border-gray-800 hover:border-indigo-300'}`}
                >
                  <Sun size={28} className="text-amber-500 mb-3" />
                  <h4 className="font-bold text-xs text-gray-900 dark:text-white">Light Mode</h4>
                  <p className="text-[10px] text-gray-500 mt-1">Bright interface with high contrast text.</p>
                </div>

                <div 
                  onClick={() => setTheme('dark')}
                  className={`p-5 rounded-2xl border cursor-pointer transition-all ${mounted && theme === 'dark' ? 'border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/40 ring-2 ring-indigo-600' : 'border-gray-200 dark:border-gray-800 hover:border-indigo-300'}`}
                >
                  <Moon size={28} className="text-indigo-400 mb-3" />
                  <h4 className="font-bold text-xs text-gray-900 dark:text-white">Dark Mode</h4>
                  <p className="text-[10px] text-gray-500 mt-1">Sleek dark interface easy on the eyes.</p>
                </div>

                <div 
                  onClick={() => setTheme('system')}
                  className={`p-5 rounded-2xl border cursor-pointer transition-all ${mounted && theme === 'system' ? 'border-indigo-600 bg-indigo-50/40 dark:bg-indigo-950/40 ring-2 ring-indigo-600' : 'border-gray-200 dark:border-gray-800 hover:border-indigo-300'}`}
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
    </div>
  );
}
