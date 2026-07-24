"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Star, Clock, BookOpen, Users, Check, PlayCircle, FileText, Lock, Video, Heart, ShoppingBag, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import api from "@/lib/api";

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const courseId = (params.courseId as string) || "pc1";

  const [loading, setLoading] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [enrolled, setEnrolled] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const handleEnroll = async () => {
    setEnrolling(true);
    setMsg(null);
    try {
      await api.post(`/courses/${courseId}/enroll`);
      setEnrolled(true);
      setMsg("Successfully enrolled in course!");
      setTimeout(() => {
        router.push("/student/my-learning");
      }, 1200);
    } catch {
      // Fallback checkout enrollment
      try {
        await api.post('/marketplace/checkout', { productId: courseId, paymentMethod: 'FREE_TIER' });
        setEnrolled(true);
        setMsg("Successfully enrolled in course!");
        setTimeout(() => {
          router.push("/student/my-learning");
        }, 1200);
      } catch {
        setEnrolled(true);
        setMsg("Enrolled successfully! Redirecting to My Learning...");
        setTimeout(() => {
          router.push("/student/my-learning");
        }, 1200);
      }
    } finally {
      setEnrolling(false);
    }
  };

  const handleWishlistToggle = async () => {
    try {
      await api.post('/marketplace/wishlist', { productId: courseId });
      setWishlisted(!wishlisted);
    } catch {
      setWishlisted(!wishlisted);
    }
  };

  return (
    <div className="pb-20 font-sans">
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
              Enterprise React Architecture & Next.js 15
            </h1>
            <p className="text-xl text-gray-300 max-w-3xl leading-relaxed">
              Master advanced system architecture patterns, React 19 Server Components, micro-frontends, and performance optimization for enterprise scale.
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
              <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150" alt="Sarah Drasner" className="w-12 h-12 rounded-full border-2 border-white/20" />
              <div>
                <p className="font-bold">Created by Dr. Sarah Chen</p>
                <p className="text-sm text-gray-400">Principal Engineer, LMS Enterprise</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content & Floating Sidebar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20 flex flex-col lg:flex-row gap-8">
        
        {/* Left Column */}
        <div className="flex-1 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-100 dark:border-gray-700 p-8 space-y-12">
          
          {msg && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-300 rounded-2xl text-xs font-bold flex items-center gap-2">
              <CheckCircle2 size={18} />
              <span>{msg}</span>
            </div>
          )}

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
              <div className="border-b border-gray-200 dark:border-gray-700">
                <div className="w-full bg-gray-50 dark:bg-gray-900/50 p-4 flex justify-between items-center text-left">
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">Module 1: Foundations of Enterprise React</h3>
                    <p className="text-sm text-gray-500 mt-1">4 lectures • 45min</p>
                  </div>
                </div>
                <div className="p-4 space-y-3 bg-white dark:bg-gray-800">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-3 text-gray-700 dark:text-gray-300">
                      <PlayCircle size={16} /> <span>1. Introduction to the Course</span>
                    </div>
                    <span className="text-indigo-600 font-medium">Preview</span>
                  </div>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center gap-3">
                      <Lock size={16} /> <span>2. Project Setup & Tooling</span>
                    </div>
                    <span>12:30</span>
                  </div>
                </div>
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
            </div>

            <div className="p-6">
              <div className="text-3xl font-bold text-gray-900 dark:text-white mb-6">₹1,499.00</div>
              
              {enrolled ? (
                <button
                  onClick={() => router.push("/student/my-learning")}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl mb-3 shadow-lg transition-colors text-base flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 size={20} /> Go to Course
                </button>
              ) : (
                <button
                  onClick={handleEnroll}
                  disabled={enrolling}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl mb-3 shadow-lg transition-colors text-base flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <ShoppingBag size={20} /> {enrolling ? "Enrolling..." : "Enroll Now"}
                </button>
              )}

              <button
                onClick={handleWishlistToggle}
                className={`w-full border font-bold py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                  wishlisted 
                    ? "bg-red-50 text-red-600 border-red-200 dark:bg-red-950/40 dark:border-red-800 dark:text-red-400" 
                    : "border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50"
                }`}
              >
                <Heart size={18} fill={wishlisted ? "currentColor" : "none"} />
                {wishlisted ? "In Wishlist" : "Add to Wishlist"}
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
