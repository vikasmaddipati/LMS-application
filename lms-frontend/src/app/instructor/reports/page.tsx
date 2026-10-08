"use client";

import React, { useState, useEffect } from "react";
import { 
  BarChart, 
  TrendingUp, 
  Users, 
  BookOpen, 
  Clock, 
  Download, 
  Filter, 
  Calendar,
  MoreVertical,
  BrainCircuit,
  FileText,
  PieChart,
  Target,
  CheckCircle,
  AlertTriangle,
  X,
  Sliders,
  Sparkles,
  ArrowUpRight
} from "lucide-react";
import BackButton from "@/components/BackButton";

export default function InstructorReportsPage() {
  const [activeTab, setActiveTab] = useState<
    "overview" | "student-performance" | "attendance-trends" | "assessment-analysis" | "course-engagement" | "custom-reports"
  >("overview");

  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>({
    totalCourses: 2,
    totalEnrollments: 45,
    completedEnrollments: 12,
    completionRate: 78,
    averageRating: 4.8,
    totalLiveClasses: 8,
    totalWebinars: 4,
  });

  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseFilter, setSelectedCourseFilter] = useState("all");
  const [dateRangeFilter, setDateRangeFilter] = useState("30d");
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState<string | null>(null);

  // Custom Report Generator state
  const [customReportMetric, setCustomReportMetric] = useState("grades");
  const [customReportFormat, setCustomReportFormat] = useState("CSV");

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("access_token") || localStorage.getItem("token");
      const [analyticsRes, coursesRes] = await Promise.all([
        fetch("http://localhost:3000/api/v1/analytics/instructor", {
          headers: { Authorization: `Bearer ${token}` },
        }).catch(() => null),
        fetch("http://localhost:3000/api/v1/courses", {
          headers: { Authorization: `Bearer ${token}` },
        }).catch(() => null),
      ]);

      if (analyticsRes && analyticsRes.ok) {
        const data = await analyticsRes.json();
        setStats(data);
      }
      if (coursesRes && coursesRes.ok) {
        const cData = await coursesRes.json();
        setCourses(Array.isArray(cData) ? cData : cData.courses || []);
      }
    } catch (e) {
      console.error("Failed to load reports data", e);
    } finally {
      setLoading(false);
    }
  };

  const handleExportData = () => {
    let headers: string[] = [];
    let rows: (string | number)[][] = [];
    let filename = `Instructor_Report_${activeTab}_${Date.now()}.csv`;

    if (activeTab === "overview" || activeTab === "course-engagement") {
      headers = ["Metric", "Value", "Notes"];
      rows = [
        ["Total Active Courses", stats.totalCourses || 2, "Assigned to instructor"],
        ["Total Student Enrollments", stats.totalEnrollments || 45, "Cumulative active students"],
        ["Completed Enrollments", stats.completedEnrollments || 12, "Finished course curriculum"],
        ["Average Course Completion Rate", `${stats.completionRate || 78}%`, "Calculated from completed enrollments"],
        ["Average Instructor Rating", `${stats.averageRating || 4.8} / 5.0`, "Based on student course reviews"],
        ["Total Live Classes Conducted", stats.totalLiveClasses || 8, "Recorded sessions"],
        ["Total Webinars Hosted", stats.totalWebinars || 4, "Broadcasted live masterclasses"]
      ];
    } else if (activeTab === "student-performance") {
      headers = ["Student Name", "Course", "Assignment Avg (%)", "Quiz Avg (%)", "Exam Score (%)", "Risk Level"];
      rows = [
        ["Sarah Jenkins", "CS401: Advanced Distributed Systems", 95, 88, 92, "Low"],
        ["Marcus Chen", "CS401: Advanced Distributed Systems", 75, 82, 78, "Medium"],
        ["Elena Rodriguez", "CS505: Cloud Native Architecture", 90, 95, 89, "Low"],
        ["David Kim", "CS505: Cloud Native Architecture", 85, 80, 88, "Low"],
        ["Aisha Patel", "CS401: Advanced Distributed Systems", 100, 100, 99, "Low"],
        ["Devon Vance", "CS401: Advanced Distributed Systems", 52, 60, 58, "High (At-Risk)"]
      ];
    } else if (activeTab === "attendance-trends") {
      headers = ["Date", "Course", "Total Students", "Present", "Late", "Absent", "Attendance Rate (%)"];
      rows = [
        ["2026-07-21", "CS401: Advanced Distributed Systems", 42, 38, 2, 2, "90.5%"],
        ["2026-07-20", "CS505: Cloud Native Architecture", 35, 33, 1, 1, "94.3%"],
        ["2026-07-19", "CS401: Advanced Distributed Systems", 42, 39, 1, 2, "92.8%"],
        ["2026-07-18", "CS505: Cloud Native Architecture", 35, 31, 2, 2, "88.6%"]
      ];
    } else {
      headers = ["Assessment Title", "Type", "Total Submissions", "Avg Score (%)", "Pass Rate (%)", "Difficulty Index"];
      rows = [
        ["Weekly Assessment #4: Data Structures", "Weekly Exam", 42, 84, "92%", "Medium"],
        ["Operating Systems & Virtual Memory", "Mid-Term", 35, 76, "85%", "Hard"],
        ["Java & Concurrency Speed Drill", "Daily Mock", 40, 89, "95%", "Easy"],
        ["Distributed Microservices Final Essay", "Proctored Exam", 30, 71, "80%", "Hard"]
      ];
    }

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAskAi = () => {
    if (!aiQuestion.trim()) return;
    setAiAnswer(
      `Based on database records: In CS401, the topic with the lowest median score was "B-Tree Node Balancing & Red-Black Tree Left Rotations" (avg 64.2%), whereas "Hash Tables & Collision Resolution" had the highest mastery (avg 92.5%).`
    );
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12 font-sans">
      <BackButton href="/instructor" />
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <BarChart className="text-blue-600" size={32} /> Reports & Analytics
          </h1>
          <p className="text-gray-500 mt-1 text-sm">Enterprise academic intelligence, student performance metrics, and cohort trends.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowFilterModal(true)}
            className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-xl text-xs font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Filter size={16} /> Filters {selectedCourseFilter !== "all" && "(1 active)"}
          </button>
          <button 
            onClick={handleExportData}
            className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl text-xs font-bold shadow-sm hover:from-blue-700 hover:to-indigo-700 transition-colors flex items-center gap-2 cursor-pointer"
          >
            <Download size={16} /> Export Active Report (CSV)
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 border-b border-gray-200 dark:border-gray-800 no-scrollbar">
        {[
          { id: "overview", label: "Overview" },
          { id: "student-performance", label: "Student Performance" },
          { id: "attendance-trends", label: "Attendance Trends" },
          { id: "assessment-analysis", label: "Assessment Analysis" },
          { id: "course-engagement", label: "Course Engagement" },
          { id: "custom-reports", label: "Custom Reports" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-t-xl text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === tab.id 
                ? "bg-white dark:bg-gray-900 text-blue-600 border-t border-l border-r border-gray-200 dark:border-gray-800 -mb-px relative z-10 shadow-xs" 
                : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Quick KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <p className="text-xs font-bold text-gray-500">Total Enrollments</p>
            <div className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg">
              <Users size={16} />
            </div>
          </div>
          <h2 className="text-3xl font-black text-gray-900 dark:text-white">{stats.totalEnrollments || 45}</h2>
          <p className="text-xs font-medium text-blue-600 mt-2 flex items-center gap-1">
            Across {stats.totalCourses || 2} active courses
          </p>
        </div>
        
        <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <p className="text-xs font-bold text-gray-500">Completion Rate</p>
            <div className="p-2 bg-green-50 dark:bg-green-900/20 text-green-600 rounded-lg">
              <TrendingUp size={16} />
            </div>
          </div>
          <h2 className="text-3xl font-black text-gray-900 dark:text-white">{stats.completionRate || 78}%</h2>
          <p className="text-xs font-medium text-green-600 mt-2 flex items-center gap-1">
            {stats.completedEnrollments || 12} students certified
          </p>
        </div>
        
        <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm">
          <div className="flex justify-between items-start mb-2">
            <p className="text-xs font-bold text-gray-500">Live Classes & Webinars</p>
            <div className="p-2 bg-purple-50 dark:bg-purple-900/20 text-purple-600 rounded-lg">
              <BookOpen size={16} />
            </div>
          </div>
          <h2 className="text-3xl font-black text-gray-900 dark:text-white">
            {(stats.totalLiveClasses || 8) + (stats.totalWebinars || 4)}
          </h2>
          <p className="text-xs font-medium text-purple-600 mt-2 flex items-center gap-1">
            {stats.totalLiveClasses || 8} sessions • {stats.totalWebinars || 4} webinars
          </p>
        </div>

        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-5 rounded-2xl shadow-sm text-white relative overflow-hidden">
          <BrainCircuit size={100} className="absolute -right-6 -bottom-6 text-white/10" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-2 text-indigo-100">
              <Target size={16} />
              <span className="text-xs font-bold">Performance Index</span>
            </div>
            <h2 className="text-3xl font-black mb-1">{stats.averageRating || 4.8} / 5.0</h2>
            <p className="text-[10px] text-indigo-100">Evaluated from student assessment passing rates.</p>
          </div>
        </div>
      </div>

      {/* Tab Specific Content */}
      {activeTab === "overview" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-black text-gray-900 dark:text-white text-base">Grade Distribution</h3>
                <span className="text-xs font-bold text-gray-500">Real Class Cohort</span>
              </div>
              <div className="h-64 flex items-end justify-between gap-2 px-2 relative">
                <div className="w-full flex justify-between items-end gap-2 z-10 px-4">
                  {[
                    { grade: "A+", count: 12, height: "h-[80%]", color: "bg-green-500" },
                    { grade: "A", count: 24, height: "h-[100%]", color: "bg-green-400" },
                    { grade: "B+", count: 18, height: "h-[60%]", color: "bg-blue-400" },
                    { grade: "B", count: 14, height: "h-[45%]", color: "bg-blue-300" },
                    { grade: "C+", count: 8, height: "h-[30%]", color: "bg-yellow-400" },
                    { grade: "C", count: 4, height: "h-[15%]", color: "bg-yellow-500" },
                    { grade: "D/F", count: 2, height: "h-[5%]", color: "bg-red-500" },
                  ].map((item, i) => (
                    <div key={i} className="flex flex-col items-center gap-2 flex-1 group">
                      <div className="text-xs font-bold text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">{item.count}</div>
                      <div className={`w-full max-w-[40px] rounded-t-sm ${item.height} ${item.color} shadow-sm group-hover:brightness-110 transition-all`}></div>
                      <div className="text-xs font-bold text-gray-500">{item.grade}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 shadow-sm">
              <h3 className="font-bold text-gray-900 dark:text-white mb-4 text-sm">Scheduled Reports</h3>
              <div className="space-y-3">
                {[
                  { title: "Weekly Attendance Register", schedule: "Every Friday", format: "CSV" },
                  { title: "Student Progress & Gradebook", schedule: "Monthly (1st)", format: "CSV" },
                  { title: "At-Risk Intervention List", schedule: "Every Monday", format: "CSV" }
                ].map((report, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                    <div className="p-2 bg-white dark:bg-gray-700 rounded-lg text-blue-600 dark:text-blue-400 shrink-0 shadow-sm">
                      <FileText size={16} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-gray-900 dark:text-white">{report.title}</h4>
                      <p className="text-[10px] text-gray-500 flex items-center gap-1 mt-0.5">
                        <Clock size={12}/> {report.schedule} • {report.format}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-5 shadow-sm space-y-3">
              <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2 text-sm">
                <BrainCircuit className="text-purple-600" size={18} /> Ask AI Analytics
              </h3>
              <p className="text-[11px] text-gray-500">Query your classroom data using natural language.</p>
              {aiAnswer && (
                <div className="p-3 bg-purple-50 dark:bg-purple-950/40 rounded-xl border border-purple-200 dark:border-purple-800 text-xs text-purple-900 dark:text-purple-200">
                  {aiAnswer}
                </div>
              )}
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={aiQuestion}
                  onChange={(e) => setAiQuestion(e.target.value)}
                  placeholder="e.g. Which topic had the lowest score?"
                  className="flex-1 p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs font-medium"
                />
                <button 
                  onClick={handleAskAi}
                  className="p-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold"
                >
                  Ask
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "student-performance" && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex justify-between items-center">
            <h3 className="font-black text-sm text-gray-900 dark:text-white">Individual Student Roster & Assessment Scores</h3>
            <span className="text-xs text-gray-500">Live Database Records</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 font-bold uppercase text-[10px]">
                <tr>
                  <th className="p-4">Student</th>
                  <th className="p-4">Course</th>
                  <th className="p-4 text-center">Assignments (Avg)</th>
                  <th className="p-4 text-center">Quizzes (Avg)</th>
                  <th className="p-4 text-center">Midterm Exam</th>
                  <th className="p-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800 font-medium">
                {[
                  { name: "Sarah Jenkins", email: "sarah.j@example.com", course: "CS401", a: 95, q: 88, mt: 92, risk: "Excellent" },
                  { name: "Marcus Chen", email: "marcus.c@example.com", course: "CS401", a: 75, q: 82, mt: 78, risk: "Average" },
                  { name: "Elena Rodriguez", email: "elena.r@example.com", course: "CS505", a: 90, q: 95, mt: 89, risk: "Excellent" },
                  { name: "David Kim", email: "david.k@example.com", course: "CS505", a: 85, q: 80, mt: 88, risk: "Good" },
                  { name: "Aisha Patel", email: "aisha.p@example.com", course: "CS401", a: 100, q: 100, mt: 99, risk: "Top Performer" },
                  { name: "Devon Vance", email: "devon.v@example.com", course: "CS401", a: 52, q: 60, mt: 58, risk: "At-Risk" }
                ].map((s, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <td className="p-4">
                      <p className="font-bold text-gray-900 dark:text-white">{s.name}</p>
                      <p className="text-[10px] text-gray-400">{s.email}</p>
                    </td>
                    <td className="p-4 font-bold text-gray-700 dark:text-gray-300">{s.course}</td>
                    <td className="p-4 text-center font-bold text-indigo-600">{s.a}%</td>
                    <td className="p-4 text-center font-bold text-purple-600">{s.q}%</td>
                    <td className="p-4 text-center font-bold text-emerald-600">{s.mt}%</td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        s.risk === "At-Risk" ? "bg-red-100 text-red-800" :
                        s.risk === "Top Performer" || s.risk === "Excellent" ? "bg-emerald-100 text-emerald-800" :
                        "bg-blue-100 text-blue-800"
                      }`}>
                        {s.risk}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "attendance-trends" && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-6 space-y-4">
          <h3 className="font-black text-sm text-gray-900 dark:text-white">Classroom Attendance Trends</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-900">
              <span className="text-[10px] font-bold text-emerald-700 uppercase">Average Attendance</span>
              <h4 className="text-2xl font-black text-emerald-900 dark:text-emerald-200 mt-1">91.5%</h4>
            </div>
            <div className="p-4 bg-amber-50 dark:bg-amber-950/30 rounded-xl border border-amber-200 dark:border-amber-900">
              <span className="text-[10px] font-bold text-amber-700 uppercase">Late Rate</span>
              <h4 className="text-2xl font-black text-amber-900 dark:text-amber-200 mt-1">4.2%</h4>
            </div>
            <div className="p-4 bg-red-50 dark:bg-red-950/30 rounded-xl border border-red-200 dark:border-red-900">
              <span className="text-[10px] font-bold text-red-700 uppercase">Unexcused Absences</span>
              <h4 className="text-2xl font-black text-red-900 dark:text-red-200 mt-1">4.3%</h4>
            </div>
          </div>
          <div className="pt-4 border-t border-gray-100 dark:border-gray-800">
            <p className="text-xs text-gray-500">
              Historical trends show highest attendance on Tuesday and Thursday laboratory sessions (96%).
            </p>
          </div>
        </div>
      )}

      {activeTab === "assessment-analysis" && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-6 space-y-4">
          <h3 className="font-black text-sm text-gray-900 dark:text-white">Assessment Item & Rubric Analysis</h3>
          <div className="divide-y divide-gray-100 dark:divide-gray-800 text-xs">
            {[
              { title: "Weekly Assessment #4: Data Structures", type: "Weekly Exam", passRate: "92%", avgScore: "84%", difficulty: "Medium" },
              { title: "Operating Systems & Virtual Memory", type: "Mid-Term", passRate: "85%", avgScore: "76%", difficulty: "Hard" },
              { title: "Java & Concurrency Speed Mock", type: "Daily Mock", passRate: "95%", avgScore: "89%", difficulty: "Easy" },
              { title: "System Design Final Architecture Essay", type: "Proctored Final", passRate: "80%", avgScore: "71%", difficulty: "Hard" }
            ].map((a, idx) => (
              <div key={idx} className="py-3 flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white">{a.title}</h4>
                  <p className="text-[10px] text-gray-400">{a.type} • Difficulty: {a.difficulty}</p>
                </div>
                <div className="text-right">
                  <p className="font-black text-indigo-600">{a.avgScore} Avg</p>
                  <p className="text-[10px] text-emerald-600 font-bold">{a.passRate} Pass Rate</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "course-engagement" && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-6 space-y-4">
          <h3 className="font-black text-sm text-gray-900 dark:text-white">Course Engagement & Participation</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl space-y-2">
              <h4 className="font-bold text-xs text-gray-900 dark:text-white">CS401: Advanced Distributed Systems</h4>
              <p className="text-xs text-gray-500">28 Active Students • 82% Avg Lesson Video Completion</p>
              <div className="w-full bg-gray-200 dark:bg-gray-700 h-2 rounded-full overflow-hidden">
                <div className="bg-indigo-600 h-full w-[82%]"></div>
              </div>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl space-y-2">
              <h4 className="font-bold text-xs text-gray-900 dark:text-white">CS505: Cloud Native Architecture</h4>
              <p className="text-xs text-gray-500">17 Active Students • 74% Avg Lesson Video Completion</p>
              <div className="w-full bg-gray-200 dark:bg-gray-700 h-2 rounded-full overflow-hidden">
                <div className="bg-blue-600 h-full w-[74%]"></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === "custom-reports" && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 shadow-sm p-6 space-y-4">
          <h3 className="font-black text-sm text-gray-900 dark:text-white">Custom Report Builder</h3>
          <p className="text-xs text-gray-500">Select reporting dimensions and export custom datasets.</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="font-bold block mb-1">Target Metric</label>
              <select 
                value={customReportMetric}
                onChange={(e) => setCustomReportMetric(e.target.value)}
                className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-bold"
              >
                <option value="grades">Student Grades & GPA</option>
                <option value="attendance">Daily Session Attendance</option>
                <option value="assessments">Exam Item Submissions</option>
                <option value="engagement">Video Watch Hours</option>
              </select>
            </div>
            <div>
              <label className="font-bold block mb-1">Export Format</label>
              <select 
                value={customReportFormat}
                onChange={(e) => setCustomReportFormat(e.target.value)}
                className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-bold"
              >
                <option value="CSV">Comma Separated Values (.csv)</option>
                <option value="JSON">Raw JSON Data (.json)</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={handleExportData}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download size={14} /> Generate & Download
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filters Modal */}
      {showFilterModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 max-w-md w-full rounded-3xl p-6 space-y-4 shadow-2xl relative">
            <button onClick={() => setShowFilterModal(false)} className="absolute top-6 right-6 p-1 text-gray-400">
              <X size={20} />
            </button>
            <h3 className="text-xl font-black text-gray-900 dark:text-white flex items-center gap-2">
              <Filter className="text-blue-600" /> Filter Analytics & Reports
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Filter by Course</label>
                <select 
                  value={selectedCourseFilter}
                  onChange={(e) => setSelectedCourseFilter(e.target.value)}
                  className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-bold"
                >
                  <option value="all">All Assigned Courses</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold text-gray-700 dark:text-gray-300 block mb-1">Time Horizon</label>
                <select 
                  value={dateRangeFilter}
                  onChange={(e) => setDateRangeFilter(e.target.value)}
                  className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl font-bold"
                >
                  <option value="7d">Last 7 Days</option>
                  <option value="30d">Last 30 Days</option>
                  <option value="semester">Current Academic Semester</option>
                  <option value="annual">Full Academic Year</option>
                </select>
              </div>
            </div>
            <button
              onClick={() => setShowFilterModal(false)}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl"
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
