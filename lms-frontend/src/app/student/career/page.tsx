"use client";
import React, { useState } from "react";
import BackButton from "@/components/ui/BackButton";
import { Briefcase, FileText, CheckCircle2, ChevronRight, TrendingUp, Sparkles, Building2 } from "lucide-react";

export default function CareerPage() {
  const [activeTab, setActiveTab] = useState("jobs");

  const jobs = [
    {
      id: 1,
      title: "Junior Frontend Developer (React)",
      company: "TechCorp Global",
      location: "Remote (US)",
      type: "Full-time",
      match: "94%",
      salary: "$70k - $90k",
      posted: "2 days ago"
    },
    {
      id: 2,
      title: "UI/UX Engineering Intern",
      company: "DesignFlow Inc.",
      location: "New York, NY",
      type: "Internship",
      match: "88%",
      salary: "$25/hr",
      posted: "5 days ago"
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <BackButton href="/student" />
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Placement & Career</h1>
          <p className="text-gray-500">Find jobs tailored to your skills and build a standout resume.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="flex space-x-8 border-b border-gray-200 dark:border-gray-700">
            {['Job Board', 'Resume Builder', 'Interview Prep'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab.toLowerCase().split(' ')[0])}
                className={`py-4 text-sm font-bold border-b-2 transition-colors ${
                  activeTab === tab.toLowerCase().split(' ')[0] ? 'border-primary-600 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === 'job' && (
            <div className="space-y-4">
              {jobs.map((job) => (
                <div key={job.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-primary-300 transition-colors shadow-sm">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0 text-gray-400">
                      <Building2 size={24} />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{job.title}</h3>
                      <p className="text-sm font-medium text-gray-500 mb-3">{job.company} • {job.location}</p>
                      
                      <div className="flex flex-wrap gap-2">
                        <span className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-xs font-bold px-2 py-1 rounded">
                          {job.match} Match
                        </span>
                        <span className="bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300 text-xs font-bold px-2 py-1 rounded">
                          {job.type}
                        </span>
                        <span className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 text-xs font-bold px-2 py-1 rounded">
                          {job.salary}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="w-full md:w-auto text-right">
                    <p className="text-xs text-gray-400 font-medium mb-3">{job.posted}</p>
                    <button className="w-full md:w-auto px-6 py-2 bg-primary-600 hover:bg-primary-700 text-white font-bold text-sm rounded-lg transition-colors">
                      Apply Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 rounded-2xl p-6 text-white shadow-lg">
            <Sparkles size={32} className="mb-4 text-white/80" />
            <h3 className="text-xl font-bold mb-2">AI Resume Review</h3>
            <p className="text-sm text-white/80 mb-6 leading-relaxed">
              Upload your current resume and our AI will suggest improvements based on the skills you've learned in your courses.
            </p>
            <button className="w-full py-2.5 bg-white text-gray-900 font-bold text-sm rounded-xl hover:bg-gray-50 transition-colors shadow-sm">
              Upload Resume (PDF)
            </button>
          </div>

          <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-6">
            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Your Skill Profile</h3>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm font-medium mb-1">
                  <span className="text-gray-700 dark:text-gray-300">React.js</span>
                  <span className="text-primary-600">Advanced</span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-primary-600 h-2 rounded-full w-[90%]"></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm font-medium mb-1">
                  <span className="text-gray-700 dark:text-gray-300">TypeScript</span>
                  <span className="text-primary-600">Intermediate</span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2">
                  <div className="bg-primary-600 h-2 rounded-full w-[65%]"></div>
                </div>
              </div>
            </div>
            <button className="w-full mt-6 py-2 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
              Update Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
