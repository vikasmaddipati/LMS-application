'use client';
import React from 'react';
import PartnerSideNav from '@/components/layout/PartnerSideNav';
import Header from '@/components/student/Header'; // Reusing header for top bar
import RoleGuard from '@/components/auth/RoleGuard';

export default function PartnerLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard allowedRoles={['PARTNER', 'ADMIN', 'SUPER_ADMIN']} fallbackPath="/partner/dashboard">
      <div className="flex h-screen overflow-hidden bg-background">
        <PartnerSideNav />
        <div className="flex-1 flex flex-col min-w-0">
          <Header />
          <main className="flex-1 overflow-auto p-4 md:p-6 lg:p-8 relative">
            <div className="absolute inset-0 bg-grid-black/[0.02] -z-10" />
            <div className="max-w-7xl mx-auto w-full h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
              {children}
            </div>
          </main>
        </div>
      </div>
    </RoleGuard>
  );
}
