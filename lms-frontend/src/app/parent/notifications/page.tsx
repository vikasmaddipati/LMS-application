"use client";

import React, { useState, useEffect } from "react";
import BackButton from "@/components/ui/BackButton";
import api from "@/lib/api";
import { 
  Bell, CheckCircle2, Clock, Filter, AlertCircle, 
  Settings, CheckCheck, RefreshCw 
} from "lucide-react";

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
  childName?: string;
}

export default function ParentNotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [filter, setFilter] = useState<"all" | "unread" | "attendance" | "academic">("all");
  const [isLoading, setIsLoading] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [preferences, setPreferences] = useState({
    attendanceAlerts: true,
    examGrades: true,
    billingReminders: true,
    dailyDigest: false,
  });

  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const res = await api.get("/users/parent/notifications");
      if (Array.isArray(res.data)) {
        setNotifications(res.data);
      }
    } catch (err) {
      console.error("Failed to load parent notifications", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`).catch(() => {});
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch {
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.post("/notifications/read-all").catch(() => {});
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    } catch {
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    }
  };

  const filteredNotifications = notifications.filter(n => {
    if (filter === "unread") return !n.isRead;
    if (filter === "attendance") return n.type.toLowerCase().includes("attendance");
    if (filter === "academic") return n.type.toLowerCase().includes("academic") || n.type.toLowerCase().includes("grade");
    return true;
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BackButton fallbackUrl="/parent" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <Bell className="text-blue-600" /> Notifications & Alerts
            </h1>
            <p className="text-sm text-gray-500">
              Live updates regarding your child's attendance, academics, and school activities
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setSettingsOpen(true)}
            className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition shadow-sm"
          >
            <Settings size={16} /> Preferences
          </button>
          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl hover:bg-blue-100 transition shadow-sm"
            >
              <CheckCheck size={16} /> Mark all read ({unreadCount})
            </button>
          )}
          <button
            onClick={fetchNotifications}
            className="p-2 text-gray-500 hover:text-gray-900 dark:hover:text-white bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl transition shadow-sm"
            title="Refresh"
          >
            <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-800 pb-3">
        <button
          onClick={() => setFilter("all")}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            filter === "all"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
          }`}
        >
          All ({notifications.length})
        </button>
        <button
          onClick={() => setFilter("unread")}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            filter === "unread"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
          }`}
        >
          Unread ({unreadCount})
        </button>
        <button
          onClick={() => setFilter("attendance")}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            filter === "attendance"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
          }`}
        >
          Attendance
        </button>
        <button
          onClick={() => setFilter("academic")}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${
            filter === "academic"
              ? "bg-blue-600 text-white shadow-sm"
              : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
          }`}
        >
          Academic
        </button>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="py-12 text-center text-gray-500">Loading notifications...</div>
        ) : filteredNotifications.length === 0 ? (
          <div className="py-16 text-center bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl">
            <CheckCircle2 size={48} className="mx-auto text-green-500 mb-3" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">All caught up!</h3>
            <p className="text-sm text-gray-500">No notifications match this filter.</p>
          </div>
        ) : (
          filteredNotifications.map((notif) => (
            <div
              key={notif.id}
              onClick={() => markAsRead(notif.id)}
              className={`p-5 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                notif.isRead
                  ? "bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 opacity-80"
                  : "bg-blue-50/60 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/50 shadow-sm"
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`p-2.5 rounded-xl mt-0.5 shrink-0 ${
                    notif.type.includes("ATTENDANCE")
                      ? "bg-orange-100 dark:bg-orange-900/30 text-orange-600"
                      : notif.type.includes("ACADEMIC") || notif.type.includes("GRADE")
                      ? "bg-green-100 dark:bg-green-900/30 text-green-600"
                      : "bg-blue-100 dark:bg-blue-900/30 text-blue-600"
                  }`}
                >
                  {notif.type.includes("ATTENDANCE") ? (
                    <Clock size={18} />
                  ) : notif.type.includes("ACADEMIC") ? (
                    <CheckCircle2 size={18} />
                  ) : (
                    <Bell size={18} />
                  )}
                </div>

                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-bold text-gray-900 dark:text-white text-base">
                      {notif.title}
                    </h3>
                    {notif.childName && (
                      <span className="px-2 py-0.5 text-xs font-semibold rounded-md bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                        {notif.childName}
                      </span>
                    )}
                    {!notif.isRead && (
                      <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 leading-relaxed">
                    {notif.message}
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    {new Date(notif.createdAt).toLocaleString([], {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>
              </div>

              {!notif.isRead && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    markAsRead(notif.id);
                  }}
                  className="text-xs font-semibold text-blue-600 hover:underline shrink-0"
                >
                  Mark read
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Preferences Modal */}
      {settingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-5">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              Notification Preferences
            </h3>
            <p className="text-sm text-gray-500">
              Customize real-time push and email alerts for your child's activities.
            </p>

            <div className="space-y-3">
              <label className="flex items-center justify-between p-3 rounded-xl border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer">
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">Attendance Alerts</p>
                  <p className="text-xs text-gray-500">Instant notification when session is missed</p>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.attendanceAlerts}
                  onChange={(e) => setPreferences({ ...preferences, attendanceAlerts: e.target.checked })}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer">
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">Exam & Grade Reports</p>
                  <p className="text-xs text-gray-500">Alerts when exam marks and teacher reviews publish</p>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.examGrades}
                  onChange={(e) => setPreferences({ ...preferences, examGrades: e.target.checked })}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer">
                <div>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">Fee Due & Billing</p>
                  <p className="text-xs text-gray-500">Receipts and upcoming payment schedules</p>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.billingReminders}
                  onChange={(e) => setPreferences({ ...preferences, billingReminders: e.target.checked })}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
                />
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={() => setSettingsOpen(false)}
                className="px-4 py-2 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
