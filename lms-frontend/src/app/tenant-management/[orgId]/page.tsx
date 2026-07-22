"use client";
import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Users, Settings, Activity, CreditCard } from "lucide-react";

export default function OrgDetailView({ params }: { params: { orgId: string } }) {
  const [activeTab, setActiveTab] = useState("overview");

  // In a real app, unwrap params with React.use(params) in Next 15+ if needed, or fetch data.
  const orgId = params.orgId || "org-1";

  const tabs = [
    { id: "overview", label: "Overview", icon: Activity },
    { id: "users", label: "Users", icon: Users },
    { id: "settings", label: "Settings", icon: Settings },
    { id: "billing", label: "Billing", icon: CreditCard },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Breadcrumb / Back Navigation */}
      <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
        <Link href="/tenant-management" className="hover:text-primary-600 transition-colors flex items-center">
          <ArrowLeft size={16} className="mr-1" /> Back to Organizations
        </Link>
      </div>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-200 dark:border-gray-700">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Acme University ({orgId})</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">acme.example.com • Created Jan 15, 2026</p>
        </div>
        <div className="flex space-x-3">
          <button className="px-4 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700">
            Suspend
          </button>
          <button className="px-4 py-2 bg-primary-600 text-white rounded-md text-sm font-medium hover:bg-primary-700">
            Edit Details
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-gray-200 dark:border-gray-700">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap pb-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                activeTab === tab.id
                  ? "border-primary-500 text-primary-600 dark:text-primary-400"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:hover:text-gray-300"
              }`}
            >
              <tab.icon size={18} className="mr-2" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="pt-6">
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
              <p className="text-sm text-gray-500">Plan</p>
              <p className="text-2xl font-semibold mt-1">Enterprise</p>
            </div>
            <div className="p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
              <p className="text-sm text-gray-500">Active Users</p>
              <p className="text-2xl font-semibold mt-1">12,500 <span className="text-sm font-normal text-gray-400">/ Unlimited</span></p>
            </div>
            <div className="p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm">
              <p className="text-sm text-gray-500">Storage Used</p>
              <p className="text-2xl font-semibold mt-1">854 GB</p>
            </div>
          </div>
        )}
        
        {activeTab === "users" && (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-6 text-center text-gray-500">
            <p className="mb-4">User management interface will be rendered here.</p>
            <button className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-md">Invite Users</button>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-6">
            <h3 className="text-lg font-medium mb-4">Feature Toggles</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700">
                <div>
                  <p className="font-medium">Enable Live Classes</p>
                  <p className="text-sm text-gray-500">Allow instructors to host WebRTC video sessions.</p>
                </div>
                <div className="w-12 h-6 bg-primary-600 rounded-full relative cursor-pointer">
                  <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                </div>
              </div>
              <div className="flex items-center justify-between py-3">
                <div>
                  <p className="font-medium">Enforce SSO (SAML)</p>
                  <p className="text-sm text-gray-500">Require all users to authenticate via enterprise identity provider.</p>
                </div>
                <div className="w-12 h-6 bg-gray-300 dark:bg-gray-600 rounded-full relative cursor-pointer">
                  <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "billing" && (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm p-6">
            <p className="text-gray-500">Billing history and payment methods.</p>
          </div>
        )}
      </div>
    </div>
  );
}
