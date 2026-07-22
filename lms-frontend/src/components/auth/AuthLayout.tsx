// src/components/auth/AuthLayout.tsx
import React from "react";
import BrandPanel from "./BrandPanel";
import { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-gray-50 dark:bg-gray-900">
      {/* Left side illustration */}
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center bg-primary-600 dark:bg-primary-400">
        {/* Placeholder for Lottie animation */}
        <div className="w-3/4 h-3/4 bg-white rounded-lg shadow-lg" aria-hidden="true">
          {/* In production replace with <Lottie ... /> */}
        </div>
      </div>
      {/* Right side form */}
      <div className="flex flex-1 items-center justify-center p-8">
        <div className="w-full max-w-md space-y-6">
          <BrandPanel />
          {children}
        </div>
      </div>
    </div>
  );
}
