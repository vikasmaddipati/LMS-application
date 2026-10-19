"use client";

import React from "react";
import Link from "next/link";
import { Lock, ArrowLeft } from "lucide-react";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8 bg-white dark:bg-gray-900 p-8 sm:p-12 rounded-3xl border border-gray-200 dark:border-gray-800 shadow-xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-bold text-indigo-600 hover:text-indigo-500 transition-colors"
        >
          <ArrowLeft size={16} /> Back to Home
        </Link>

        <div className="space-y-2 border-b border-gray-100 dark:border-gray-800 pb-6">
          <div className="flex items-center gap-3">
            <Lock className="text-indigo-600" size={32} />
            <h1 className="text-3xl font-black text-gray-900 dark:text-white">Privacy Policy</h1>
          </div>
          <p className="text-sm text-gray-500">Last updated: October 2026</p>
        </div>

        <div className="prose dark:prose-invert max-w-none space-y-6 text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">1. Information We Collect</h2>
            <p>
              We collect information you provide directly to us when registering for an account, enrolling in courses, submitting assignments, participating in live video sessions, and interacting with LMS learning tools.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">2. How We Use Information</h2>
            <p>
              We use the collected information to deliver educational services, monitor course progress, authenticate sessions, generate analytics for instructors and administrators, and ensure platform security.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">3. Data Protection & Security</h2>
            <p>
              We implement industry-standard encryption, strict access controls, and multi-tenant isolation to safeguard all user personal data and educational records.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">4. Your Data Rights</h2>
            <p>
              You have the right to request access to, correction of, or deletion of your personal data at any time by contacting your institution or LMS administrator.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
