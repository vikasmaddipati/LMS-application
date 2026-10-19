"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import {
  User, Mail, Phone, Users, Home, CheckCircle2,
  AlertCircle, Save, ShieldCheck, Heart, ArrowRight
} from "lucide-react";
import ProfilePhotoUploader from "@/components/profile/ProfilePhotoUploader";
import BackButton from "@/components/ui/BackButton";
import Link from "next/link";

export default function ParentProfilePage() {
  const { user, reload } = useAuth();
  const [activeTab, setActiveTab] = useState<"overview" | "edit" | "security">("overview");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Profile data
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [relationship, setRelationship] = useState("Parent / Legal Guardian");
  const [address, setAddress] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  // Linked children
  const [childrenList, setChildrenList] = useState<any[]>([]);

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);

  useEffect(() => {
    loadProfile();
  }, [user]);

  const loadProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users/me');
      const data = res.data?.data || res.data;
      if (data) {
        setFirstName(data.firstName || "");
        setLastName(data.lastName || "");
        setEmail(data.email || "");
        setAvatarUrl(data.avatarUrl || null);
        if (data.phone) setPhone(data.phone);
      }

      // Fetch linked children
      try {
        const childRes = await api.get('/users/parent/children');
        if (childRes.data && Array.isArray(childRes.data)) {
          setChildrenList(childRes.data);
        } else {
          setChildrenList([
            { id: "ch-1", name: "Alex Student", grade: "10th Grade", school: "Global Academy" }
          ]);
        }
      } catch {
        setChildrenList([
          { id: "ch-1", name: "Alex Student", grade: "10th Grade", school: "Global Academy" }
        ]);
      }
    } catch {
      if (user) {
        setFirstName(user.firstName || "");
        setLastName(user.lastName || "");
        setEmail(user.email || "");
        setAvatarUrl(user.avatarUrl || null);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      await api.patch('/users/me', {
        firstName,
        lastName,
        phone,
      }).catch(async () => {
        return api.put('/profile', { firstName, lastName, mobile: phone });
      });

      setMsg({ type: "success", text: "Parent profile details updated successfully!" });
      if (reload) await reload();
    } catch (err: any) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to update profile." });
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword !== confirmPassword) {
      setMsg({ type: "error", text: "New passwords do not match." });
      return;
    }
    setPasswordSaving(true);
    setMsg(null);
    try {
      await api.put('/users/me/password', { oldPassword: currentPassword, newPassword });
      setMsg({ type: "success", text: "Password changed successfully!" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setMsg({ type: "error", text: err.response?.data?.message || "Failed to change password." });
    } finally {
      setPasswordSaving(false);
    }
  };

  const displayName = `${firstName} ${lastName}`.trim() || user?.name || "Parent User";
  const initials = `${firstName?.[0] || 'P'}${lastName?.[0] || 'U'}`.toUpperCase();

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16 font-sans">
      <BackButton label="Back to Parent Portal" fallbackUrl="/parent" />

      {/* Header Banner */}
      <div className="relative rounded-3xl bg-gradient-to-r from-blue-700 to-indigo-800 p-6 md:p-10 text-white shadow-xl overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={displayName}
              className="w-24 h-24 rounded-full object-cover border-4 border-white/30 shadow-2xl shrink-0"
            />
          ) : (
            <div className="w-24 h-24 rounded-full bg-white/20 border-4 border-white/30 shadow-2xl flex items-center justify-center font-black text-2xl shrink-0">
              {initials}
            </div>
          )}

          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
              <h1 className="text-3xl font-black">{displayName}</h1>
              <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-wider">
                Parent / Guardian
              </span>
            </div>
            <p className="text-sm text-blue-100 flex items-center justify-center md:justify-start gap-2">
              <Mail size={16} /> {email || "parent@lms.com"}
              {phone && (
                <>
                  <span className="opacity-50">•</span>
                  <Phone size={16} /> {phone}
                </>
              )}
            </p>
          </div>

          <div className="flex flex-col gap-2 shrink-0">
            <Link
              href="/parent/settings"
              className="px-5 py-2.5 bg-white text-blue-800 hover:bg-blue-50 font-bold text-xs rounded-xl shadow-md transition-all text-center"
            >
              Parent Settings
            </Link>
          </div>
        </div>
      </div>

      {/* Notification Message */}
      {msg && (
        <div
          className={`p-4 rounded-2xl font-bold text-xs flex items-center gap-2 border ${
            msg.type === "success"
              ? "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300"
              : "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:border-red-800 dark:text-red-300"
          }`}
        >
          {msg.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{msg.text}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-800 gap-4">
        <button
          onClick={() => setActiveTab("overview")}
          className={`pb-3 font-bold text-sm transition-all border-b-2 cursor-pointer ${
            activeTab === "overview"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white"
          }`}
        >
          Overview & Children
        </button>
        <button
          onClick={() => setActiveTab("edit")}
          className={`pb-3 font-bold text-sm transition-all border-b-2 cursor-pointer ${
            activeTab === "edit"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white"
          }`}
        >
          Edit Profile
        </button>
        <button
          onClick={() => setActiveTab("security")}
          className={`pb-3 font-bold text-sm transition-all border-b-2 cursor-pointer ${
            activeTab === "security"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white"
          }`}
        >
          Password & Security
        </button>
      </div>

      {/* TAB CONTENT: 1. OVERVIEW */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-4">
            <h3 className="font-extrabold text-base text-gray-900 dark:text-white flex items-center gap-2">
              <Users size={20} className="text-blue-600" /> Linked Children ({childrenList.length})
            </h3>
            <p className="text-xs text-gray-500">Students monitored under your parent account.</p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {childrenList.map((ch, idx) => (
                <div key={ch.id || idx} className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                      {ch.name?.[0] || 'S'}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-gray-900 dark:text-white">{ch.name}</h4>
                      <p className="text-xs text-gray-500">{ch.grade || "Grade 10"} • {ch.school || "Main Campus"}</p>
                    </div>
                  </div>
                  <Link href="/parent/academics" className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors">
                    <ArrowRight size={16} />
                  </Link>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <Link href="/parent/children" className="text-xs font-bold text-blue-600 hover:underline">
                Manage linked child accounts & enrollments →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: 2. EDIT PROFILE */}
      {activeTab === "edit" && (
        <div className="space-y-6">
          <ProfilePhotoUploader
            user={{ ...user, firstName, lastName, avatarUrl }}
            onAvatarUpdated={async (newUrl) => {
              setAvatarUrl(newUrl);
              if (reload) await reload();
            }}
          />

          <form onSubmit={handleSaveProfile} className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
            <h3 className="font-extrabold text-base text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-800 pb-3 flex items-center gap-2">
              <User size={18} className="text-blue-600" /> Guardian Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-bold">
              <div>
                <label className="text-gray-700 dark:text-gray-300 block mb-1">First Name</label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-gray-700 dark:text-gray-300 block mb-1">Last Name</label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-gray-700 dark:text-gray-300 block mb-1">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-gray-700 dark:text-gray-300 block mb-1">Relationship</label>
                <input
                  type="text"
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveTab("overview")}
                className="px-5 py-2.5 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl text-xs font-bold transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Save size={16} /> {saving ? "Saving Changes..." : "Save Details"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB CONTENT: 3. SECURITY */}
      {activeTab === "security" && (
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
          <div>
            <h3 className="font-extrabold text-base text-gray-900 dark:text-white flex items-center gap-2">
              <ShieldCheck size={20} className="text-emerald-500" /> Guardian Security & Password
            </h3>
            <p className="text-xs text-gray-500 mt-1">Update your password to safeguard access to your children's records.</p>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4 max-w-xl">
            <div className="space-y-1.5 text-xs font-bold">
              <label className="text-gray-700 dark:text-gray-300 block">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-bold">
              <div className="space-y-1.5">
                <label className="text-gray-700 dark:text-gray-300 block">New Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-gray-700 dark:text-gray-300 block">Confirm Password</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={passwordSaving || !currentPassword || !newPassword}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer disabled:opacity-50"
              >
                {passwordSaving ? "Updating Password..." : "Update Password"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
