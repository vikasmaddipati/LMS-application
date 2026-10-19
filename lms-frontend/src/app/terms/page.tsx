"use client";

import React from "react";
import Link from "next/link";
import { ShieldCheck, ArrowLeft } from "lucide-react";

export default function TermsOfServicePage() {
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
            <ShieldCheck className="text-indigo-600" size={32} />
            <h1 className="text-3xl font-black text-gray-900 dark:text-white">Terms of Service</h1>
          </div>
          <p className="text-sm text-gray-500">Last updated: October 2026</p>
        </div>

        <div className="prose dark:prose-invert max-w-none space-y-6 text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">1. Acceptance of Terms</h2>
            <p>
              By accessing and using this Learning Management System (LMS) platform, you agree to comply with and be bound by these Terms of Service. If you do not agree to these terms, please do not use the services.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">2. User Accounts & Security</h2>
            <p>
              You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to immediately notify the administrator of any unauthorized use of your account.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">3. Academic Integrity & Acceptable Use</h2>
            <p>
              All course materials, live class streams, assignments, and examinations are protected by intellectual property laws. Students and instructors agree not to redistribute course content or engage in unauthorized recordings.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">4. Modifications & Termination</h2>
            <p>
              We reserve the right to modify or terminate services, or suspend accounts that violate these terms, at any time with appropriate notice.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
