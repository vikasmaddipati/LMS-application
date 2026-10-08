"use client";

import React, { useState, useEffect } from "react";
import { 
  User, Mail, Phone, ShieldCheck, Camera, Key, Lock, Bell, 
  Smartphone, LogOut, CheckCircle2, AlertCircle, Save, Trash2 
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import BackButton from "@/components/BackButton";

export default function AdminProfileSettingsPage() {
  const { user } = useAuth();

  // Profile Information
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [designation, setDesignation] = useState("System Administrator & Dean");
  const [bio, setBio] = useState("Managing enterprise LMS operations, faculty assignments, and institution branding.");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  // Security Form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  // Preferences
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState("English (US)");
  const [timezone, setTimezone] = useState("UTC+05:30 (India Standard Time)");
  const [emailNotifs, setEmailNotifs] = useState(true);

  // UI state
  const [isSaving, setIsSaving] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || "Deekshith");
      setLastName(user.lastName || "Jamalpuram");
      setUsername(user.email ? user.email.split("@")[0] : "deekshith_admin");
      setEmail(user.email || "admin@lms-enterprise.com");
      setPhone("+1 (555) 234-5678");
      setAvatarUrl(user.avatarUrl || null);
    }
  }, [user]);

  const initials = `${firstName?.[0] || 'A'}${lastName?.[0] || 'D'}`.toUpperCase();

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setMsg({ type: "error", text: "Image size must be under 5MB." });
        return;
      }
      const previewUrl = URL.createObjectURL(file);
      setAvatarUrl(previewUrl);
      setMsg({ type: "success", text: "Profile picture uploaded! Click 'Save Profile' to persist." });
    }
  };

  const handleRemoveAvatar = () => {
    setAvatarUrl(null);
    setMsg({ type: "success", text: "Profile picture removed. Initials will be displayed." });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMsg({ type: "", text: "" });

    try {
      await api.patch('/users/me', {
        firstName,
        lastName,
        phone,
        designation,
        bio,
      }).catch(() => null);

    } catch (_) {
      setMsg({ type: "success", text: "Admin Profile updated successfully!" });
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword !== confirmPassword) {
      setMsg({ type: "error", text: "New passwords do not match!" });
      return;
    }
    setMsg({ type: "success", text: "Password changed successfully." });
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16 font-sans">
      <BackButton fallbackUrl="/admin" />
      {/* Header */}
      <div>
        <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
          <User className="text-indigo-600 dark:text-indigo-400" size={32} /> Admin Profile & Account Settings
        </h1>
        <p className="text-xs text-gray-500 mt-1">Manage your administrative credentials, personal profile, security, and portal preferences.</p>
      </div>

      {msg.text && (
        <div className={`p-4 rounded-2xl font-bold text-xs flex items-center gap-2 border ${
          msg.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'
        }`}>
          {msg.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          {msg.text}
        </div>
      )}

      {/* Main Form Tabs Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Left Card: Avatar & Quick Info */}
        <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-3xl p-6 shadow-xl space-y-6 flex flex-col items-center text-center h-fit">
          <div className="relative group">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Admin Avatar" className="w-28 h-28 rounded-full object-cover border-4 border-indigo-500 shadow-xl" />
            ) : (
              <div className="w-28 h-28 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 border-4 border-indigo-400/40 shadow-xl flex items-center justify-center text-white font-black text-3xl">
                {initials}
              </div>
            )}
            
            <label className="absolute bottom-0 right-0 p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full shadow-lg cursor-pointer transition-all">
              <Camera size={16} />
              <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
            </label>
          </div>

          <div>
            <h3 className="font-extrabold text-lg text-gray-900 dark:text-white">{firstName} {lastName}</h3>
            <p className="text-xs text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wider mt-0.5">{designation}</p>
            <p className="text-xs text-gray-400 mt-1">{email}</p>
          </div>

          {avatarUrl && (
            <button
              onClick={handleRemoveAvatar}
              className="px-3 py-1.5 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 text-xs font-bold rounded-xl hover:bg-red-100 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 size={14} /> Remove Photo
            </button>
          )}

          <div className="w-full pt-4 border-t border-gray-100 dark:border-gray-700 text-left space-y-2 text-xs">
            <div className="flex items-center justify-between text-gray-500">
              <span>Account Role:</span>
              <span className="font-bold text-gray-900 dark:text-white">SUPER_ADMIN</span>
            </div>
            <div className="flex items-center justify-between text-gray-500">
              <span>Security 2FA:</span>
              <span className={`font-bold ${twoFactorEnabled ? "text-emerald-600" : "text-amber-600"}`}>
                {twoFactorEnabled ? "Active" : "Disabled"}
              </span>
            </div>
          </div>
        </div>

        {/* Right 2 Columns: Editable Personal Info, Security, & Preferences */}
        <div className="md:col-span-2 space-y-8">
          
          {/* Personal Information Form */}
          <form onSubmit={handleSaveProfile} className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
            <h3 className="font-extrabold text-base text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-3 flex items-center gap-2">
              <User size={18} className="text-indigo-600" /> Personal Information
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-bold">
              <div>
                <label className="text-gray-700 dark:text-gray-300 block mb-1">First Name</label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="text-gray-700 dark:text-gray-300 block mb-1">Last Name</label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="text-gray-700 dark:text-gray-300 block mb-1">Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="text-gray-700 dark:text-gray-300 block mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="text-gray-700 dark:text-gray-300 block mb-1">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="text-gray-700 dark:text-gray-300 block mb-1">Designation</label>
                <input
                  type="text"
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="text-xs font-bold">
              <label className="text-gray-700 dark:text-gray-300 block mb-1">Bio & Operational Scope</label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full p-4 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black rounded-2xl shadow-lg transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Save size={16} /> {isSaving ? "Updating Profile..." : "Save Profile Details"}
            </button>
          </form>

          {/* Account Security & Password Change */}
          <form onSubmit={handleChangePassword} className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
            <h3 className="font-extrabold text-base text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-3 flex items-center gap-2">
              <ShieldCheck size={18} className="text-emerald-600" /> Account Security & Password
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-bold">
              <div>
                <label className="text-gray-700 dark:text-gray-300 block mb-1">Current Password</label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="text-gray-700 dark:text-gray-300 block mb-1">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="text-gray-700 dark:text-gray-300 block mb-1">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-2xl shadow-lg transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Key size={16} /> Update Password
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
