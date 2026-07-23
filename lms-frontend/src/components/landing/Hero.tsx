"use client";
// src/components/landing/Hero.tsx
import Link from "next/link";
import { motion } from "framer-motion";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-primary-600 to-primary-500 dark:from-primary-400 dark:to-primary-300 py-24 sm:py-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.h1
          className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          Empower Your Organization with a Scalable Learning Platform
        </motion.h1>
        <motion.p
          className="mt-6 max-w-2xl mx-auto text-lg text-primary-100"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          A premium, multi‑tenant LMS built for enterprises, universities, and governments. Deliver engaging, secure, and personalized learning experiences at scale.
        </motion.p>
        <motion.div
          className="mt-8 flex justify-center space-x-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          <Link
            href="/login"
            className="inline-flex items-center justify-center rounded-md bg-white px-5 py-3 text-base font-medium text-primary-600 hover:bg-primary-50 focus:outline-none focus:ring-2 focus:ring-primary-400"
          >
            Request a Demo
          </Link>
          <Link
            href="https://github.com/yourorg/lms"
            target="_blank"
            className="inline-flex items-center justify-center rounded-md bg-primary-700 px-5 py-3 text-base font-medium text-white hover:bg-primary-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            View on GitHub
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
