"use client";
import React, { useState } from "react";
import { UserPlus, Shield, HeartPulse, GraduationCap, MapPin, Bus, Phone, AlertCircle, Calendar, FileText } from "lucide-react";

export default function ChildManagementPage() {
  const children = [
    {
      id: 1,
      name: "Emma Doe",
      grade: "10th Grade",
      section: "Section A",
      studentId: "STU-2024-8921",
      campus: "Main Campus North",
      avatar: "E",
      color: "bg-blue-100 text-blue-600",
      status: "Active"
    },
    {
      id: 2,
      name: "Lucas Doe",
      grade: "7th Grade",
      section: "Section C",
      studentId: "STU-2024-8944",
      campus: "Main Campus South",
      avatar: "L",
      color: "bg-purple-100 text-purple-600",
      status: "Active"
    }
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Child Management</h1>
          <p className="text-gray-500">Manage profiles, academic identities, and emergency contacts for your children.</p>
        </div>
        <button className="px-4 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 shadow-sm flex items-center gap-2">
          <UserPlus size={18} /> Add / Link Child
        </button>
      </div>

      {/* Child Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {children.map(child => (
          <div key={child.id} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm hover:border-blue-300 dark:hover:border-blue-700 transition-colors group">
            
            <div className="p-6 border-b border-gray-100 dark:border-gray-800">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-4">
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold ${child.color}`}>
                    {child.avatar}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">{child.name}</h2>
                    <p className="text-sm text-gray-500 font-medium">ID: {child.studentId}</p>
                  </div>
                </div>
                <span className="px-3 py-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded-full text-xs font-bold">
                  {child.status}
                </span>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <GraduationCap size={16} className="text-gray-400" /> {child.grade} • {child.section}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                  <MapPin size={16} className="text-gray-400" /> {child.campus}
                </div>
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800/50 p-4 grid grid-cols-4 divide-x divide-gray-200 dark:divide-gray-700">
              <button className="flex flex-col items-center justify-center gap-1 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                <Shield size={18} />
                <span className="text-xs font-bold">Guardians</span>
              </button>
              <button className="flex flex-col items-center justify-center gap-1 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                <Phone size={18} />
                <span className="text-xs font-bold">Emergency</span>
              </button>
              <button className="flex flex-col items-center justify-center gap-1 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                <Bus size={18} />
                <span className="text-xs font-bold">Transport</span>
              </button>
              <button className="flex flex-col items-center justify-center gap-1 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                <HeartPulse size={18} />
                <span className="text-xs font-bold">Medical</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6">
        
        {/* Academic Profile Details */}
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Detailed Profile: Emma Doe</h3>
          
          <div className="space-y-6">
            <div>
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Academic Information</p>
              <div className="grid grid-cols-2 gap-y-4">
                <div>
                  <p className="text-xs text-gray-500">Program</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">High School Diploma</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Department</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">STEM Focused</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Academic Advisor</p>
                  <p className="text-sm font-bold text-blue-600">Dr. Sarah Chen</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500">Enrollment Date</p>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">Sept 1, 2024</p>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-100 dark:border-gray-800 pt-6">
              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Emergency Contacts</p>
              <div className="space-y-3">
                <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">John Doe <span className="bg-blue-100 text-blue-700 text-[10px] px-1.5 py-0.5 rounded uppercase">Primary</span></p>
                    <p className="text-xs text-gray-500">Father • +1 (555) 123-4567</p>
                  </div>
                  <button className="text-blue-600 hover:underline text-sm font-bold">Edit</button>
                </div>
                <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                  <div>
                    <p className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">Jane Doe <span className="bg-gray-200 text-gray-700 text-[10px] px-1.5 py-0.5 rounded uppercase">Secondary</span></p>
                    <p className="text-xs text-gray-500">Mother • +1 (555) 987-6543</p>
                  </div>
                  <button className="text-blue-600 hover:underline text-sm font-bold">Edit</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Documents & Transport */}
        <div className="space-y-8">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Transport Information</h3>
            <div className="flex items-start gap-4 p-4 border border-blue-100 dark:border-blue-900/30 bg-blue-50/50 dark:bg-blue-900/10 rounded-xl">
              <div className="p-3 bg-blue-100 dark:bg-blue-900/40 text-blue-600 rounded-lg">
                <Bus size={24} />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-gray-900 dark:text-white">Route 4B - Morning Pickup</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Driver: Michael Scott • Vehicle: BUS-492</p>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Est. Time: <strong className="text-gray-900 dark:text-white">7:15 AM</strong></span>
                  <span className="text-blue-600 font-bold hover:underline cursor-pointer">Live Track</span>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Important Documents</h3>
            <div className="space-y-2">
              {['Student ID Card', 'Enrollment Certificate', 'Medical Clearance'].map((doc, i) => (
                <div key={i} className="flex justify-between items-center p-3 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors cursor-pointer group">
                  <div className="flex items-center gap-3">
                    <FileText size={16} className="text-gray-400 group-hover:text-blue-600" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{doc}</span>
                  </div>
                  <span className="text-xs font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">Download</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
