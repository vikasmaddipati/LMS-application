"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, ChevronRight, ChevronLeft, Sparkles, BookOpen, Trophy, Users, Rocket } from "lucide-react";
import api from "@/lib/api";

export default function OnboardingPage() {
  const router = useRouter();
  const [currentSlide, setCurrentSlide] = useState(0);

  // Restore onboarding progress from localStorage on refresh
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedSlide = localStorage.getItem("lms_onboarding_slide");
      if (savedSlide) {
        const slideIndex = parseInt(savedSlide, 10);
        if (!isNaN(slideIndex) && slideIndex >= 0 && slideIndex < 3) {
          setCurrentSlide(slideIndex);
        }
      }
    }
  }, []);

  const saveSlideProgress = (index: number) => {
    setCurrentSlide(index);
    if (typeof window !== "undefined") {
      localStorage.setItem("lms_onboarding_slide", index.toString());
    }
  };

  const slides = [
    {
      id: 1,
      title: "Learn Anytime, Anywhere",
      subtitle: "Watch premium video courses, attend live classes, access study material, and continue learning from any device.",
      icon: BookOpen,
      color: "from-indigo-600 to-blue-600",
      features: [
        "Interactive Video Courses",
        "HD Live Stream Classes",
        "Curated Study Material",
      ],
    },
    {
      id: 2,
      title: "Compete & Practice",
      subtitle: "Improve your knowledge through tests, quizzes, challenges, practice sessions, and national leaderboards.",
      icon: Trophy,
      color: "from-purple-600 to-pink-600",
      features: [
        "National Mock Tests",
        "Real-Time Leaderboards",
        "Gamified Skill Challenges",
      ],
    },
    {
      id: 3,
      title: "Connect & Grow",
      subtitle: "Collaborate with mentors, instructors, peers, and study communities to accelerate your learning journey.",
      icon: Users,
      color: "from-emerald-600 to-teal-600",
      features: [
        "1-on-1 Expert Mentors",
        "Collaborative Study Groups",
        "Peer Social Learning Network",
      ],
    },
  ];

  const handleFinish = async () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("isOnboardingCompleted", "true");
      try {
        await api.put('/profile', { isOnboardingDone: true });
      } catch {
        // Fallback if offline or unauthenticated
      }
      const token = sessionStorage.getItem("lms_access_token") || 
                    sessionStorage.getItem("lms_token") || 
                    localStorage.getItem("lms_access_token") || 
                    localStorage.getItem("lms_token");

      const userStr = sessionStorage.getItem("lms_user") || localStorage.getItem("lms_user");
      let targetDashboard = "/student";
      if (userStr) {
        try {
          const userObj = JSON.parse(userStr);
          const role = (userObj.role || userObj.userRole || '').toUpperCase();
          if (role === 'SUPER_ADMIN') targetDashboard = '/super-admin';
          else if (role === 'ADMIN') targetDashboard = '/admin';
          else if (role === 'INSTRUCTOR' || role === 'TEACHER') targetDashboard = '/instructor';
          else if (role === 'PARENT') targetDashboard = '/parent';
          else if (role === 'PARTNER') targetDashboard = '/partner';
        } catch {}
      }

      if (token) {
        window.location.href = targetDashboard;
        return;
      }
    }
    window.location.href = "/student";
  };

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      saveSlideProgress(currentSlide + 1);
    } else {
      handleFinish();
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      saveSlideProgress(currentSlide - 1);
    }
  };

  const slide = slides[currentSlide];
  const IconComponent = slide.icon;

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between p-6 md:p-12 relative overflow-hidden font-sans">
      {/* Top Header Controls */}
      <div className="flex justify-between items-center z-10">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-500/30">
            <Sparkles size={20} />
          </div>
          <span className="font-bold text-lg tracking-tight">LMS Ecosystem</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => { window.location.href = "/student"; }}
            className="text-xs font-bold uppercase tracking-wider text-indigo-400 hover:text-indigo-300 px-3 py-2 rounded-lg border border-indigo-900/50 hover:bg-indigo-950/40 transition-colors cursor-pointer"
          >
            ← Back to Portal
          </button>
          <button
            onClick={handleFinish}
            className="text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-white px-4 py-2 rounded-lg border border-slate-800 hover:bg-slate-900 transition-colors cursor-pointer"
          >
            Skip
          </button>
        </div>
      </div>

      {/* Main PageView Content */}
      <div className="max-w-3xl mx-auto w-full z-10 py-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.98 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="flex flex-col items-center text-center space-y-8"
          >
            {/* Animated Card Illustration */}
            <div className={`w-32 h-32 md:w-40 md:h-40 rounded-3xl bg-gradient-to-br ${slide.color} flex items-center justify-center shadow-2xl shadow-indigo-500/20 ring-4 ring-white/10`}>
              <IconComponent size={64} className="text-white drop-shadow-md" />
            </div>

            <div className="space-y-3 max-w-xl">
              <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
                {slide.title}
              </h1>
              <p className="text-slate-400 text-base md:text-lg leading-relaxed">
                {slide.subtitle}
              </p>
            </div>

            {/* Feature Checklist Pills */}
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              {slide.features.map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-slate-900/80 border border-slate-800 px-4 py-2 rounded-full text-xs font-semibold text-slate-200 shadow-sm backdrop-blur-md">
                  <CheckCircle2 size={15} className="text-emerald-400" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Controls & Indicators */}
      <div className="max-w-3xl mx-auto w-full z-10 flex flex-col md:flex-row items-center justify-between gap-6 pt-6 border-t border-slate-900">
        {/* Animated Page Indicator Dots */}
        <div className="flex items-center gap-2">
          {slides.map((s, index) => (
            <button
              key={s.id}
              onClick={() => saveSlideProgress(index)}
              className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                index === currentSlide
                  ? "w-8 bg-indigo-500 shadow-lg shadow-indigo-500/50"
                  : "w-2.5 bg-slate-800 hover:bg-slate-700"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-4 w-full md:w-auto">
          {currentSlide > 0 && (
            <button
              onClick={prevSlide}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-slate-800 bg-slate-900/50 hover:bg-slate-800 text-slate-300 font-bold text-sm transition-all cursor-pointer"
            >
              <ChevronLeft size={18} /> Previous
            </button>
          )}

          <button
            onClick={nextSlide}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            {currentSlide === slides.length - 1 ? (
              <>
                Get Started <Rocket size={18} />
              </>
            ) : (
              <>
                Next <ChevronRight size={18} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
