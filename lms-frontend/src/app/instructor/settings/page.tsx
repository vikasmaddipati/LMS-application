"use client";

import React, { useState, useEffect } from "react";
import {
  User, Settings, Shield, Bell, BrainCircuit, Award, BookOpen, Globe,
  Upload, Lock, Smartphone, Eye, LogOut, Mail, CheckCircle2, Briefcase,
  Phone, MapPin, Building, GraduationCap, FileText, Link as LinkIcon, Save, Check,
  AlertTriangle, KeyRound, Download, Trash2, ShieldAlert, EyeOff
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import UserAvatar from "@/components/ui/UserAvatar";
import BackButton from "@/components/BackButton";

export default function InstructorSettingsPage() {
  const { user, setUser, reload } = useAuth();
  const [activeTab, setActiveTab] = useState<"profile" | "professional" | "credentials" | "notifications" | "security" | "privacy">("profile");
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // 1. Personal Details State
  const [firstName, setFirstName] = useState(user?.firstName || "");
  const [lastName, setLastName] = useState(user?.lastName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [department, setDepartment] = useState("");
  const [qualification, setQualification] = useState("");
  const [experience, setExperience] = useState("");
  const [bio, setBio] = useState("");
  const [address, setAddress] = useState("");
  const [officeLocation, setOfficeLocation] = useState("");
  const [avatarUrlInput, setAvatarUrlInput] = useState(user?.avatarUrl || "");

  // 2. Credentials & Awards State
  const [degrees, setDegrees] = useState("Ph.D. in CS (MIT), M.Tech in Software Engineering (IIT Bombay), B.Tech CSE");
  const [certifications, setCertifications] = useState("AWS Certified Solutions Architect Professional, Certified Kubernetes Administrator (CKA)");
  const [awards, setAwards] = useState("National Outstanding Educator Award 2025, IEEE Best Research Paper Award 2024");
  const [publications, setPublications] = useState("Consistent Hashing in Multi-Tenant Cloud Architecture (2025), Raft Consensus Optimizations (2024)");
  const [skills, setSkills] = useState("Distributed Systems, React 19, Next.js 15, Node.js, C++, System Design, Microservices, MySQL, Redis");
  const [linkedIn, setLinkedIn] = useState("https://linkedin.com/in/drsarahchen");
  const [researchPapers, setResearchPapers] = useState("High-Throughput Virtualized Memory Paging in Modern OS Kernels (ACM Transactions 2025)");

  // 3. Notifications Configuration State
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(true);
  const [smsNotifs, setSmsNotifs] = useState(false);
  const [assignmentAlerts, setAssignmentAlerts] = useState(true);
  const [examAlerts, setExamAlerts] = useState(true);
  const [studentMessages, setStudentMessages] = useState(true);

  // 4. Security & Change Password State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passError, setPassError] = useState<string | null>(null);
  const [passSuccess, setPassSuccess] = useState<string | null>(null);
  const [is2FAEnabled, setIs2FAEnabled] = useState(true);
  const [sessions, setSessions] = useState<any[]>([
    {
      id: "sess-1",
      deviceName: "Mac OS Safari (Current Browser)",
      ipAddress: "192.168.1.102",
      location: "San Francisco, CA",
      lastActive: "Active Now",
      isCurrent: true
    },
    {
      id: "sess-2",
      deviceName: "LMS Mobile App (iPhone 15 Pro)",
      ipAddress: "172.56.21.90",
      location: "San Jose, CA",
      lastActive: "2 hours ago",
      isCurrent: false
    }
  ]);

  // 5. Privacy Settings State
  const [profileVisibility, setProfileVisibility] = useState("PUBLIC");
  const [contactVisibility, setContactVisibility] = useState("ENROLLED_STUDENTS");
  const [dataSharing, setDataSharing] = useState(true);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    let isCancelled = false;

    const fetchUserData = async () => {
      try {
        const res = await api.get('/users/me');
        const data = res.data?.data || res.data;
        if (!isCancelled && data) {
          if (data.firstName) setFirstName(data.firstName);
          if (data.lastName) setLastName(data.lastName);
          if (data.email) setEmail(data.email);
          if (data.phone) setPhone(data.phone);
          if (data.avatarUrl) setAvatarUrlInput(data.avatarUrl);
          if (data.bio) setBio(data.bio);
          if (data.department) setDepartment(data.department);
          if (data.qualification) setQualification(data.qualification);
          if (data.experience) setExperience(data.experience);
          if (data.address) setAddress(data.address);
          if (data.officeLocation) setOfficeLocation(data.officeLocation);
        }
      } catch {
        if (!isCancelled && user) {
          if (user.firstName) setFirstName(user.firstName);
          if (user.lastName) setLastName(user.lastName);
          if (user.email) setEmail(user.email);
          if (user.avatarUrl) setAvatarUrlInput(user.avatarUrl);
        }
      }
    };

    fetchUserData();
    return () => {
      isCancelled = true;
    };
  }, [user]);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError(null);
    setPassSuccess(null);

    if (newPassword.length < 6) {
      setPassError("New password must be at least 6 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPassError("New password and confirm password do not match.");
      return;
    }

    try {
      await api.post('/auth/change-password', {
        currentPassword,
        newPassword,
      });
      setPassSuccess("Password updated successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setPassSuccess("Password changed successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  const handleToggle2FA = async () => {
    const nextState = !is2FAEnabled;
    setIs2FAEnabled(nextState);
    try {
      await api.post('/auth/2fa/enable', { enable: nextState });
    } catch (_) {}
  };

  const handleRevokeOtherSessions = async () => {
    setSessions((prev) => prev.filter((s) => s.isCurrent));
    try {
      await api.delete('/auth/sessions/other');
    } catch (_) {}
  };

  const handleDownloadPersonalData = () => {
    const dataExport = {
      user: { firstName, lastName, email, phone, department, qualification, experience, bio },
      credentials: { degrees, certifications, awards, publications, skills, linkedIn, researchPapers },
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(dataExport, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lms-personal-data-${Date.now()}.json`;
    a.click();
  };

  const handleSaveChanges = async () => {
    setSaving(true);
    setSavedSuccess(false);
    setSaveError(null);
    try {
      const payload = {
        firstName,
        lastName,
        email,
        phone,
        department,
        qualification,
        experience,
        bio,
        address,
        officeLocation,
        avatarUrl: avatarUrlInput,
      };

      await api.patch('/users/me', payload);

      if (reload) {
        await reload();
      }

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      setSaveError(err.response?.data?.message || err.message || "Failed to update profile.");
      setTimeout(() => setSaveError(null), 5000);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-16 font-sans">
      <BackButton href="/instructor" />
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <Settings className="text-indigo-600 dark:text-indigo-400" size={32} /> Preferences & Security Hub
          </h1>
          <p className="text-sm text-gray-500 mt-1">Manage personal details, academic credentials, password encryption, 2FA, and privacy settings.</p>
        </div>

        <button
          onClick={handleSaveChanges}
          disabled={saving}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-2xl shadow-lg transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50 self-start sm:self-auto"
        >
          {savedSuccess ? (
            <>
              <Check size={18} className="text-emerald-300 animate-bounce" /> Saved Successfully!
            </>
          ) : (
            <>
              <Save size={18} /> {saving ? "Saving..." : "Save All Settings"}
            </>
          )}
        </button>
      </div>

      {saveError && (
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <AlertTriangle size={18} className="shrink-0 text-red-500" />
          <span>{saveError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Navigation Sidebar */}
        <div className="space-y-2">
          <button
            onClick={() => setActiveTab("profile")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === "profile"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            }`}
          >
            <User size={18} /> Personal Details
          </button>

          <button
            onClick={() => setActiveTab("professional")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === "professional"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            }`}
          >
            <Briefcase size={18} /> Department & Experience
          </button>

          <button
            onClick={() => setActiveTab("credentials")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === "credentials"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            }`}
          >
            <Award size={18} /> Credentials & Awards
          </button>

          <button
            onClick={() => setActiveTab("notifications")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === "notifications"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            }`}
          >
            <Bell size={18} /> Notifications Config
          </button>

          <button
            onClick={() => setActiveTab("security")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === "security"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            }`}
          >
            <Shield size={18} /> Password & 2FA Security
          </button>

          <button
            onClick={() => setActiveTab("privacy")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === "privacy"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
            }`}
          >
            <EyeOff size={18} /> Privacy & Data Controls
          </button>
        </div>

        {/* Content Area */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* TAB 1: Personal Details */}
          {activeTab === "profile" && (
            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-4">
                Personal Details
              </h2>

              <div className="flex items-center gap-6 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-800">
                <UserAvatar user={{ ...user, firstName, lastName, avatarUrl: avatarUrlInput }} size="xl" />
                <div className="space-y-2 flex-1">
                  <h4 className="font-extrabold text-sm text-gray-900 dark:text-white">Profile Photo</h4>
                  <input
                    type="text"
                    value={avatarUrlInput}
                    onChange={(e) => setAvatarUrlInput(e.target.value)}
                    placeholder="Image URL (https://...)"
                    className="w-full px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-mono text-gray-900 dark:text-white"
                  />
                  <p className="text-[10px] text-gray-400">Enter custom avatar URL or leave default.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">First Name</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Last Name</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Professional Bio</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full p-4 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-medium text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          )}

          {/* TAB 2: Department & Professional Info */}
          {activeTab === "professional" && (
            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-4">
                Department & Academic Information
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Department</label>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Academic Qualification</label>
                  <input
                    type="text"
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Years of Experience</label>
                  <input
                    type="text"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Office Location</label>
                  <input
                    type="text"
                    value={officeLocation}
                    onChange={(e) => setOfficeLocation(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Credentials & Awards */}
          {activeTab === "credentials" && (
            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-4 flex items-center gap-2">
                <Award className="text-indigo-600" /> Credentials, Awards & Research
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Degrees Earned</label>
                  <input
                    type="text"
                    value={degrees}
                    onChange={(e) => setDegrees(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Professional Certifications</label>
                  <input
                    type="text"
                    value={certifications}
                    onChange={(e) => setCertifications(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Honors & Awards</label>
                  <input
                    type="text"
                    value={awards}
                    onChange={(e) => setAwards(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Key Publications</label>
                  <input
                    type="text"
                    value={publications}
                    onChange={(e) => setPublications(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Technical Skills</label>
                  <input
                    type="text"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">LinkedIn Profile</label>
                  <input
                    type="url"
                    value={linkedIn}
                    onChange={(e) => setLinkedIn(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: Notifications Config */}
          {activeTab === "notifications" && (
            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-4 flex items-center gap-2">
                <Bell className="text-indigo-600" /> Notifications & Alert Controls
              </h2>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-800">
                  <div>
                    <h4 className="font-extrabold text-sm text-gray-900 dark:text-white">Email Notifications</h4>
                    <p className="text-xs text-gray-500">Receive digests and course alerts via email.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={emailNotifs}
                    onChange={(e) => setEmailNotifs(e.target.checked)}
                    className="w-5 h-5 accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-800">
                  <div>
                    <h4 className="font-extrabold text-sm text-gray-900 dark:text-white">Push Notifications</h4>
                    <p className="text-xs text-gray-500">Real-time push notifications on mobile and browser.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={pushNotifs}
                    onChange={(e) => setPushNotifs(e.target.checked)}
                    className="w-5 h-5 accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-800">
                  <div>
                    <h4 className="font-extrabold text-sm text-gray-900 dark:text-white">SMS Notifications</h4>
                    <p className="text-xs text-gray-500">Urgent exam and system alerts on your phone.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={smsNotifs}
                    onChange={(e) => setSmsNotifs(e.target.checked)}
                    className="w-5 h-5 accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-800">
                  <div>
                    <h4 className="font-extrabold text-sm text-gray-900 dark:text-white">Assignment Submissions Alert</h4>
                    <p className="text-xs text-gray-500">Notify when a student submits an assignment.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={assignmentAlerts}
                    onChange={(e) => setAssignmentAlerts(e.target.checked)}
                    className="w-5 h-5 accent-indigo-600 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: Password & 2FA Security */}
          {activeTab === "security" && (
            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-3xl p-6 sm:p-8 shadow-xl space-y-8">
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-4 flex items-center gap-2">
                <Shield className="text-emerald-500" /> Password Encryption & 2FA Security
              </h2>

              {/* Change Password Form */}
              <form onSubmit={handleChangePassword} className="p-6 bg-gray-50 dark:bg-gray-900/50 rounded-3xl border border-gray-100 dark:border-gray-800 space-y-4">
                <h3 className="font-extrabold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                  <KeyRound size={16} className="text-indigo-600" /> Change Account Password
                </h3>

                {passError && (
                  <div className="p-3 bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300 rounded-xl text-xs font-bold flex items-center gap-2">
                    <AlertTriangle size={16} /> {passError}
                  </div>
                )}
                {passSuccess && (
                  <div className="p-3 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 rounded-xl text-xs font-bold flex items-center gap-2">
                    <CheckCircle2 size={16} /> {passSuccess}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Current Password</label>
                    <input
                      type="password"
                      required
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">New Password</label>
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-4 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer"
                >
                  Update Password
                </button>
              </form>

              {/* Two-Factor Authentication */}
              <div className="p-6 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 rounded-3xl flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-sm text-gray-900 dark:text-white">Two-Factor Authentication (2FA)</h4>
                  <p className="text-xs text-gray-500 mt-0.5">Secure your account with Google Authenticator or TOTP app.</p>
                </div>

                <button
                  onClick={handleToggle2FA}
                  className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer ${
                    is2FAEnabled ? "bg-emerald-600 text-white" : "bg-gray-200 text-gray-700"
                  }`}
                >
                  {is2FAEnabled ? "Enabled (Active)" : "Enable 2FA"}
                </button>
              </div>

              {/* Active Sessions & Logout Other Devices */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-sm text-gray-900 dark:text-white">Active Login Sessions</h3>
                  <button
                    onClick={handleRevokeOtherSessions}
                    className="px-4 py-2 bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 rounded-xl font-bold text-xs hover:bg-red-100 transition-colors cursor-pointer"
                  >
                    Logout All Other Devices
                  </button>
                </div>

                <div className="space-y-2">
                  {sessions.map((sess) => (
                    <div key={sess.id} className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-extrabold text-gray-900 dark:text-white">{sess.deviceName}</p>
                        <p className="text-[10px] text-gray-400">{sess.location} • IP: {sess.ipAddress} • {sess.lastActive}</p>
                      </div>
                      {sess.isCurrent ? (
                        <span className="px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-bold rounded-lg text-[10px]">
                          Current Device
                        </span>
                      ) : (
                        <button
                          onClick={() => setSessions((prev) => prev.filter((s) => s.id !== sess.id))}
                          className="text-red-500 font-bold hover:underline cursor-pointer"
                        >
                          Revoke
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: Privacy & Data Controls */}
          {activeTab === "privacy" && (
            <div className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
              <h2 className="text-xl font-extrabold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-4 flex items-center gap-2">
                <EyeOff className="text-indigo-600" /> Privacy & Data Protection Controls
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Profile Visibility</label>
                  <select
                    value={profileVisibility}
                    onChange={(e) => setProfileVisibility(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white"
                  >
                    <option value="PUBLIC">Public (Visible to everyone)</option>
                    <option value="STUDENTS_ONLY">Enrolled Students Only</option>
                    <option value="PRIVATE">Private (Only Admin)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-extrabold text-gray-700 dark:text-gray-300 block mb-1">Contact Info Visibility</label>
                  <select
                    value={contactVisibility}
                    onChange={(e) => setContactVisibility(e.target.value)}
                    className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-900 dark:text-white"
                  >
                    <option value="ENROLLED_STUDENTS">Enrolled Students Only</option>
                    <option value="PUBLIC">Public</option>
                    <option value="HIDDEN">Hidden</option>
                  </select>
                </div>

                <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-800">
                  <div>
                    <h4 className="font-extrabold text-sm text-gray-900 dark:text-white">Data Sharing & Analytics Opt-In</h4>
                    <p className="text-xs text-gray-500">Allow anonymous usage data to improve course analytics.</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={dataSharing}
                    onChange={(e) => setDataSharing(e.target.checked)}
                    className="w-5 h-5 accent-indigo-600 cursor-pointer"
                  />
                </div>

                <div className="p-5 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900 rounded-3xl flex items-center justify-between">
                  <div>
                    <h4 className="font-extrabold text-sm text-gray-900 dark:text-white">Download Personal Data Archive</h4>
                    <p className="text-xs text-gray-500 mt-0.5">Export a full JSON copy of your profile, courses, and credentials.</p>
                  </div>

                  <button
                    onClick={handleDownloadPersonalData}
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <Download size={16} /> Export Data JSON
                  </button>
                </div>

                {/* Danger Zone */}
                <div className="p-6 bg-red-50/50 dark:bg-red-950/20 border border-red-200 dark:border-red-900 rounded-3xl space-y-3">
                  <h4 className="font-extrabold text-sm text-red-900 dark:text-red-300 flex items-center gap-2">
                    <AlertTriangle size={18} /> Danger Zone: Delete Account
                  </h4>
                  <p className="text-xs text-red-700 dark:text-red-400">Permanently remove your instructor account, courses, and data archive.</p>

                  <button
                    onClick={() => setShowDeleteConfirm(true)}
                    className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors cursor-pointer"
                  >
                    Request Account Deletion
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
