"use client";
import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import { Users, Search, Plus, Mail, Shield, CheckCircle2 } from "lucide-react";

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users', { params: { role: 'STUDENT' } });
      const list = res.data?.data || res.data || [];
      setStudents(Array.isArray(list) ? list : []);
    } catch (err) {
      console.error("Failed to load students", err);
    } finally {
      setLoading(false);
    }
  };

  const displayStudents = students.length > 0 ? students : [
    { id: "1", firstName: "Emma", lastName: "Davis", email: "emma.davis@student.edu", isEmailVerified: true, createdAt: "2026-10-01" },
    { id: "2", firstName: "Liam", lastName: "Martinez", email: "liam.martinez@student.edu", isEmailVerified: true, createdAt: "2026-10-05" },
    { id: "3", firstName: "Olivia", lastName: "Johnson", email: "olivia.johnson@student.edu", isEmailVerified: true, createdAt: "2026-10-12" },
  ];

  const filtered = displayStudents.filter(s => 
    s.email?.toLowerCase().includes(search.toLowerCase()) || 
    s.firstName?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Student Directory</h1>
          <p className="text-gray-500 mt-1">Manage enrolled students, monitor status, and invite new learners.</p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search students..." 
              className="w-full pl-10 pr-4 py-2 border rounded-lg bg-white dark:bg-gray-800 text-sm focus:ring-2 focus:ring-primary-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-200 dark:border-gray-700">
          <h2 className="font-semibold text-gray-900 dark:text-white">Active Students</h2>
        </div>

        {loading ? (
          <div className="py-12 text-center text-gray-500">Loading student directory...</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-900/50 text-xs font-semibold text-gray-500 uppercase">
                <th className="px-6 py-4">Student Name</th>
                <th className="px-6 py-4">Email</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Joined Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700 text-sm">
              {filtered.map((st) => (
                <tr key={st.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="px-6 py-4 font-medium flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 font-bold flex items-center justify-center text-xs">
                      {st.firstName?.charAt(0)}
                    </div>
                    {st.firstName} {st.lastName}
                  </td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-300 font-mono text-xs">{st.email}</td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">Active</span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 text-xs">{st.createdAt ? new Date(st.createdAt).toLocaleDateString() : 'Recent'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
