"use client";
import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import { UserPlus, Shield, HeartPulse, GraduationCap, MapPin, Bus, Phone, AlertCircle, Calendar, FileText, CheckCircle2, X } from "lucide-react";

import BackButton from "@/components/ui/BackButton";

export default function ChildManagementPage() {
  const [children, setChildren] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [studentInput, setStudentInput] = useState("");
  const [relationship, setRelationship] = useState("Child");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchChildren = async () => {
    try {
      const res = await api.get('/users/parent/children');
      if (res.data && Array.isArray(res.data)) {
        setChildren(res.data);
      }
    } catch (err: any) {
      console.error("Failed to load children", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchChildren();
  }, []);

  const handleLinkChild = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    if (!studentInput.trim()) {
      setErrorMsg("Please enter a student email or ID.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/users/parent/children/link', {
        studentEmailOrId: studentInput.trim(),
        relationship,
      });
      setSuccessMsg(res.data.message || "Child linked successfully!");
      setStudentInput("");
      await fetchChildren();
      setTimeout(() => {
        setIsModalOpen(false);
        setSuccessMsg("");
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.response?.data?.message || "Failed to link child. Please verify the ID or email.");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedChild = children[0];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <BackButton fallbackUrl="/parent" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">Child Management</h1>
            <p className="text-gray-500">Manage profiles, academic identities, and guardian links for your children.</p>
          </div>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow-sm flex items-center gap-2 transition-colors cursor-pointer"
        >
          <UserPlus size={18} /> Link New Child
        </button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-gray-500">Loading child profiles...</div>
      ) : children.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-12 text-center">
          <p className="text-gray-500 mb-4">No children currently linked to your parent account.</p>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-bold shadow-sm inline-flex items-center gap-2"
          >
            <UserPlus size={18} /> Link Child Account
          </button>
        </div>
      ) : (
        <>
          {/* Child Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {children.map(child => (
              <div key={child.id} className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden shadow-sm hover:border-blue-300 dark:hover:border-blue-700 transition-colors group">
                <div className="p-6 border-b border-gray-100 dark:border-gray-800">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold ${child.color || 'bg-blue-100 text-blue-600'}`}>
                        {child.avatar || child.name?.charAt(0) || 'S'}
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white">{child.name}</h2>
                        <p className="text-sm text-gray-500 font-medium">ID: {child.studentId}</p>
                        <p className="text-xs text-gray-400 font-medium">{child.email}</p>
                      </div>
                    </div>
                    <span className="px-3 py-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded-full text-xs font-bold">
                      {child.status || 'Active'}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mt-6">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <GraduationCap size={16} className="text-gray-400" /> {child.grade} • {child.section || 'General'}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <MapPin size={16} className="text-gray-400" /> {child.campus || 'Main Campus'}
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

          {selectedChild && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-6">
              {/* Academic Profile Details */}
              <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Detailed Profile: {selectedChild.name}</h3>
                
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Academic Information</p>
                    <div className="grid grid-cols-2 gap-y-4">
                      <div>
                        <p className="text-xs text-gray-500">Program / Grade</p>
                        <p className="text-sm font-bold text-gray-900 dark:text-white">{selectedChild.grade}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Campus / Institution</p>
                        <p className="text-sm font-bold text-gray-900 dark:text-white">{selectedChild.campus || 'Main Campus'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Relationship</p>
                        <p className="text-sm font-bold text-blue-600">{selectedChild.relationship || 'Child'}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">System ID</p>
                        <p className="text-sm font-bold text-gray-900 dark:text-white">{selectedChild.studentId}</p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 dark:border-gray-800 pt-6">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Emergency & Guardian Contacts</p>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                        <div>
                          <p className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">Parent / Primary Guardian <span className="bg-blue-100 text-blue-700 text-[10px] px-1.5 py-0.5 rounded uppercase">Verified</span></p>
                          <p className="text-xs text-gray-500">Authorised for notifications, fee payments, and progress reports</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Documents & Transport */}
              <div className="space-y-8">
                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Transport & Campus Information</h3>
                  <div className="flex items-start gap-4 p-4 border border-blue-100 dark:border-blue-900/30 bg-blue-50/50 dark:bg-blue-900/10 rounded-xl">
                    <div className="p-3 bg-blue-100 dark:bg-blue-900/40 text-blue-600 rounded-lg">
                      <Bus size={24} />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-gray-900 dark:text-white">Active Campus Route</h4>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Campus: {selectedChild.campus || 'Main Campus'} • Status: On Schedule</p>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Morning Session: <strong className="text-gray-900 dark:text-white">08:00 AM</strong></span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Important Student Documents</h3>
                  <div className="space-y-2">
                    {['Student ID Badge', 'Enrollment Letter', 'Tuition Ledger Statement'].map((doc, i) => (
                      <div key={i} className="flex justify-between items-center p-3 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg transition-colors cursor-pointer group">
                        <div className="flex items-center gap-3">
                          <FileText size={16} className="text-gray-400 group-hover:text-blue-600" />
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{doc}</span>
                        </div>
                        <span className="text-xs font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity">View Document</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Link Child Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              <X size={20} />
            </button>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Link Student Account</h2>
            <p className="text-sm text-gray-500 mb-6">Enter your child's registered student email or unique student ID.</p>

            {errorMsg && (
              <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl text-red-600 text-sm flex items-center gap-2">
                <AlertCircle size={18} /> {errorMsg}
              </div>
            )}

            {successMsg && (
              <div className="mb-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-green-600 text-sm flex items-center gap-2">
                <CheckCircle2 size={18} /> {successMsg}
              </div>
            )}

            <form onSubmit={handleLinkChild} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-500 mb-2">Student Email or ID</label>
                <input 
                  type="text" 
                  value={studentInput} 
                  onChange={(e) => setStudentInput(e.target.value)}
                  placeholder="e.g. student@school.com or User ID" 
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gray-500 mb-2">Relationship</label>
                <select 
                  value={relationship} 
                  onChange={(e) => setRelationship(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Child">Son / Daughter</option>
                  <option value="Father">Father</option>
                  <option value="Mother">Mother</option>
                  <option value="Guardian">Legal Guardian</option>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow-sm transition-colors disabled:opacity-50"
                >
                  {submitting ? 'Linking...' : 'Confirm Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
