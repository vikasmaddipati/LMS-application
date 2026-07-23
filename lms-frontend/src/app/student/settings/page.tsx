"use client";
import React, { useState } from "react";
import { User, Lock, Bell, Moon, Sun, Monitor, Palette, CreditCard, CheckCircle2 } from "lucide-react";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");

  return (
    <div className="max-w-6xl mx-auto flex flex-col md:flex-row gap-8 pb-12">
      
      {/* Settings Sidebar */}
      <div className="w-full md:w-64 flex-shrink-0">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">Settings</h1>
        
        <div className="space-y-1">
          <button 
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-colors ${activeTab === 'profile' ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
          >
            <User size={18} /> Public Profile
          </button>
          <button 
            onClick={() => setActiveTab('account')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-colors ${activeTab === 'account' ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
          >
            <Lock size={18} /> Account Security
          </button>
          <button 
            onClick={() => setActiveTab('notifications')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-colors ${activeTab === 'notifications' ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
          >
            <Bell size={18} /> Notifications
          </button>
          <button 
            onClick={() => setActiveTab('appearance')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-colors ${activeTab === 'appearance' ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
          >
            <Palette size={18} /> Appearance
          </button>
          <button 
            onClick={() => setActiveTab('billing')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold transition-colors ${activeTab === 'billing' ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
          >
            <CreditCard size={18} /> Billing & Subscription
          </button>
        </div>
      </div>

      {/* Main Settings Area */}
      <div className="flex-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-sm p-6 md:p-10">
        
        {activeTab === 'profile' && (
          <div className="space-y-8">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Public Profile</h2>
              <p className="text-sm text-gray-500">This information will be displayed publicly to other students and instructors.</p>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-full bg-gray-200 dark:bg-gray-700 border-4 border-white dark:border-gray-800 flex items-center justify-center text-gray-500 shadow-sm relative overflow-hidden group cursor-pointer">
                <img src="https://ui-avatars.com/api/?name=John+Doe&background=random&size=128" alt="Avatar" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/50 hidden group-hover:flex items-center justify-center text-white text-xs font-bold">
                  Change
                </div>
              </div>
              <div>
                <div className="flex gap-3">
                  <button className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700">
                    Upload New
                  </button>
                  <button className="px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">
                    Remove
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-gray-700 dark:text-gray-300">First Name</label>
                <input type="text" defaultValue="John" className="w-full bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Last Name</label>
                <input type="text" defaultValue="Doe" className="w-full bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500" />
              </div>
              <div className="md:col-span-2 space-y-1.5">
                <label className="text-sm font-bold text-gray-700 dark:text-gray-300">Bio</label>
                <textarea rows={4} placeholder="Write a short bio about yourself..." className="w-full bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-700 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"></textarea>
              </div>
            </div>
            
            <div className="pt-6 border-t border-gray-200 dark:border-gray-700 flex justify-end">
              <button className="px-6 py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg shadow-sm">
                Save Changes
              </button>
            </div>
          </div>
        )}

        {activeTab === 'appearance' && (
          <div className="space-y-8">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-1">Appearance</h2>
              <p className="text-sm text-gray-500">Customize how the LMS looks on your device.</p>
            </div>
            
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300">Theme Preference</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="border-2 border-primary-500 rounded-xl p-4 cursor-pointer relative">
                  <div className="absolute top-3 right-3 text-primary-500"><CheckCircle2 size={20} /></div>
                  <Monitor size={32} className="text-gray-600 dark:text-gray-400 mb-3" />
                  <h4 className="font-bold text-gray-900 dark:text-white mb-1">System Default</h4>
                  <p className="text-xs text-gray-500">Automatically switch based on OS.</p>
                </div>
                <div className="border-2 border-gray-200 dark:border-gray-700 rounded-xl p-4 cursor-pointer hover:border-gray-300 dark:hover:border-gray-600">
                  <Sun size={32} className="text-gray-600 dark:text-gray-400 mb-3" />
                  <h4 className="font-bold text-gray-900 dark:text-white mb-1">Light Mode</h4>
                  <p className="text-xs text-gray-500">Bright and clear.</p>
                </div>
                <div className="border-2 border-gray-200 dark:border-gray-700 bg-gray-900 rounded-xl p-4 cursor-pointer">
                  <Moon size={32} className="text-gray-400 mb-3" />
                  <h4 className="font-bold text-white mb-1">Dark Mode</h4>
                  <p className="text-xs text-gray-400">Easy on the eyes.</p>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
