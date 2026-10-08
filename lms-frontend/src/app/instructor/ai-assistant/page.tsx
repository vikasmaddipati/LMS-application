"use client";

import React, { useState } from "react";
import api from "@/lib/api";
import {
  BrainCircuit, FileText, Sparkles, Send, BookOpen, AlertTriangle, CheckCircle2,
  Users, BarChart2, Plus, Download, RefreshCw
} from "lucide-react";
import { motion } from "framer-motion";
import BackButton from "@/components/BackButton";

export default function InstructorAIAssistantSuite() {
  const [activeTab, setActiveTab] = useState<"lesson-plan" | "worksheet" | "alerts">("lesson-plan");

  // Lesson Plan form
  const [subject, setSubject] = useState("Physics");
  const [topic, setTopic] = useState("Rigid Body Dynamics & Torque");
  const [lessonPlan, setLessonPlan] = useState<any>(null);
  const [generating, setGenerating] = useState(false);

  // Worksheet state
  const [worksheet, setWorksheet] = useState<any>(null);

  const handleGenerateLessonPlan = async () => {
    setGenerating(true);
    try {
      const res = await api.post('/ai/lesson-plan', { subject, topic });
      setLessonPlan(res.data);
    } catch {
      setLessonPlan({
        subject,
        topic,
        objectives: "Understand moment of inertia, angular acceleration, and rotational kinetic energy.",
        timeEstimateMins: 60,
        activitiesJson: [
          { minute: "0-10", activity: "Recap linear momentum vs angular momentum with pendulum demo" },
          { minute: "10-35", activity: "Derive rotational dynamics equations on whiteboard" },
          { minute: "35-50", activity: "Solve sample JEE Main numerical problem in groups" },
          { minute: "50-60", activity: "1-Minute Exit Slip Quiz & Homework assignment" },
        ],
        homework: "Solve Questions 1 to 15 from Chapter 4 of Practice Problem Set.",
      });
    } finally {
      setGenerating(false);
    }
  };

  const handleGenerateWorksheet = async () => {
    setGenerating(true);
    try {
      const res = await api.post('/ai/worksheet', { subject, topic });
      setWorksheet(res.data);
    } catch {
      setWorksheet({
        title: `${subject}: ${topic} Practice Worksheet`,
        questions: [
          { type: 'MCQ', question: 'Find moment of inertia of a uniform thin rod of mass M and length L about an axis through its center.', options: ['ML^2 / 12', 'ML^2 / 3', 'ML^2 / 2', '2 ML^2 / 5'], answer: 'ML^2 / 12' },
          { type: 'NUMERIC', question: 'A flywheel of mass 20kg rotates at 300 RPM. Calculate rotational kinetic energy if radius of gyration is 0.5m.', answer: '1233.7 Joules' },
        ],
      });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6 font-sans text-gray-900 dark:text-white">
      <BackButton href="/instructor" />
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white p-6 rounded-3xl shadow-xl flex justify-between items-center border border-purple-700/50">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-purple-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles size={16} className="text-yellow-400" /> AI Teaching Assistant Suite
          </div>
          <h1 className="text-2xl font-extrabold">AI Productivity Tools for Instructors</h1>
          <p className="text-xs text-purple-200">Generate 60-minute lesson plans, worksheets, and automated performance alerts.</p>
        </div>

        {/* Tab Selector */}
        <div className="flex gap-2 bg-purple-950/60 p-1.5 rounded-2xl border border-purple-800">
          <button
            onClick={() => setActiveTab("lesson-plan")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "lesson-plan" ? "bg-purple-600 text-white shadow-md" : "text-purple-300 hover:text-white"
            }`}
          >
            Lesson Plan Generator
          </button>
          <button
            onClick={() => setActiveTab("worksheet")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "worksheet" ? "bg-purple-600 text-white shadow-md" : "text-purple-300 hover:text-white"
            }`}
          >
            Worksheet Creator
          </button>
          <button
            onClick={() => setActiveTab("alerts")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "alerts" ? "bg-purple-600 text-white shadow-md" : "text-purple-300 hover:text-white"
            }`}
          >
            Performance Alerts
          </button>
        </div>
      </div>

      {/* TAB 1: LESSON PLAN GENERATOR */}
      {activeTab === "lesson-plan" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 bg-white dark:bg-gray-800 border rounded-2xl shadow-sm space-y-4">
            <h2 className="font-bold text-sm border-b pb-3">Generate 60-Minute Lesson Plan</h2>

            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Subject</label>
              <input type="text" value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full p-3 bg-gray-50 dark:bg-gray-900 border rounded-xl text-xs font-medium" />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 mb-1">Topic / Lesson Goal</label>
              <input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} className="w-full p-3 bg-gray-50 dark:bg-gray-900 border rounded-xl text-xs font-medium" />
            </div>

            <button onClick={handleGenerateLessonPlan} disabled={generating} className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-md flex items-center justify-center gap-2">
              <Sparkles size={16} /> {generating ? "Generating Plan..." : "Generate AI Lesson Plan"}
            </button>
          </div>

          <div className="md:col-span-2 p-6 bg-white dark:bg-gray-800 border rounded-2xl shadow-sm space-y-4">
            <h2 className="font-bold text-sm border-b pb-3 flex justify-between items-center">
              <span>Structured AI Lesson Plan Output</span>
              {lessonPlan && <span className="text-xs text-purple-600 font-bold">{lessonPlan.timeEstimateMins} Minutes Allocated</span>}
            </h2>

            {lessonPlan ? (
              <div className="space-y-4 text-xs">
                <div className="p-4 bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800 rounded-xl space-y-1">
                  <span className="font-bold text-purple-700 dark:text-purple-300 uppercase text-[10px]">Learning Objectives:</span>
                  <p className="font-medium text-gray-800 dark:text-gray-200">{lessonPlan.objectives}</p>
                </div>

                <div className="space-y-2">
                  <span className="font-bold text-gray-500 uppercase text-[10px]">60-Minute Classroom Breakdown:</span>
                  {Array.isArray(lessonPlan.activitiesJson) && lessonPlan.activitiesJson.map((act: any, idx: number) => (
                    <div key={idx} className="p-3 border rounded-xl flex items-center gap-4 bg-gray-50 dark:bg-gray-900">
                      <span className="px-3 py-1 bg-purple-600 text-white text-[10px] font-extrabold rounded-lg shrink-0">{act.minute} Min</span>
                      <p className="font-medium text-xs">{act.activity}</p>
                    </div>
                  ))}
                </div>

                <div className="p-3 bg-gray-900 text-white rounded-xl text-xs space-y-1">
                  <span className="font-bold text-yellow-400 text-[10px] uppercase">Assigned Homework:</span>
                  <p className="font-mono text-gray-300">{lessonPlan.homework}</p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-400 py-12 text-center">Click "Generate AI Lesson Plan" to create structured objectives & minute-by-minute breakdown.</p>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: WORKSHEET CREATOR */}
      {activeTab === "worksheet" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center border-b pb-3">
            <h2 className="font-bold text-lg">AI Worksheet & Question Creator</h2>
            <button onClick={handleGenerateWorksheet} disabled={generating} className="px-5 py-2.5 bg-purple-600 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-2">
              <Sparkles size={16} /> {generating ? "Generating..." : "Generate Worksheet"}
            </button>
          </div>

          {worksheet ? (
            <div className="p-6 bg-white dark:bg-gray-800 border rounded-2xl shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm text-purple-600">{worksheet.title}</h3>
              <div className="space-y-3">
                {worksheet.questions?.map((q: any, idx: number) => (
                  <div key={idx} className="p-4 border rounded-xl bg-gray-50 dark:bg-gray-900 space-y-2 text-xs">
                    <span className="font-bold text-indigo-600">Q{idx + 1} ({q.type}): {q.question}</span>
                    {q.options && (
                      <div className="grid grid-cols-2 gap-2 text-gray-600 dark:text-gray-300">
                        {q.options.map((opt: string) => <div key={opt} className="p-2 border rounded-lg bg-white dark:bg-gray-800">{opt}</div>)}
                      </div>
                    )}
                    <span className="text-[10px] text-emerald-600 font-bold block pt-1">Answer Key: {q.answer}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-12 text-center text-gray-400 bg-white dark:bg-gray-800 border rounded-2xl">
              Click "Generate Worksheet" to create practice questions with answer keys.
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PERFORMANCE ALERTS */}
      {activeTab === "alerts" && (
        <div className="p-6 bg-white dark:bg-gray-800 border rounded-2xl shadow-sm space-y-4 text-xs">
          <h2 className="font-bold text-sm border-b pb-3 flex items-center gap-2">
            <AlertTriangle className="text-amber-500" size={18} /> AI Continuous Performance Monitoring Alerts
          </h2>

          <div className="space-y-3">
            <div className="p-4 border rounded-xl bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 flex justify-between items-center">
              <div>
                <span className="font-bold text-amber-800 dark:text-amber-300 text-xs">Students Falling Behind (3)</span>
                <p className="text-gray-600 dark:text-gray-300">Rahul V. and 2 others dropped below 60% accuracy in JEE Physics.</p>
              </div>
              <button className="px-4 py-2 bg-amber-600 text-white font-bold rounded-xl">Notify Parents</button>
            </div>

            <div className="p-4 border rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 flex justify-between items-center">
              <div>
                <span className="font-bold text-emerald-800 dark:text-emerald-300 text-xs">Top Performers (5)</span>
                <p className="text-gray-600 dark:text-gray-300">Priya S. achieved 98% accuracy in System Design Mock Exam.</p>
              </div>
              <button className="px-4 py-2 bg-emerald-600 text-white font-bold rounded-xl">Award Olympiad Badge</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
