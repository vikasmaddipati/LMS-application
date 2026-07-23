"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { 
  Users, 
  BookOpen, 
  Clock, 
  TrendingUp, 
  Calendar as CalendarIcon, 
  CheckCircle, 
  AlertTriangle,
  BrainCircuit,
  MessageSquare,
  Video,
  FileText
} from "lucide-react";
import OrgCard from "@/components/tenant-management/OrgCard";

export default function InstructorDashboard() {
  const [myCourses, setMyCourses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        const res = await axios.get('/courses/instructor-courses');
        setMyCourses(res.data);
      } catch (err) {
        console.error("Failed to load instructor courses", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchCourses();
  }, []);

  const schedule = [
    { time: "09:00 AM", title: "Advanced React Patterns", type: "Live Class", duration: "1h 30m", students: 142 },
    { time: "11:30 AM", title: "Office Hours: Team A", type: "Meeting", duration: "45m", students: 5 },
    { time: "02:00 PM", title: "Frontend Architecture", type: "Live Class", duration: "2h", students: 89 },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Good Morning, Professor!</h1>
          <p className="text-gray-500 mt-1">Here is your executive teaching summary for today.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-bold shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors flex items-center gap-2">
            <Video size={18} /> Start Quick Class
          </button>
          <a href="/instructor/courses/create" className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow-sm transition-colors flex items-center gap-2">
            <BookOpen size={18} /> Create Material
          </a>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <OrgCard title="Active Students" value="1,248" />
        <OrgCard title="Classes Today" value="3" />
        <OrgCard title="Assignments to Grade" value="47" />
        <OrgCard title="Average Engagement" value="84%" />
      </div>

      {/* Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column (2/3 width) - Schedule & Grading */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Today's Schedule */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800 overflow-hidden">
            <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <CalendarIcon className="text-blue-600" size={20} /> Today's Schedule
              </h2>
              <button className="text-sm font-bold text-blue-600 hover:underline">View Calendar</button>
            </div>
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {schedule.map((item, idx) => (
                <div key={idx} className="p-6 flex items-start gap-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                  <div className="w-20 shrink-0 pt-1">
                    <span className="text-sm font-bold text-gray-900 dark:text-white block">{item.time}</span>
                    <span className="text-xs text-gray-500">{item.duration}</span>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center shrink-0">
                    {item.type === "Live Class" ? <Video size={18} /> : <Users size={18} />}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 dark:text-white">{item.title}</h3>
                    <p className="text-sm text-gray-500 mt-1">{item.type} • {item.students} Students Enrolled</p>
                  </div>
                  <div>
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold text-sm hover:bg-blue-700 shadow-sm">
                      {item.type === "Live Class" ? "Launch Room" : "Join Call"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* My Published Courses */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-800">
            <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <CheckCircle className="text-green-600" size={20} /> My Courses
              </h2>
              <a href="/instructor/courses" className="text-sm font-bold text-blue-600 hover:underline">View All ({myCourses.length})</a>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {isLoading ? (
                  <div className="text-center text-gray-500 py-4">Loading your courses...</div>
                ) : myCourses.length === 0 ? (
                  <div className="text-center text-gray-500 py-4">You have not created any courses yet.</div>
                ) : (
                  myCourses.map((course: any) => (
                    <div key={course.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 border border-gray-100 dark:border-gray-800 rounded-xl hover:border-blue-300 dark:hover:border-blue-700 transition-colors gap-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-lg bg-orange-50 dark:bg-orange-900/20 text-orange-600 flex items-center justify-center shrink-0">
                          <BookOpen size={20} />
                        </div>
                        <div>
                          <h4 className="font-bold text-gray-900 dark:text-white">{course.title}</h4>
                          <p className="text-xs text-gray-500 mt-1">{course._count?.sections || 0} Sections • ${course.price}</p>
                          <span className={`inline-block mt-2 text-xs font-bold px-2 py-1 rounded ${course.status === 'PUBLISHED' ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-600'}`}>
                            {course.status}
                          </span>
                        </div>
                      </div>
                      <a href={`/instructor/courses/${course.id}`} className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-bold text-sm rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 w-full sm:w-auto text-center">
                        Manage
                      </a>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

        </div>

        {/* Right Column (1/3 width) - AI & Engagement */}
        <div className="space-y-8">
          
          {/* AI Instructor Assistant */}
          <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-2xl p-6 shadow-sm text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-20">
              <BrainCircuit size={64} />
            </div>
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2 relative z-10">
              <BrainCircuit size={20} /> Copilot Insights
            </h2>
            <div className="space-y-4 relative z-10">
              <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl">
                <p className="text-sm leading-relaxed">
                  <strong>Teaching Summary:</strong> Your last lecture had a 92% retention rate. Students struggled most with the concept of "React Context Performance".
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-sm p-4 rounded-xl">
                <p className="text-sm leading-relaxed">
                  <strong>Recommendation:</strong> I suggest adding a short 5-minute quiz on Context rendering before today's 2 PM class. Shall I generate it?
                </p>
                <div className="mt-3 flex gap-2">
                  <button className="px-3 py-1.5 bg-white text-blue-700 font-bold text-xs rounded shadow-sm hover:bg-blue-50">Generate Quiz</button>
                  <button className="px-3 py-1.5 bg-white/20 text-white font-bold text-xs rounded hover:bg-white/30">Dismiss</button>
                </div>
              </div>
            </div>
          </div>

          {/* Student Risk Detection */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <h2 className="text-sm font-bold text-gray-900 dark:text-white uppercase tracking-wider mb-4 flex items-center gap-2">
              <AlertTriangle size={16} className="text-orange-500" /> At-Risk Students
            </h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700"></div>
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">Sarah Jenkins</p>
                    <p className="text-xs text-red-500">Missed 3 assignments</p>
                  </div>
                </div>
                <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800 rounded-lg">
                  <MessageSquare size={16} />
                </button>
              </div>
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700"></div>
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white">Marcus Chen</p>
                    <p className="text-xs text-orange-500">Low engagement (last 7 days)</p>
                  </div>
                </div>
                <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-gray-800 rounded-lg">
                  <MessageSquare size={16} />
                </button>
              </div>
            </div>
            <button className="w-full mt-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800">
              View All Risk Reports
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
