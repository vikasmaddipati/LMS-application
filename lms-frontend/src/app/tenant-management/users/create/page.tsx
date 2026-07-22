"use client";
import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Send, Link as LinkIcon } from "lucide-react";

export default function InviteUserWizard() {
  const [inviteMethod, setInviteMethod] = useState("email");

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* Back Nav */}
      <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
        <Link href="/tenant-management/users" className="hover:text-primary-600 transition-colors flex items-center">
          <ArrowLeft size={16} className="mr-1" /> Back to Global Directory
        </Link>
      </div>

      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Invite Users</h1>
        <p className="text-gray-500 mt-1">Send invitations to new administrators, instructors, or students.</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-8">
        
        {/* Method Toggle */}
        <div className="flex p-1 bg-gray-100 dark:bg-gray-900 rounded-lg mb-8 max-w-sm">
          <button 
            onClick={() => setInviteMethod("email")}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${inviteMethod === "email" ? "bg-white dark:bg-gray-800 shadow-sm text-gray-900 dark:text-white" : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"}`}
          >
            Email Invitation
          </button>
          <button 
            onClick={() => setInviteMethod("link")}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${inviteMethod === "link" ? "bg-white dark:bg-gray-800 shadow-sm text-gray-900 dark:text-white" : "text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"}`}
          >
            Magic Link
          </button>
        </div>

        <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email Addresses</label>
            <textarea 
              rows={3} 
              className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none" 
              placeholder="Enter email addresses separated by commas (e.g., alice@example.com, bob@example.com)"
            ></textarea>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Assign to Organization</label>
              <select className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none appearance-none">
                <option>Global University</option>
                <option>Acme Corp</option>
                <option>System Wide (Global)</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Initial Role</label>
              <select className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none appearance-none">
                <option>Student</option>
                <option>Instructor</option>
                <option>Organization Admin</option>
              </select>
            </div>
          </div>

          {inviteMethod === "email" && (
            <div className="pt-4 flex justify-end">
              <button className="flex items-center gap-2 px-6 py-2 bg-primary-600 text-white rounded-md font-medium hover:bg-primary-700 transition-colors shadow-sm">
                <Send size={16} /> Send Invitations
              </button>
            </div>
          )}

          {inviteMethod === "link" && (
            <div className="pt-4 space-y-4 border-t border-gray-200 dark:border-gray-700 mt-6">
              <p className="text-sm text-gray-500">Generate a unique magic link that grants the specified role to anyone who signs up using it. Valid for 48 hours.</p>
              <div className="flex">
                <input 
                  type="text" 
                  readOnly 
                  value="https://lms-platform.com/join/t/ab8x9z" 
                  className="w-full rounded-l-md border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 px-4 py-2 text-gray-500 focus:outline-none" 
                />
                <button className="flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-r-md font-medium hover:bg-primary-700 transition-colors shadow-sm whitespace-nowrap">
                  <LinkIcon size={16} /> Copy Link
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
