"use client";
import React, { useState } from "react";
import { User, Shield, Laptop, History, CheckCircle2, AlertTriangle, Key } from "lucide-react";

export default function UserProfileTabs({ userId }: { userId: string }) {
  const [activeTab, setActiveTab] = useState("profile");

  const tabs = [
    { id: "profile", label: "Profile & Information", icon: User },
    { id: "roles", label: "Roles & Access", icon: Shield },
    { id: "security", label: "Security & Devices", icon: Laptop },
    { id: "audit", label: "Audit Timeline", icon: History },
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
      {/* Tab Navigation */}
      <div className="border-b border-gray-200 dark:border-gray-700 px-6">
        <nav className="-mb-px flex space-x-8 overflow-x-auto hide-scrollbar">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center transition-colors ${
                activeTab === tab.id
                  ? "border-primary-500 text-primary-600 dark:text-primary-400"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:hover:text-gray-300"
              }`}
            >
              <tab.icon size={16} className="mr-2" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content Panels */}
      <div className="p-6">
        {activeTab === "profile" && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">Personal Details</h3>
                <dl className="space-y-4">
                  <div className="grid grid-cols-3 gap-4 border-b border-gray-100 dark:border-gray-700 pb-4">
                    <dt className="text-sm font-medium text-gray-500">Full name</dt>
                    <dd className="text-sm text-gray-900 dark:text-gray-100 col-span-2">John Doe</dd>
                  </div>
                  <div className="grid grid-cols-3 gap-4 border-b border-gray-100 dark:border-gray-700 pb-4">
                    <dt className="text-sm font-medium text-gray-500">Email address</dt>
                    <dd className="text-sm text-gray-900 dark:text-gray-100 col-span-2 flex items-center">
                      john.doe@example.com
                      <span className="ml-2 inline-flex items-center text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded-full"><CheckCircle2 size={12} className="mr-1"/> Verified</span>
                    </dd>
                  </div>
                  <div className="grid grid-cols-3 gap-4 border-b border-gray-100 dark:border-gray-700 pb-4">
                    <dt className="text-sm font-medium text-gray-500">Phone number</dt>
                    <dd className="text-sm text-gray-900 dark:text-gray-100 col-span-2">+1 (555) 123-4567</dd>
                  </div>
                </dl>
              </div>
              
              <div>
                <h3 className="text-sm font-semibold text-gray-900 dark:text-white uppercase tracking-wider mb-4">Organization Setup</h3>
                <dl className="space-y-4">
                  <div className="grid grid-cols-3 gap-4 border-b border-gray-100 dark:border-gray-700 pb-4">
                    <dt className="text-sm font-medium text-gray-500">Primary Tenant</dt>
                    <dd className="text-sm text-primary-600 dark:text-primary-400 font-medium col-span-2 cursor-pointer hover:underline">Global University</dd>
                  </div>
                  <div className="grid grid-cols-3 gap-4 border-b border-gray-100 dark:border-gray-700 pb-4">
                    <dt className="text-sm font-medium text-gray-500">Department</dt>
                    <dd className="text-sm text-gray-900 dark:text-gray-100 col-span-2">Computer Science</dd>
                  </div>
                  <div className="grid grid-cols-3 gap-4 border-b border-gray-100 dark:border-gray-700 pb-4">
                    <dt className="text-sm font-medium text-gray-500">Employee ID</dt>
                    <dd className="text-sm text-gray-900 dark:text-gray-100 col-span-2 font-mono">EMP-90812</dd>
                  </div>
                </dl>
              </div>
            </div>
            <div className="flex justify-end">
              <button className="px-4 py-2 bg-primary-600 text-white rounded-md text-sm font-medium hover:bg-primary-700">
                Edit Profile
              </button>
            </div>
          </div>
        )}

        {activeTab === "roles" && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Active Roles</h3>
              <button className="px-3 py-1.5 border border-primary-200 bg-primary-50 text-primary-700 text-sm font-medium rounded-md hover:bg-primary-100 dark:bg-primary-900/30 dark:border-primary-800 dark:text-primary-300">
                + Assign Role
              </button>
            </div>
            
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-800/50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Scope</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assigned By</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white flex items-center">
                      <Shield size={16} className="text-purple-500 mr-2" /> System Admin
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Global (All Tenants)</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">System</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <a href="#" className="text-red-600 hover:text-red-900">Revoke</a>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white flex items-center">
                      <User size={16} className="text-blue-500 mr-2" /> Instructor
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Global University</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">Admin User</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <a href="#" className="text-red-600 hover:text-red-900">Revoke</a>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "security" && (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Authentication</h3>
              <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                <div className="flex items-start">
                  <Key size={20} className="text-gray-400 mt-1 mr-3" />
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">Multi-Factor Authentication</p>
                    <p className="text-sm text-gray-500 mt-1">Currently enabled via Authenticator App.</p>
                  </div>
                </div>
                <button className="text-sm font-medium text-red-600 hover:text-red-700">Disable MFA</button>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Active Sessions</h3>
                <button className="text-sm font-medium text-primary-600 hover:text-primary-700">Logout Everywhere</button>
              </div>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <div className="flex items-start">
                    <Laptop size={20} className="text-green-500 mt-1 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">Mac OS • Chrome <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded ml-2">Current</span></p>
                      <p className="text-sm text-gray-500 mt-1">IP: 192.168.1.45 • Last active: Just now</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <div className="flex items-start">
                    <Laptop size={20} className="text-gray-400 mt-1 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">Windows 11 • Firefox</p>
                      <p className="text-sm text-gray-500 mt-1">IP: 203.0.113.1 • Last active: 2 hours ago</p>
                    </div>
                  </div>
                  <button className="text-sm font-medium text-red-600 hover:text-red-700">Terminate</button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "audit" && (
          <div className="animate-in fade-in duration-500">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6">Recent Activity</h3>
            <div className="relative border-l border-gray-200 dark:border-gray-700 ml-3 space-y-8">
              <div className="relative pl-6">
                <div className="absolute -left-1.5 top-1.5 w-3 h-3 bg-gray-200 dark:bg-gray-600 rounded-full border-2 border-white dark:border-gray-800"></div>
                <p className="text-sm text-gray-500 mb-1">Today, 10:42 AM</p>
                <p className="text-sm font-medium text-gray-900 dark:text-white">User logged in from new IP address</p>
                <p className="text-xs text-gray-500 mt-1">IP: 192.168.1.45 (San Francisco, CA)</p>
              </div>
              <div className="relative pl-6">
                <div className="absolute -left-1.5 top-1.5 w-3 h-3 bg-primary-500 rounded-full border-2 border-white dark:border-gray-800"></div>
                <p className="text-sm text-gray-500 mb-1">Yesterday, 3:15 PM</p>
                <p className="text-sm font-medium text-gray-900 dark:text-white">Role "System Admin" assigned</p>
                <p className="text-xs text-gray-500 mt-1">Assigned by admin@example.com</p>
              </div>
              <div className="relative pl-6">
                <div className="absolute -left-2 top-1 w-4 h-4 bg-orange-100 text-orange-500 rounded-full border-2 border-white dark:border-gray-800 flex items-center justify-center">
                  <AlertTriangle size={10} />
                </div>
                <p className="text-sm text-gray-500 mb-1">Oct 12, 2025, 1:22 PM</p>
                <p className="text-sm font-medium text-gray-900 dark:text-white">Failed login attempt</p>
                <p className="text-xs text-gray-500 mt-1">Invalid password entered 3 times.</p>
              </div>
            </div>
            <div className="mt-8 text-center">
              <button className="text-sm font-medium text-primary-600 hover:text-primary-700">View Full Audit Log</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
