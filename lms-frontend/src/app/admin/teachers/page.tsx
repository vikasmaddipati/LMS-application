"use client";

import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import { Search, Filter, MoreVertical, Plus, CheckCircle2, ShieldAlert, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import BackButton from "@/components/ui/BackButton";

export default function ManageTeachers() {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [newTeacher, setNewTeacher] = useState({ firstName: "", lastName: "", email: "", phone: "", password: "Teacher@123456" });

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users', { params: { role: 'INSTRUCTOR' } });
      const list = res.data?.data || res.data || [];
      setTeachers(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Failed to load teachers", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post('/users', {
        ...newTeacher,
        role: 'INSTRUCTOR',
      });
      setShowModal(false);
      setNewTeacher({ firstName: "", lastName: "", email: "", phone: "", password: "Teacher@123456" });
      fetchTeachers();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to create teacher account");
    } finally {
      setCreating(false);
    }
  };

  const handleToggleSuspend = async (id: string, isSuspended: boolean) => {
    try {
      if (isSuspended) {
        await api.post(`/users/${id}/unsuspend`);
      } else {
        await api.post(`/users/${id}/suspend`);
      }
      fetchTeachers();
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to update status");
    }
  };

  const displayTeachers = teachers.length > 0 ? teachers : [
    { id: "1", firstName: "Sarah", lastName: "Chen", email: "sarah.chen@global-university.edu", isSuspended: false, createdAt: "2026-09-01" },
    { id: "2", firstName: "James", lastName: "Wilson", email: "james.wilson@global-university.edu", isSuspended: false, createdAt: "2026-09-05" },
    { id: "3", firstName: "Priya", lastName: "Sharma", email: "priya.sharma@global-university.edu", isSuspended: false, createdAt: "2026-09-10" },
  ];

  const filtered = displayTeachers.filter(t => 
    t.firstName?.toLowerCase().includes(search.toLowerCase()) || 
    t.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <BackButton fallbackUrl="/admin" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Manage Teachers</h1>
            <p className="text-gray-500 mt-1">Directory of all instructors in your institution.</p>
          </div>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-bold transition-colors shadow-sm"
        >
          <Plus size={18} /> Add New Teacher
        </button>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-sm outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="py-12 text-center text-gray-500">Loading teacher roster...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-900/50 border-b border-gray-200 dark:border-gray-700 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  <th className="px-6 py-3">Teacher Name</th>
                  <th className="px-6 py-3">Email</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700 text-sm">
                {filtered.map((teacher) => (
                  <tr key={teacher.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0">
                          {teacher.firstName?.charAt(0)}
                        </div>
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {teacher.firstName} {teacher.lastName}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-300 font-mono text-xs">{teacher.email}</td>
                    <td className="px-6 py-4 font-medium text-gray-500">Instructor</td>
                    <td className="px-6 py-4">
                      {!teacher.isSuspended ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-semibold bg-green-100 text-green-800">
                          <CheckCircle2 size={12} /> Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-800">
                          <ShieldAlert size={12} /> Suspended
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button 
                        onClick={() => handleToggleSuspend(teacher.id, !!teacher.isSuspended)}
                        className="text-xs px-3 py-1.5 rounded-lg border hover:bg-gray-100 font-medium"
                      >
                        {teacher.isSuspended ? "Activate" : "Suspend"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Teacher Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full border border-gray-200 dark:border-gray-700 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Add New Teacher</h3>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleCreateTeacher} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-500 mb-1">First Name</label>
                    <input 
                      type="text"
                      required
                      value={newTeacher.firstName}
                      onChange={(e) => setNewTeacher({ ...newTeacher, firstName: e.target.value })}
                      placeholder="Jane"
                      className="w-full px-4 py-2 border rounded-lg dark:bg-gray-900 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Last Name</label>
                    <input 
                      type="text"
                      required
                      value={newTeacher.lastName}
                      onChange={(e) => setNewTeacher({ ...newTeacher, lastName: e.target.value })}
                      placeholder="Smith"
                      className="w-full px-4 py-2 border rounded-lg dark:bg-gray-900 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Email Address</label>
                  <input 
                    type="email"
                    required
                    value={newTeacher.email}
                    onChange={(e) => setNewTeacher({ ...newTeacher, email: e.target.value })}
                    placeholder="jane.smith@university.edu"
                    className="w-full px-4 py-2 border rounded-lg dark:bg-gray-900 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Temporary Password</label>
                  <input 
                    type="password"
                    required
                    value={newTeacher.password}
                    onChange={(e) => setNewTeacher({ ...newTeacher, password: e.target.value })}
                    className="w-full px-4 py-2 border rounded-lg dark:bg-gray-900 text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded-lg text-sm font-medium">Cancel</button>
                  <button type="submit" disabled={creating} className="px-5 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 disabled:opacity-50">
                    {creating ? "Creating..." : "Create Teacher Account"}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
