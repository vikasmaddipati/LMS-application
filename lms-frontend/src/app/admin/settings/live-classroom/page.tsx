"use client";

import React, { useState, useEffect } from "react";
import { Settings, ShieldCheck, Clock, Check, Save, RefreshCw, AlertTriangle, Video, Power } from "lucide-react";
import api from "@/lib/api";

export default function AdminLiveClassroomSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [autoTerminationEnabled, setAutoTerminationEnabled] = useState(true);
  const [terminationTimeoutMinutes, setTerminationTimeoutMinutes] = useState<number>(60);
  const [customTimeout, setCustomTimeout] = useState<string>("60");
  const [isCustomTimeout, setIsCustomTimeout] = useState(false);
  const [allowAutomaticRoomClosure, setAllowAutomaticRoomClosure] = useState(true);
  const [allowInstructorExtension, setAllowInstructorExtension] = useState(true);
  const [allowStudentRejoin, setAllowStudentRejoin] = useState(false);
  const [attendanceGracePeriodMinutes, setAttendanceGracePeriodMinutes] = useState(5);
  const [recordingBehaviour, setRecordingBehaviour] = useState("AUTOMATIC");
  const [notificationBehaviour, setNotificationBehaviour] = useState("ALL_USERS");

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await api.get("/live-class/settings");
        if (res.data) {
          setAutoTerminationEnabled(res.data.autoTerminationEnabled ?? true);
          const timeoutVal = res.data.terminationTimeoutMinutes ?? 60;
          if ([15, 30, 45, 60, 90, 120].includes(timeoutVal)) {
            setTerminationTimeoutMinutes(timeoutVal);
            setIsCustomTimeout(false);
          } else {
            setTerminationTimeoutMinutes(timeoutVal);
            setCustomTimeout(String(timeoutVal));
            setIsCustomTimeout(true);
          }
          setAllowAutomaticRoomClosure(res.data.allowAutomaticRoomClosure ?? true);
          setAllowInstructorExtension(res.data.allowInstructorExtension ?? true);
          setAllowStudentRejoin(res.data.allowStudentRejoin ?? false);
          setAttendanceGracePeriodMinutes(res.data.attendanceGracePeriodMinutes ?? 5);
          setRecordingBehaviour(res.data.recordingBehaviour || "AUTOMATIC");
          setNotificationBehaviour(res.data.notificationBehaviour || "ALL_USERS");
        }
      } catch (_) {
        // Fallback default
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedSuccess(false);

    const finalTimeout = isCustomTimeout ? Number(customTimeout) || 60 : terminationTimeoutMinutes;

    try {
      await api.patch("/live-class/settings", {
        autoTerminationEnabled,
        terminationTimeoutMinutes: finalTimeout,
        allowAutomaticRoomClosure,
        allowInstructorExtension,
        allowStudentRejoin,
        attendanceGracePeriodMinutes,
        recordingBehaviour,
        notificationBehaviour,
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 4000);
    } catch (err: any) {
      alert("Failed to save settings: " + (err.response?.data?.message || err.message));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-16 font-sans">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <Video className="text-indigo-600 dark:text-indigo-400" size={32} /> Admin Live Classroom Settings
          </h1>
          <p className="text-gray-500 text-sm mt-1">Configure automatic session termination policies, timeout durations, and LiveKit WebRTC rules.</p>
        </div>

        {savedSuccess && (
          <div className="px-4 py-2 bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-extrabold text-xs rounded-2xl flex items-center gap-2 border border-emerald-300">
            <Check size={16} /> Live Classroom Settings Saved!
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="bg-white dark:bg-gray-800 rounded-3xl p-8 border border-gray-100 dark:border-gray-700 shadow-xl space-y-8">
        
        {/* Automatic Termination Policy */}
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-700 pb-3">
            <div>
              <h3 className="font-extrabold text-base text-gray-900 dark:text-white flex items-center gap-2">
                <Power className="text-red-500" size={20} /> Automatic Session Termination System
              </h3>
              <p className="text-xs text-gray-500">Automatically terminates unstarted scheduled classes and idle empty rooms.</p>
            </div>

            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={autoTerminationEnabled}
                onChange={(e) => setAutoTerminationEnabled(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
          </div>

          {/* Configurable Timeout Selection */}
          <div className="space-y-3 pt-2">
            <label className="text-xs font-black text-gray-700 dark:text-gray-300 block">
              Termination Timeout Period (System Scheduler)
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[15, 30, 45, 60, 90, 120].map((mins) => (
                <button
                  type="button"
                  key={mins}
                  onClick={() => {
                    setTerminationTimeoutMinutes(mins);
                    setIsCustomTimeout(false);
                  }}
                  className={`py-3 px-4 rounded-2xl text-xs font-black transition-all border text-center cursor-pointer ${
                    !isCustomTimeout && terminationTimeoutMinutes === mins
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-md"
                      : "bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {mins} Minutes {mins === 60 && "(Default)"}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setIsCustomTimeout(true)}
                className={`py-3 px-4 rounded-2xl text-xs font-black transition-all border text-center cursor-pointer ${
                  isCustomTimeout
                    ? "bg-indigo-600 text-white border-indigo-600 shadow-md"
                    : "bg-gray-50 dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-100"
                }`}
              >
                Custom Value
              </button>
            </div>

            {isCustomTimeout && (
              <div className="pt-2">
                <label className="text-xs font-extrabold text-gray-600 dark:text-gray-400 block mb-1">Enter Custom Timeout (Minutes)</label>
                <input
                  type="number"
                  min="5"
                  max="480"
                  value={customTimeout}
                  onChange={(e) => setCustomTimeout(e.target.value)}
                  placeholder="e.g. 75"
                  className="w-full max-w-xs px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl text-xs font-bold text-gray-900 dark:text-white"
                />
              </div>
            )}
          </div>
        </div>

        {/* LiveKit Room & Extension Policies */}
        <div className="space-y-4 border-t border-gray-100 dark:border-gray-700 pt-6">
          <h3 className="font-extrabold text-base text-gray-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="text-emerald-500" size={20} /> LiveKit WebRTC & Extension Rules
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-700 cursor-pointer">
              <div>
                <span className="text-xs font-extrabold text-gray-900 dark:text-white block">Allow Automatic Room Closure</span>
                <span className="text-[11px] text-gray-500">Close LiveKit room upon session termination</span>
              </div>
              <input
                type="checkbox"
                checked={allowAutomaticRoomClosure}
                onChange={(e) => setAllowAutomaticRoomClosure(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-700 cursor-pointer">
              <div>
                <span className="text-xs font-extrabold text-gray-900 dark:text-white block">Allow Instructor Extension</span>
                <span className="text-[11px] text-gray-500">Allow instructors to extend live classes by 15-30m</span>
              </div>
              <input
                type="checkbox"
                checked={allowInstructorExtension}
                onChange={(e) => setAllowInstructorExtension(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded"
              />
            </label>

            <label className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-700 cursor-pointer">
              <div>
                <span className="text-xs font-extrabold text-gray-900 dark:text-white block">Allow Student Rejoin</span>
                <span className="text-[11px] text-gray-500">Allow students to rejoin ended classes</span>
              </div>
              <input
                type="checkbox"
                checked={allowStudentRejoin}
                onChange={(e) => setAllowStudentRejoin(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded"
              />
            </label>

            <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl border border-gray-100 dark:border-gray-700 space-y-1">
              <span className="text-xs font-extrabold text-gray-900 dark:text-white block">Attendance Grace Period</span>
              <select
                value={attendanceGracePeriodMinutes}
                onChange={(e) => setAttendanceGracePeriodMinutes(Number(e.target.value))}
                className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl py-1.5 px-3 text-xs font-bold text-gray-900 dark:text-white"
              >
                <option value={5}>5 Minutes</option>
                <option value={10}>10 Minutes</option>
                <option value={15}>15 Minutes</option>
              </select>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="pt-4 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xs rounded-2xl shadow-lg transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Save size={16} /> {saving ? "Saving Configuration..." : "Save Live Classroom Settings"}
          </button>
        </div>

      </form>
    </div>
  );
}
