"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Star, Clock, Users, ShieldCheck, CreditCard, ShoppingCart } from "lucide-react";
import Image from "next/image";

interface Course {
  id: string;
  title: string;
  instructor: string;
  price: number;
  rating: number;
  students: number;
  duration: string;
  image: string;
  category: string;
}

export default function MarketplacePage() {
  const [courses] = useState<Course[]>([
    {
      id: "c1",
      title: "Advanced System Design for Enterprise Architects",
      instructor: "David Peterson",
      price: 199.99,
      rating: 4.9,
      students: 12450,
      duration: "45h 20m",
      image: "https://via.placeholder.com/600x400/1E3A8A/FFFFFF?text=System+Design",
      category: "Engineering"
    },
    {
      id: "c2",
      title: "Financial Modeling & Valuation Analysis",
      instructor: "Sarah Jenkins",
      price: 149.99,
      rating: 4.8,
      students: 8320,
      duration: "32h 15m",
      image: "https://via.placeholder.com/600x400/065F46/FFFFFF?text=Finance",
      category: "Business"
    },
    {
      id: "c3",
      title: "Full-Stack React & Next.js Masterclass",
      instructor: "Alex Chen",
      price: 129.99,
      rating: 4.9,
      students: 21000,
      duration: "68h 10m",
      image: "https://via.placeholder.com/600x400/4C1D95/FFFFFF?text=Web+Dev",
      category: "Development"
    }
  ]);

  const handleCheckout = (courseId: string) => {
    alert(`Initiating checkout for course ${courseId} via Stripe/Razorpay webhook.`);
    // In production, this would trigger an API call to /api/v1/payment/checkout
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-4">Discover Your Next Skill</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Browse premium courses taught by industry experts. Secure checkout powered by Stripe & Razorpay.
        </p>
      </div>

      {/* Category Filters (Mocked) */}
      <div className="flex justify-center gap-4 mb-10 overflow-x-auto pb-2">
        {['All Categories', 'Development', 'Business', 'Design', 'Marketing'].map((cat, i) => (
          <button key={i} className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all ${
            i === 0 
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20' 
              : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700'
          }`}>
            {cat}
          </button>
        ))}
      </div>

      {/* Course Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {courses.map((course) => (
          <motion.div 
            key={course.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
          >
            {/* Thumbnail */}
            <div className="relative h-48 w-full">
              <img src={course.image} alt={course.title} className="w-full h-full object-cover" />
              <div className="absolute top-3 left-3 px-2.5 py-1 bg-white/90 dark:bg-gray-900/90 backdrop-blur text-xs font-bold rounded text-indigo-700 dark:text-indigo-400">
                {course.category}
              </div>
            </div>

            {/* Content */}
            <div className="p-6 flex-1 flex flex-col">
              <h3 className="font-bold text-lg text-gray-900 dark:text-white leading-tight mb-2 line-clamp-2">
                {course.title}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{course.instructor}</p>

              <div className="flex items-center gap-4 text-xs font-medium text-gray-500 dark:text-gray-400 mb-4">
                <span className="flex items-center gap-1.5"><Star size={14} className="text-amber-500 fill-amber-500" /> {course.rating}</span>
                <span className="flex items-center gap-1.5"><Users size={14} /> {course.students.toLocaleString()}</span>
                <span className="flex items-center gap-1.5"><Clock size={14} /> {course.duration}</span>
              </div>

              <div className="mt-auto pt-4 border-t border-gray-100 dark:border-gray-700/50 flex items-center justify-between">
                <span className="text-2xl font-bold text-gray-900 dark:text-white">
                  ${course.price}
                </span>
                <button 
                  onClick={() => handleCheckout(course.id)}
                  className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors"
                >
                  <ShoppingCart size={16} /> Enroll
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      
      {/* Trust Badges */}
      <div className="mt-16 pt-8 border-t border-gray-200 dark:border-gray-800 flex justify-center items-center gap-12 opacity-60">
        <div className="flex items-center gap-2 text-gray-500">
          <ShieldCheck size={24} />
          <span className="text-sm font-medium">30-Day Money-Back Guarantee</span>
        </div>
        <div className="flex items-center gap-2 text-gray-500">
          <CreditCard size={24} />
          <span className="text-sm font-medium">Secure Encrypted Checkout</span>
        </div>
      </div>
    </div>
  );
}
