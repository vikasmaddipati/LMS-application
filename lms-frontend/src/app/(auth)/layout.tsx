import React from 'react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex w-full bg-slate-50 dark:bg-slate-950">
      {/* Left side: Branding / Image */}
      <div className="hidden lg:flex w-1/2 bg-indigo-600 dark:bg-indigo-900 p-12 text-white flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-indigo-600 font-bold text-xl">
              L
            </div>
            <span className="font-bold text-2xl tracking-tight">LMS Enterprise</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6 mt-24 leading-tight">
            The next-generation <br />
            learning ecosystem.
          </h1>
          <p className="text-indigo-100 text-lg max-w-md">
            Empowering students, educators, and institutions with cutting-edge tools to accelerate learning and management.
          </p>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 rounded-full bg-white opacity-10 blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 rounded-full bg-indigo-400 opacity-20 blur-3xl"></div>
        
        <div className="relative z-10 text-sm font-medium text-indigo-200">
          © 2026 LMS Enterprise. All rights reserved.
        </div>
      </div>

      {/* Right side: Auth Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 relative">
        <div className="w-full max-w-md relative z-10">
          {children}
        </div>
        <div className="absolute inset-0 bg-grid-slate-100/[0.04] bg-[length:16px_16px] pointer-events-none dark:bg-grid-slate-700/[0.04]"></div>
      </div>
    </div>
  );
}
