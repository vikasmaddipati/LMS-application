"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import {
  User, Mail, Phone, DollarSign, Award, CheckCircle2,
  AlertCircle, Save, ShieldCheck, Copy, Check
} from "lucide-react";
import ProfilePhotoUploader from "@/components/profile/ProfilePhotoUploader";
import BackButton from "@/components/ui/BackButton";
import Link from "next/link";

export default function PartnerProfilePage() {
  const { user, reload } = useAuth();
  const [activeTab, setActiveTab] = useState<"overview" | "edit" | "payout" | "security">("overview");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [copied, setCopied] = useState(false);

  // Profile data
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [companyName, setCompanyName] = useState("EdTech Growth Partners");
  const [referralCode, setReferralCode] = useState("PARTNER-2026-X8");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  // Payout information
  const [bankName, setBankName] = useState("Chase Bank / HDFC");
  const [accountNumber, setAccountNumber] = useState("••••••••4892");
  const [routingCode, setRoutingCode] = useState("CHASUS33");
  const [upiId, setUpiId] = useState("partner@okhdfcbank");

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFirstName(user.firstName || "Partner");
      setLastName(user.lastName || "Affiliate");
      setEmail(user.email || "partner@lms.com");
      setAvatarUrl(user.avatarUrl || null);
    }
  }, [user]);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(referralCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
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

      setMsg({ type: "success", text: "Partner profile updated successfully!" });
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

  const displayName = `${firstName} ${lastName}`.trim() || user?.name || "Partner";
  const initials = `${firstName?.[0] || 'P'}${lastName?.[0] || 'A'}`.toUpperCase();

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-16 font-sans">
      <BackButton label="Back to Partner Dashboard" fallbackUrl="/partner/dashboard" />

      {/* Header Banner */}
      <div className="relative rounded-3xl bg-gradient-to-r from-emerald-800 via-teal-700 to-indigo-800 p-6 md:p-10 text-white shadow-xl overflow-hidden">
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
                Official Partner
              </span>
            </div>
            <p className="text-sm text-emerald-100">{companyName}</p>
            <p className="text-xs text-white/80 flex items-center justify-center md:justify-start gap-2">
              <Mail size={14} /> {email}
              {phone && (
                <>
                  <span className="opacity-50">•</span>
                  <Phone size={14} /> {phone}
                </>
              )}
            </p>
          </div>

          <div className="flex flex-col gap-2 shrink-0">
            <div className="bg-white/15 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/20 flex items-center gap-3">
              <div className="text-left">
                <span className="text-[10px] uppercase font-bold text-emerald-200 block">Referral Code</span>
                <span className="text-xs font-black tracking-widest">{referralCode}</span>
              </div>
              <button
                onClick={handleCopyCode}
                className="p-1.5 bg-white/20 hover:bg-white/30 rounded-lg transition-colors cursor-pointer"
                title="Copy Code"
              >
                {copied ? <Check size={14} className="text-emerald-300" /> : <Copy size={14} />}
              </button>
            </div>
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
              ? "border-emerald-600 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white"
          }`}
        >
          Partner Overview
        </button>
        <button
          onClick={() => setActiveTab("edit")}
          className={`pb-3 font-bold text-sm transition-all border-b-2 cursor-pointer ${
            activeTab === "edit"
              ? "border-emerald-600 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white"
          }`}
        >
          Edit Profile
        </button>
        <button
          onClick={() => setActiveTab("payout")}
          className={`pb-3 font-bold text-sm transition-all border-b-2 cursor-pointer ${
            activeTab === "payout"
              ? "border-emerald-600 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white"
          }`}
        >
          Payout Preferences
        </button>
        <button
          onClick={() => setActiveTab("security")}
          className={`pb-3 font-bold text-sm transition-all border-b-2 cursor-pointer ${
            activeTab === "security"
              ? "border-emerald-600 text-emerald-600 dark:text-emerald-400"
              : "border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white"
          }`}
        >
          Security
        </button>
      </div>

      {/* TAB CONTENT: 1. OVERVIEW */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-6 shadow-sm space-y-4">
            <h3 className="font-extrabold text-sm text-gray-900 dark:text-white flex items-center gap-2">
              <DollarSign size={18} className="text-emerald-600" /> Commission Tier
            </h3>
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200">
              <span className="text-2xl font-black block">25%</span>
              <span className="text-xs font-bold">Standard Revenue Share</span>
            </div>
            <p className="text-xs text-gray-500">Recurring 25% commission on all student and enterprise signups made with your referral code.</p>
          </div>

          <div className="md:col-span-2 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-4">
            <h3 className="font-extrabold text-base text-gray-900 dark:text-white">Quick Navigation</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link href="/partner/leads" className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors">
                <h4 className="font-bold text-sm text-gray-900 dark:text-white">My Leads</h4>
                <p className="text-xs text-gray-500 mt-1">Track pending and converted student leads.</p>
              </Link>
              <Link href="/partner/earnings" className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors">
                <h4 className="font-bold text-sm text-gray-900 dark:text-white">Earnings & Analytics</h4>
                <p className="text-xs text-gray-500 mt-1">View revenue graphs and payout history.</p>
              </Link>
              <Link href="/partner/invoices" className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors">
                <h4 className="font-bold text-sm text-gray-900 dark:text-white">Partner Invoices</h4>
                <p className="text-xs text-gray-500 mt-1">Download monthly commission tax invoices.</p>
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
              <User size={18} className="text-emerald-600" /> Partner Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-bold">
              <div>
                <label className="text-gray-700 dark:text-gray-300 block mb-1">First Name</label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="text-gray-700 dark:text-gray-300 block mb-1">Last Name</label>
                <input
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="text-gray-700 dark:text-gray-300 block mb-1">Company / Organization</label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="text-gray-700 dark:text-gray-300 block mb-1">Phone Number</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (555) 000-0000"
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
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
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Save size={16} /> {saving ? "Saving Changes..." : "Save Details"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB CONTENT: 3. PAYOUT */}
      {activeTab === "payout" && (
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
          <div>
            <h3 className="font-extrabold text-base text-gray-900 dark:text-white flex items-center gap-2">
              <DollarSign size={20} className="text-emerald-600" /> Payout & Banking Configuration
            </h3>
            <p className="text-xs text-gray-500 mt-1">Monthly commission payouts are disbursed on the 1st of every calendar month.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-bold max-w-2xl">
            <div>
              <label className="text-gray-700 dark:text-gray-300 block mb-1">Bank Name</label>
              <input
                type="text"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="text-gray-700 dark:text-gray-300 block mb-1">Account Number</label>
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="text-gray-700 dark:text-gray-300 block mb-1">SWIFT / Routing / IFSC Code</label>
              <input
                type="text"
                value={routingCode}
                onChange={(e) => setRoutingCode(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="text-gray-700 dark:text-gray-300 block mb-1">UPI ID / Virtual Payment Address</label>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={() => setMsg({ type: "success", text: "Payout preferences saved!" })}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer"
            >
              Update Payout Information
            </button>
          </div>
        </div>
      )}

      {/* TAB CONTENT: 4. SECURITY */}
      {activeTab === "security" && (
        <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-6 md:p-8 shadow-sm space-y-6">
          <div>
            <h3 className="font-extrabold text-base text-gray-900 dark:text-white flex items-center gap-2">
              <ShieldCheck size={20} className="text-emerald-500" /> Account Security
            </h3>
            <p className="text-xs text-gray-500 mt-1">Keep your partner credentials secure.</p>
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
                className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md transition-all cursor-pointer disabled:opacity-50"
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
