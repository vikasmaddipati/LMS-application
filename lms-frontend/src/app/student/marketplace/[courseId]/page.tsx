import React from "react";
import { Star, Clock, BookOpen, Users, Check, PlayCircle, FileText, Lock, Video } from "lucide-react";
import Link from "next/link";

export default function CourseDetailPage({ params }: { params: { courseId: string } }) {
  return (
    <div className="pb-20">
      {/* Hero Section */}
      <div className="bg-gray-900 text-white pt-12 pb-24 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-20">
          <img 
            src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=2000&auto=format&fit=crop" 
            alt="Background" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-900 to-transparent"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto flex flex-col lg:flex-row gap-12">
          <div className="flex-1 space-y-6">
            <div className="flex items-center gap-3 text-sm font-medium text-gray-300">
              <span>Engineering</span>
              <span>•</span>
              <span>Web Development</span>
            </div>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
              Enterprise React Architecture
            </h1>
            <p className="text-xl text-gray-300 max-w-3xl leading-relaxed">
              Master the advanced patterns used by top tech companies to scale React applications. Learn Server Components, advanced state management, and performance optimization.
            </p>
            
            <div className="flex flex-wrap items-center gap-6 text-sm">
              <div className="flex items-center gap-1.5 text-yellow-400">
                <Star size={16} fill="currentColor" />
                <span className="font-bold text-lg">4.9</span>
                <span className="text-gray-400 font-normal">(1,240 ratings)</span>
              </div>
              <div className="flex items-center gap-1.5 text-gray-300">
                <Users size={16} /> 15,402 students
              </div>
              <div className="flex items-center gap-1.5 text-gray-300">
                <Clock size={16} /> 12.5 total hours
              </div>
            </div>

            <div className="pt-4 flex items-center gap-4">
              <img src="https://i.pravatar.cc/150?img=47" alt="Sarah Drasner" className="w-12 h-12 rounded-full border-2 border-white/20" />
              <div>
                <p className="font-bold">Created by Sarah Drasner</p>
                <p className="text-sm text-gray-400">Principal Engineer, Web Experts LLC</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content & Floating Sidebar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20 flex flex-col lg:flex-row gap-8">
        
        {/* Left Column */}
        <div className="flex-1 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 p-8 space-y-12">
          
          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">What you'll learn</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                "Architect scalable React applications using Next.js 15",
                "Master React Server Components and Server Actions",
                "Implement enterprise-grade authentication and authorization",
                "Optimize application performance and Core Web Vitals",
                "Build comprehensive automated testing strategies",
                "Deploy and monitor Next.js applications in production"
              ].map((item, i) => (
                <div key={i} className="flex gap-3">
                  <Check size={20} className="text-green-500 shrink-0 mt-0.5" />
                  <span className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">{item}</span>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Course Curriculum</h2>
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
              {/* Module 1 */}
              <div className="border-b border-gray-200 dark:border-gray-700">
                <button className="w-full bg-gray-50 dark:bg-gray-900/50 p-4 flex justify-between items-center text-left hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">Module 1: Foundations of Enterprise React</h3>
                    <p className="text-sm text-gray-500 mt-1">4 lectures • 45min</p>
                  </div>
                </button>
                <div className="p-4 space-y-3 bg-white dark:bg-gray-800">
                  <div className="flex items-center justify-between text-sm group cursor-pointer">
                    <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300 group-hover:text-primary-600 transition-colors">
                      <PlayCircle size={16} /> <span>1. Introduction to the Course</span>
                    </div>
                    <span className="text-primary-600 font-medium">Preview</span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center gap-3">
                      <Lock size={16} /> <span>2. Project Setup & Tooling</span>
                    </div>
                    <span>12:30</span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center gap-3">
                      <FileText size={16} /> <span>3. Architectural Patterns Overview</span>
                    </div>
                    <span>Reading</span>
                  </div>
                </div>
              </div>
              
              {/* Module 2 (Collapsed) */}
              <div className="border-b border-gray-200 dark:border-gray-700">
                <button className="w-full bg-gray-50 dark:bg-gray-900/50 p-4 flex justify-between items-center text-left hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">Module 2: React Server Components Deep Dive</h3>
                    <p className="text-sm text-gray-500 mt-1">8 lectures • 2h 15min</p>
                  </div>
                </button>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Instructor</h2>
            <div className="flex gap-6">
              <img src="https://i.pravatar.cc/150?img=47" alt="Sarah Drasner" className="w-24 h-24 rounded-full" />
              <div>
                <h3 className="font-bold text-lg text-gray-900 dark:text-white">Sarah Drasner</h3>
                <p className="text-primary-600 font-medium text-sm mb-3">Principal Engineer</p>
                <div className="flex gap-4 text-sm font-medium text-gray-700 dark:text-gray-300 mb-4">
                  <div className="flex items-center gap-1"><Star size={16} className="text-yellow-500"/> 4.9 Rating</div>
                  <div className="flex items-center gap-1"><Users size={16}/> 154K Students</div>
                  <div className="flex items-center gap-1"><PlayCircle size={16}/> 12 Courses</div>
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                  Sarah is an award-winning speaker, Director of Engineering, and Vue Core team member. She has worked on enterprise applications for Fortune 500 companies and specializes in web performance and architecture.
                </p>
              </div>
            </div>
          </section>

        </div>

        {/* Right Sidebar (Sticky) */}
        <div className="w-full lg:w-96 shrink-0">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden sticky top-24">
            <div className="relative h-56 group cursor-pointer">
              <img 
                src="https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=600&auto=format&fit=crop" 
                alt="Course Preview" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <div className="bg-white/20 p-4 rounded-full backdrop-blur-sm group-hover:bg-white/40 transition-colors group-hover:scale-110">
                  <PlayCircle size={48} className="text-white" />
                </div>
              </div>
              <div className="absolute bottom-4 left-0 right-0 text-center text-white font-bold">
                Preview this course
              </div>
            </div>

            <div className="p-6">
              <div className="text-3xl font-bold text-gray-900 dark:text-white mb-6">$149.00</div>
              
              <button className="w-full bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 rounded-lg mb-3 shadow-lg transition-colors text-lg">
                Enroll Now
              </button>
              <button className="w-full border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-bold py-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                Add to Wishlist
              </button>

              <div className="mt-8 space-y-4 text-sm text-gray-600 dark:text-gray-400">
                <h4 className="font-bold text-gray-900 dark:text-white">This course includes:</h4>
                <div className="flex items-center gap-3"><Video size={16} /> 12.5 hours on-demand video</div>
                <div className="flex items-center gap-3"><FileText size={16} /> 14 articles & readings</div>
                <div className="flex items-center gap-3"><Check size={16} /> 4 real-world projects</div>
                <div className="flex items-center gap-3"><BookOpen size={16} /> Full lifetime access</div>
                <div className="flex items-center gap-3"><Star size={16} /> Certificate of completion</div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
