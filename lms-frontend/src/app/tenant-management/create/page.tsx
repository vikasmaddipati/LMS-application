"use client";
import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import api from "@/lib/api";

export default function CreateOrgWizard() {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [customDomain, setCustomDomain] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async () => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      await api.post('/tenants', { name, customDomain });
      window.location.href = "/tenant-management";
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || 'Failed to create organization');
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Back Nav */}
      <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
        <Link href="/tenant-management" className="hover:text-primary-600 transition-colors flex items-center">
          <ArrowLeft size={16} className="mr-1" /> Back to Dashboard
        </Link>
      </div>

      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Create New Organization</h1>
        <p className="text-gray-500 mt-1">Set up a new tenant environment and configure their primary admin.</p>
      </div>

      {/* Stepper */}
      <div className="flex items-center justify-between relative pb-8">
        <div className="absolute left-0 top-4 w-full h-0.5 bg-gray-200 dark:bg-gray-700 z-0"></div>
        <div className="absolute left-0 top-4 h-0.5 bg-primary-600 z-0 transition-all duration-300" style={{ width: `${((step - 1) / 3) * 100}%` }}></div>
        
        {['Organization Info', 'Select Plan', 'Admin Setup', 'Review'].map((label, idx) => {
          const stepNum = idx + 1;
          const isActive = step === stepNum;
          const isCompleted = step > stepNum;
          
          return (
            <div key={idx} className="relative z-10 flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm transition-colors ${
                isCompleted ? 'bg-primary-600 text-white' : isActive ? 'bg-primary-600 text-white ring-4 ring-primary-100 dark:ring-primary-900' : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
              }`}>
                {isCompleted ? <CheckCircle2 size={18} /> : stepNum}
              </div>
              <span className={`mt-2 text-xs font-medium absolute top-10 whitespace-nowrap ${isActive || isCompleted ? 'text-gray-900 dark:text-white' : 'text-gray-400'}`}>
                {label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Form Area */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 mt-4">
        {errorMsg && (
          <div className="mb-4 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-3 rounded-md text-sm font-medium">
            {errorMsg}
          </div>
        )}
        
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-xl font-semibold">Organization Details</h3>
            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Organization Name</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none" 
                  placeholder="e.g. Global University" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Custom Subdomain</label>
                <div className="flex">
                  <input 
                    type="text" 
                    value={customDomain}
                    onChange={e => setCustomDomain(e.target.value)}
                    className="w-full rounded-l-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none border-r-0" 
                    placeholder="global-university" 
                  />
                  <span className="inline-flex items-center px-4 rounded-r-md border border-l-0 border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 text-gray-500 text-sm">
                    .lms-platform.com
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-xl font-semibold">Select Subscription Plan</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {['Starter', 'Pro', 'Enterprise'].map((plan, idx) => (
                <div key={idx} className={`p-4 rounded-lg border-2 cursor-pointer transition-colors ${idx === 1 ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-primary-300'}`}>
                  <h4 className="font-bold text-lg">{plan}</h4>
                  <p className="text-sm text-gray-500 mt-2">Up to {idx === 0 ? '100' : idx === 1 ? '5,000' : 'Unlimited'} users.</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-xl font-semibold">Initial Administrator</h3>
            <p className="text-sm text-gray-500 mb-4">This user will receive an email to set up their password and will have full administrative access to this organization.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Admin Name</label>
                <input type="text" className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none" placeholder="Jane Doe" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Admin Email</label>
                <input type="email" className="w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 px-4 py-2 focus:ring-2 focus:ring-primary-500 outline-none" placeholder="jane@example.com" />
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 text-center py-8">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={32} />
            </div>
            <h3 className="text-2xl font-bold">Ready to Create</h3>
            <p className="text-gray-500 max-w-sm mx-auto">Please confirm that all details are correct. The organization will be provisioned immediately.</p>
          </div>
        )}

        {/* Form Actions */}
        <div className="mt-10 pt-6 border-t border-gray-200 dark:border-gray-700 flex justify-between">
          <button 
            onClick={() => setStep(s => Math.max(1, s - 1))}
            disabled={step === 1 || isLoading}
            className="px-6 py-2 rounded-md font-medium text-gray-600 disabled:opacity-50 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            Back
          </button>
          
          {step < 4 ? (
            <button 
              onClick={() => setStep(s => Math.min(4, s + 1))}
              disabled={isLoading || (step === 1 && (!name || !customDomain))}
              className="px-6 py-2 bg-primary-600 text-white rounded-md font-medium hover:bg-primary-700 transition-colors shadow-sm disabled:opacity-50"
            >
              Continue
            </button>
          ) : (
            <button 
              onClick={handleSubmit}
              disabled={isLoading}
              className="px-6 py-2 bg-green-600 text-white rounded-md font-medium hover:bg-green-700 transition-colors shadow-sm disabled:opacity-50 flex items-center"
            >
              {isLoading ? "Creating..." : "Create Organization"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
