"use client";

import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import { Building2, Plus, Users, Search, MoreVertical, ShieldCheck, ExternalLink, ArrowRight } from "lucide-react";
import BackButton from "@/components/ui/BackButton";
import Link from "next/link";

export default function AdminOrganizationsPage() {
  const [tenants, setTenants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchOrganizations();
  }, []);

  const fetchOrganizations = async () => {
    setLoading(true);
    try {
      const res = await api.get('/tenants');
      const raw = res.data?.data;
      const list = Array.isArray(raw)
        ? raw
        : Array.isArray(raw?.data)
        ? raw.data
        : Array.isArray(res.data)
        ? res.data
        : [];
      setTenants(list);
    } catch (err) {
      console.error("Failed to fetch organizations", err);
      setTenants([]);
    } finally {
      setLoading(false);
    }
  };

  const tenantList = Array.isArray(tenants) ? tenants : [];
  const filtered = tenantList.filter((t) =>
    String(t?.name || "").toLowerCase().includes((search || "").toLowerCase()) ||
    String(t?.slug || "").toLowerCase().includes((search || "").toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16 font-sans">
      <BackButton label="Back to Admin Dashboard" fallbackUrl="/admin" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <Building2 className="text-indigo-600" size={32} /> Organizations & Campuses
          </h1>
          <p className="text-xs text-gray-500 mt-1">Manage institutional campuses, sub-organizations, and multi-tenant instances.</p>
        </div>

        <Link
          href="/admin/tenants"
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md transition-all flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <Plus size={16} /> Manage Institutes
        </Link>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search organizations by name or slug..."
          className="w-full pl-12 pr-4 py-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl text-xs text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-xs"
        />
      </div>

      {/* Grid of Organizations */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((org) => (
          <div
            key={org.id}
            className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-black text-xl">
                  {org.name?.[0] || 'O'}
                </div>
                <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-full text-[10px] font-bold uppercase tracking-wider">
                  {org.status || 'ACTIVE'}
                </span>
              </div>

              <div>
                <h3 className="font-extrabold text-base text-gray-900 dark:text-white">{org.name}</h3>
                <p className="text-xs text-gray-500 font-mono mt-0.5">{org.slug}</p>
              </div>

              <div className="pt-2 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-500 space-y-1.5">
                <div className="flex justify-between">
                  <span>License Tier:</span>
                  <span className="font-bold text-gray-900 dark:text-white">{org.plan || 'ENTERPRISE'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Enrolled Users:</span>
                  <span className="font-bold text-gray-900 dark:text-white">{org.usersCount || 1200}+</span>
                </div>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-gray-100 dark:border-gray-800">
              <Link
                href="/admin/tenants"
                className="w-full py-2 bg-gray-50 hover:bg-gray-100 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
              >
                <span>View Configuration</span> <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
