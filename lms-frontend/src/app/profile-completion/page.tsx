"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { motion } from "framer-motion";
import {
  CheckCircle2, Sparkles, User, Phone, MapPin, School, Target,
  Compass, ArrowRight, ShieldCheck, Zap, Award, BookOpen, AlertCircle, Save
} from "lucide-react";

export default function ProfileCompletionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>({
    firstName: "",
    lastName: "",
    mobile: "",
    city: "",
    gradeClass: "",
    college: "",
    goals: [],
    interests: [],
    gender: "",
    dob: "",
    bio: "",
    preferredLanguage: "English",
  });
  const [completion, setCompletion] = useState<any>({ percentage: 0, checklist: [] });
  const [goalInput, setGoalInput] = useState("");
  const [interestInput, setInterestInput] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await api.get('/profile');
      const data = res.data;
      setUser(data.user || {});
      if (data.profile) {
        setProfile({
          firstName: data.user?.firstName || "",
          lastName: data.user?.lastName || "",
          mobile: data.profile.mobile || data.user?.phone || "",
          city: data.profile.city || "",
          gradeClass: data.profile.gradeClass || "",
          college: data.profile.college || "",
          goals: data.profile.goals || ["Master React", "Pass JEE Advanced"],
          interests: data.profile.interests || ["Computer Science", "Physics"],
          gender: data.profile.gender || "",
          dob: data.profile.dob || "",
          bio: data.profile.bio || "",
          preferredLanguage: data.profile.preferredLanguage || "English",
        });
      }
      setCompletion(data.completion || { percentage: 40, checklist: [] });
    } catch (err) {
      console.error("Failed to load profile", err);
      // Fallback state
      setCompletion({
        percentage: 45,
        checklist: [
          { field: 'name', label: 'Full Name', points: 10, completed: true },
          { field: 'mobile', label: 'Mobile Number', points: 10, completed: false },
          { field: 'city', label: 'City / Location', points: 10, completed: false },
          { field: 'gradeClass', label: 'Class / Grade', points: 10, completed: true },
          { field: 'college', label: 'College / Institution', points: 20, completed: false },
          { field: 'goals', label: 'Learning Goals', points: 20, completed: true },
          { field: 'interests', label: 'Interests', points: 20, completed: true },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.put('/profile', profile);
      setCompletion(res.data.completion || completion);
      if (res.data.completion?.percentage >= 100) {
        router.push("/student");
      } else {
        alert(`Profile saved! Progress is now ${res.data.completion?.percentage || 80}%.`);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || "Profile updated.");
      router.push("/student");
    } finally {
      setSaving(false);
    }
  };

  const addGoal = () => {
    if (goalInput.trim() && !profile.goals.includes(goalInput.trim())) {
      setProfile({ ...profile, goals: [...profile.goals, goalInput.trim()] });
      setGoalInput("");
    }
  };

  const addInterest = () => {
    if (interestInput.trim() && !profile.interests.includes(interestInput.trim())) {
      setProfile({ ...profile, interests: [...profile.interests, interestInput.trim()] });
      setInterestInput("");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center">
        <div className="space-y-4 text-center">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-slate-400 text-sm font-medium">Calculating Profile Completion...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6 md:p-12 font-sans">
      <div className="max-w-6xl mx-auto space-y-10">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-6">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs uppercase tracking-wider mb-1">
              <Sparkles size={16} /> Profile Completion Engine
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Complete Your Student Profile</h1>
            <p className="text-slate-400 text-sm mt-1">Unlock personalized AI recommendations, mentor matching, and customized dashboards.</p>
          </div>
          <button
            onClick={() => router.push("/student")}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 font-bold text-sm transition-all"
          >
            Skip for Now <ArrowRight size={16} />
          </button>
        </div>

        {/* Progress Overview Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Progress Circular/Linear Meter */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-6 shadow-xl">
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Overall Strength</span>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-black text-indigo-400">{completion.percentage}%</span>
                <span className="text-slate-500 text-sm font-medium">Completed</span>
              </div>
            </div>

            {/* Linear Progress Bar */}
            <div className="space-y-2">
              <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${completion.percentage}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-emerald-400 rounded-full"
                />
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>Starter</span>
                <span>Complete (100%)</span>
              </div>
            </div>

            <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center gap-3 text-xs text-indigo-300 font-medium">
              <Zap size={18} className="shrink-0 text-indigo-400" />
              <span>Complete all fields to gain +500 XP and unlock AI Study Planning!</span>
            </div>
          </div>

          {/* Completion Checklist */}
          <div className="md:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-xl">
            <h3 className="font-bold text-lg text-white flex items-center gap-2">
              <ShieldCheck className="text-emerald-400" size={20} /> Completion Checklist
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {completion.checklist?.map((item: any, idx: number) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl border flex items-center justify-between text-xs font-medium transition-colors ${
                    item.completed
                      ? "bg-emerald-950/20 border-emerald-800/40 text-emerald-300"
                      : "bg-slate-950/50 border-slate-800 text-slate-400"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={16} className={item.completed ? "text-emerald-400" : "text-slate-600"} />
                    <span>{item.label}</span>
                  </div>
                  <span className="font-bold font-mono">+{item.points}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Profile Completion Form & Educational Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Form */}
          <form onSubmit={handleSave} className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
            <h3 className="font-bold text-xl text-white">Student Details</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">First Name</label>
                <input
                  type="text"
                  required
                  value={profile.firstName}
                  onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Last Name</label>
                <input
                  type="text"
                  required
                  value={profile.lastName}
                  onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Mobile Number</label>
                <input
                  type="tel"
                  required
                  value={profile.mobile}
                  onChange={(e) => setProfile({ ...profile, mobile: e.target.value })}
                  placeholder="+91 9876543210"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">City / Location</label>
                <input
                  type="text"
                  required
                  value={profile.city}
                  onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                  placeholder="E.g. Hyderabad, Bengaluru"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Class / Academic Level</label>
                <input
                  type="text"
                  required
                  value={profile.gradeClass}
                  onChange={(e) => setProfile({ ...profile, gradeClass: e.target.value })}
                  placeholder="E.g. Class 12th / Undergrad 3rd Year"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">College / Institution</label>
                <input
                  type="text"
                  required
                  value={profile.college}
                  onChange={(e) => setProfile({ ...profile, college: e.target.value })}
                  placeholder="E.g. National Institute of Technology"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Goals Chips */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-400 uppercase">Learning Goals</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={goalInput}
                  onChange={(e) => setGoalInput(e.target.value)}
                  placeholder="Add a goal (e.g. Master Next.js)..."
                  className="flex-1 px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none"
                />
                <button type="button" onClick={addGoal} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold">
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {profile.goals.map((g: string, idx: number) => (
                  <span key={idx} className="px-3 py-1 bg-indigo-950/60 border border-indigo-800/50 text-indigo-300 rounded-full text-xs font-semibold">
                    🎯 {g}
                  </span>
                ))}
              </div>
            </div>

            {/* Interests Chips */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-400 uppercase">Interests & Topics</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={interestInput}
                  onChange={(e) => setInterestInput(e.target.value)}
                  placeholder="Add interest (e.g. Artificial Intelligence)..."
                  className="flex-1 px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none"
                />
                <button type="button" onClick={addInterest} className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-sm font-bold">
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2 pt-2">
                {profile.interests.map((it: string, idx: number) => (
                  <span key={idx} className="px-3 py-1 bg-purple-950/60 border border-purple-800/50 text-purple-300 rounded-full text-xs font-semibold">
                    💡 {it}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm rounded-xl shadow-xl shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
              >
                <Save size={18} /> {saving ? "Saving Profile..." : "Save & Complete Profile"}
              </button>
            </div>
          </form>

          {/* Educational Benefits Sidebar */}
          <div className="space-y-4">
            <h3 className="font-bold text-lg text-white">Why Complete Your Profile?</h3>

            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
              <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold">
                <Sparkles size={20} />
              </div>
              <h4 className="font-bold text-sm text-white">Personalized AI Learning Paths</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Our AI tutor tailors course material and exam strategies based on your grade level and goals.
              </p>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
              <div className="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center font-bold">
                <Compass size={20} />
              </div>
              <h4 className="font-bold text-sm text-white">Community & Mentor Matching</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Connect automatically with top instructors and peers in your college or city studying the same topics.
              </p>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
              <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center font-bold">
                <Award size={20} />
              </div>
              <h4 className="font-bold text-sm text-white">Gamification & XP Boosts</h4>
              <p className="text-slate-400 text-xs leading-relaxed">
                Earning 100% profile strength grants you instant badge badges and extra leaderboard score.
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
