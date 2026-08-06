"use client";

import React, { useState, useEffect } from "react";
import { X, Calendar, Clock, BookOpen, Layers, FileText, Video, Sparkles } from "lucide-react";
import api from "@/lib/api";

interface LiveClassCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialDate?: Date;
}

export default function LiveClassCreationModal({ isOpen, onClose, onSuccess, initialDate }: LiveClassCreationModalProps) {
  const [courses, setCourses] = useState<any[]>([]);
  const [loadingCourses, setLoadingCourses] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    courseId: "",
    subjectId: "",
    scheduledAt: initialDate ? initialDate.toISOString().slice(0, 16) : "",
    durationMinutes: 60,
    description: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      fetchCourses();
      // Set default scheduledAt to 1 hour from now formatted for datetime-local input
      const defaultDate = new Date(Date.now() + 3600 * 1000);
      const isoLocal = new Date(defaultDate.getTime() - defaultDate.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
      setFormData((prev) => ({
        ...prev,
        scheduledAt: isoLocal,
      }));
    }
  }, [isOpen]);

  const fetchCourses = async () => {
    setLoadingCourses(true);
    try {
      const res = await api.get("/courses");
      const list = Array.isArray(res.data) ? res.data : (res.data?.courses || []);
      setCourses(list);
      if (list.length > 0 && !formData.courseId) {
        setFormData((prev) => ({ ...prev, courseId: list[0].id }));
      }
    } catch (_) {
      setCourses([]);
    } finally {
      setLoadingCourses(false);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError("Please enter a class title.");
      return;
    }
    if (!formData.courseId) {
      setError("Please select a target course.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await api.post("/live-class/create", {
        title: formData.title.trim(),
        courseId: formData.courseId,
        subjectId: formData.subjectId.trim() || "General",
        scheduledAt: formData.scheduledAt ? new Date(formData.scheduledAt).toISOString() : new Date().toISOString(),
        durationMinutes: Number(formData.durationMinutes) || 60,
        description: formData.description.trim() || "Interactive live session",
      });

      onSuccess();
      onClose();
    } catch (err: any) {
      console.error("Live class creation failed:", err);
      setError(err?.response?.data?.message || "Failed to create live class. Please check inputs.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 font-sans text-gray-900 dark:text-white">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-6 relative overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center pb-4 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
              <Video size={22} />
            </div>
            <div>
              <h2 className="text-lg font-extrabold tracking-tight">Create Live Class</h2>
              <p className="text-xs text-gray-500">Schedule an interactive WebRTC class for your students</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs p-3 rounded-xl font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Class Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. Advanced System Design & Consistent Hashing"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          {/* Course Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Target Course *</label>
              <select
                value={formData.courseId}
                onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
                {courses.length === 0 && <option value="c1">General Enterprise Course</option>}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Subject / Module</label>
              <input
                type="text"
                placeholder="e.g. Distributed Systems"
                value={formData.subjectId}
                onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          {/* Scheduled Time & Duration */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Scheduled Date & Time *</label>
              <input
                type="datetime-local"
                required
                value={formData.scheduledAt}
                onChange={(e) => setFormData({ ...formData, scheduledAt: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Duration (Minutes)</label>
              <input
                type="number"
                min="15"
                max="300"
                value={formData.durationMinutes}
                onChange={(e) => setFormData({ ...formData, durationMinutes: Number(e.target.value) })}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Class Agenda / Description</label>
            <textarea
              rows={3}
              placeholder="Outline key topics to be covered..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-xs font-medium focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 justify-end pt-4 border-t border-gray-200 dark:border-gray-800">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl text-xs font-extrabold text-white bg-indigo-600 hover:bg-indigo-700 transition-all shadow-md cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              {submitting ? "Saving Class..." : "Schedule Live Class"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
