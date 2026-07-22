"use client";
// src/components/landing/Header.tsx
import Link from "next/link";
import { useState } from "react";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-gray-900 shadow-sm transition-colors">
      <nav className="max-w-7xl mx-auto flex items-center justify-between p-4">
        <Link href="/" className="text-2xl font-bold text-primary-600 dark:text-primary-400">
          LMS Enterprise
        </Link>
        <ul className="hidden md:flex space-x-6 text-gray-700 dark:text-gray-200">
          <li><Link href="#features">Features</Link></li>
          <li><Link href="#pricing">Pricing</Link></li>
          <li><Link href="#demo">Demo</Link></li>
          <li><Link href="#contact">Contact</Link></li>
        </ul>
        <button
          className="md:hidden p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          <svg
            className="w-6 h-6 text-gray-800 dark:text-gray-100"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            {mobileMenuOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </nav>
      {mobileMenuOpen && (
        <div className="md:hidden bg-white dark:bg-gray-900 pb-4">
          <ul className="flex flex-col space-y-2 px-4 text-gray-700 dark:text-gray-200">
            <li><Link href="#features" onClick={() => setMobileMenuOpen(false)}>Features</Link></li>
            <li><Link href="#pricing" onClick={() => setMobileMenuOpen(false)}>Pricing</Link></li>
            <li><Link href="#demo" onClick={() => setMobileMenuOpen(false)}>Demo</Link></li>
            <li><Link href="#contact" onClick={() => setMobileMenuOpen(false)}>Contact</Link></li>
          </ul>
        </div>
      )}
    </header>
  );
}
