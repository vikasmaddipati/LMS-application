"use client";

import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import BackButton from "@/components/ui/BackButton";
import {
  Bell,
  ShieldCheck,
  FileText,
  CheckCircle2,
  MessageSquare,
  Video,
  Settings,
  X,
  Clock,
  Sparkles,
} from "lucide-react";

export default function NotificationsPage() {
  const [activeTab, setActiveTab] = useState("all");
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPreferences, setShowPreferences] = useState(false);
  const [preferences, setPreferences] = useState<any>({
    email: true,
    push: true,
    liveClass: true,
    assignment: true,
    test: true,
    community: true,
    marketing: false,
  });
  const [savingPrefs, setSavingPrefs] = useState(false);

  useEffect(() => {
    fetchNotifications();
    fetchPreferences();
  }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get("/notifications?limit=50");
      const list = res.data?.items || res.data?.data || res.data || [];
      setNotifications(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Failed to load notifications", err);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchPreferences = async () => {
    try {
      const res = await api.get("/notifications/preferences");
      if (res.data) {
        setPreferences((prev: any) => ({ ...prev, ...res.data }));
      }
    } catch (err) {
      console.warn("Failed to load preferences", err);
    }
  };

  const handleSavePreferences = async () => {
    setSavingPrefs(true);
    try {
      await api.patch("/notifications/preferences", preferences);
      setShowPreferences(false);
    } catch (err) {
      console.error("Failed to save preferences", err);
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err) {
      console.error("Failed to mark all as read", err);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch (err) {
      console.error("Failed to mark notification as read", err);
    }
  };

  const filteredNotifications = notifications.filter((notif) => {
    if (activeTab === "unread") {
      return !notif.isRead;
    }
    if (activeTab === "grades") {
      const t = (notif.type || "").toUpperCase();
      return (
        t.includes("GRADE") ||
        t.includes("ASSIGNMENT") ||
        t.includes("TEST") ||
        t.includes("EXAM")
      );
    }
    if (activeTab === "system") {
      const t = (notif.type || "").toUpperCase();
      return (
        t.includes("SYSTEM") ||
        t.includes("MAINTENANCE") ||
        t.includes("SECURITY")
      );
    }
    return true;
  });

  const getIconForType = (type?: string) => {
    const t = (type || "").toUpperCase();
    if (t.includes("LIVE")) {
      return {
        icon: <Video size={20} className="text-blue-600" />,
        bg: "bg-blue-100 dark:bg-blue-900/30",
      };
    }
    if (t.includes("GRADE") || t.includes("EXAM")) {
      return {
        icon: <CheckCircle2 size={20} className="text-green-600" />,
        bg: "bg-green-100 dark:bg-green-900/30",
      };
    }
    if (t.includes("ASSIGNMENT")) {
      return {
        icon: <FileText size={20} className="text-amber-600" />,
        bg: "bg-amber-100 dark:bg-amber-900/30",
      };
    }
    if (t.includes("COMMUNITY") || t.includes("CHAT")) {
      return {
        icon: <MessageSquare size={20} className="text-purple-600" />,
        bg: "bg-purple-100 dark:bg-purple-900/30",
      };
    }
    if (t.includes("SYSTEM")) {
      return {
        icon: <ShieldCheck size={20} className="text-red-600" />,
        bg: "bg-red-100 dark:bg-red-900/30",
      };
    }
    return {
      icon: <Bell size={20} className="text-indigo-600" />,
      bg: "bg-indigo-100 dark:bg-indigo-900/30",
    };
  };

  const formatTimestamp = (dateStr?: string) => {
    if (!dateStr) return "Recently";
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString([], {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "Recently";
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12 font-sans">
      <div className="flex items-center justify-between">
        <BackButton label="Back to Dashboard" fallbackUrl="/student" />
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
            Notifications
          </h1>
          <p className="text-gray-500 text-sm">
            Stay updated on your live classes, assessments, and announcements.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowPreferences(true)}
          className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm"
        >
          <Settings size={16} /> Preferences
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm overflow-hidden">
        <div className="flex justify-between items-center px-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex space-x-6">
            {["All", "Unread", "Grades", "System"].map((tab) => {
              const tabKey = tab.toLowerCase();
              const unreadBadge =
                tabKey === "unread"
                  ? notifications.filter((n) => !n.isRead).length
                  : null;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tabKey)}
                  className={`py-4 text-xs font-bold border-b-2 transition-colors flex items-center gap-2 ${
                    activeTab === tabKey
                      ? "border-indigo-600 text-indigo-600 dark:text-indigo-400"
                      : "border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  <span>{tab}</span>
                  {unreadBadge !== null && unreadBadge > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-indigo-600 text-white font-extrabold">
                      {unreadBadge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleMarkAllAsRead}
            className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Mark all as read
          </button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-gray-500">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
            <p className="text-xs font-bold">Loading real-time notifications...</p>
          </div>
        ) : filteredNotifications.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <Bell size={36} className="mx-auto text-gray-400 mb-3 opacity-50" />
            <p className="text-sm font-bold text-gray-700 dark:text-gray-300">
              No notifications found in this view
            </p>
            <p className="text-xs text-gray-400 mt-1">
              You are all caught up! Updates from instructors and classes will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-gray-800">
            {filteredNotifications.map((notif) => {
              const isUnread = !notif.isRead;
              const { icon, bg } = getIconForType(notif.type);
              return (
                <div
                  key={notif.id}
                  onClick={() => isUnread && handleMarkAsRead(notif.id)}
                  className={`p-5 flex gap-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer ${
                    isUnread
                      ? "bg-indigo-50/40 dark:bg-indigo-950/20"
                      : ""
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${bg}`}
                  >
                    {icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <h3
                        className={`text-sm ${
                          isUnread
                            ? "font-extrabold text-gray-900 dark:text-white"
                            : "font-medium text-gray-800 dark:text-gray-200"
                        }`}
                      >
                        {notif.title}
                      </h3>
                      <span className="text-[11px] font-bold text-gray-400">
                        {formatTimestamp(notif.createdAt)}
                      </span>
                    </div>
                    <p
                      className={`text-xs ${
                        isUnread
                          ? "font-medium text-gray-700 dark:text-gray-300"
                          : "text-gray-500"
                      }`}
                    >
                      {notif.message}
                    </p>
                  </div>
                  {isUnread && (
                    <div className="w-2.5 h-2.5 rounded-full bg-indigo-600 mt-2 shrink-0"></div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Preferences Modal */}
      {showPreferences && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 w-full max-w-md shadow-2xl border border-gray-200 dark:border-gray-700 space-y-6">
            <div className="flex justify-between items-center border-b pb-3 dark:border-gray-700">
              <div className="flex items-center gap-2">
                <Settings size={20} className="text-indigo-600" />
                <h2 className="text-lg font-extrabold text-gray-900 dark:text-white">
                  Notification Preferences
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowPreferences(false)}
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-400"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <p className="text-gray-500">
                Choose the communication channels and notification categories you wish to receive.
              </p>

              <div className="space-y-3">
                {[
                  { key: "liveClass", label: "Live Class Reminders & Broadcasts" },
                  { key: "assignment", label: "Assignments & Deadline Alerts" },
                  { key: "test", label: "Examination & Quiz Updates" },
                  { key: "community", label: "Community & Discussion Replies" },
                  { key: "email", label: "Email Notifications" },
                  { key: "push", label: "Browser & Mobile Push Notifications" },
                  { key: "marketing", label: "Special Offers & Marketing Updates" },
                ].map((item) => (
                  <label
                    key={item.key}
                    className="flex items-center justify-between p-3 rounded-xl border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer"
                  >
                    <span className="font-bold text-gray-800 dark:text-gray-200">
                      {item.label}
                    </span>
                    <input
                      type="checkbox"
                      checked={!!preferences[item.key]}
                      onChange={(e) =>
                        setPreferences({
                          ...preferences,
                          [item.key]: e.target.checked,
                        })
                      }
                      className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                    />
                  </label>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t dark:border-gray-700">
              <button
                type="button"
                onClick={() => setShowPreferences(false)}
                className="px-4 py-2 text-xs font-bold text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingPrefs}
                onClick={handleSavePreferences}
                className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md disabled:opacity-50"
              >
                {savingPrefs ? "Saving..." : "Save Preferences"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
