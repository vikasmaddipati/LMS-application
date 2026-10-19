"use client";

import React, { useState, useEffect } from "react";
import api from "@/lib/api";
import { Building2, Plus, Users, Search, MoreVertical, ShieldAlert, Play, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import BackButton from "@/components/ui/BackButton";

import { useAuth } from "@/context/AuthContext";

export default function TenantManagementPage() {
  const [tenants, setTenants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [search, setSearch] = useState("");
  const { user } = useAuth();
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const [newTenant, setNewTenant] = useState({
    name: "",
    slug: "",
    adminEmail: "",
    adminFirstName: "",
    adminLastName: ""
  });

  const fetchTenants = async () => {
    setLoading(true);
    setError(null);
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
    } catch (err: any) {
      console.error("Failed to fetch tenants", err);
      setError(err?.response?.data?.message || "Failed to load institutions and tenants. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTenants();
  }, []);

  const handleCreateTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/tenants', newTenant);
      setShowCreateModal(false);
      fetchTenants();
      setNewTenant({ name: "", slug: "", adminEmail: "", adminFirstName: "", adminLastName: "" });
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to create tenant.");
    }
  };

  const handleImpersonate = async (id: string) => {
    if (!confirm("Are you sure you want to impersonate this tenant? This action will be securely audited.")) return;
    try {
      await api.post(`/tenants/${id}/impersonate`);
      alert("Impersonation successful. Switch your session token to continue.");
    } catch (err) {
      alert("Failed to impersonate tenant. Super Admin permissions required.");
    }
  };

  const handleSuspend = async (id: string) => {
    if (!confirm("Are you sure you want to suspend this institution?")) return;
    try {
      await api.post(`/tenants/${id}/suspend`);
      fetchTenants();
    } catch (err) {
      alert("Failed to suspend tenant.");
    }
  };

  const tenantList = Array.isArray(tenants) ? tenants : [];
  const filteredTenants = tenantList.filter((t) => {
    const name = String(t?.name || "").toLowerCase();
    const slug = String(t?.slug || "").toLowerCase();
    const q = (search || "").trim().toLowerCase();
    return name.includes(q) || slug.includes(q);
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 font-sans text-gray-900 dark:text-white">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-3">
          <BackButton fallbackUrl="/admin" />
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Building2 className="text-indigo-600" /> Tenant & Institution Management
            </h1>
            <p className="text-gray-500 mt-1">Manage B2B sub-organizations, schools, and enterprise clients.</p>
          </div>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-sm transition-all"
        >
          <Plus size={18} /> Provision New Tenant
        </button>
      </div>

      <div className="bg-white dark:bg-gray-900 border rounded-2xl shadow-sm p-4 flex items-center gap-3">
        <Search className="text-gray-400" size={20} />
        <input 
          type="text" 
          placeholder="Search institutions by name or slug..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-transparent border-none outline-none text-sm"
        />
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-4 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2 text-red-700 dark:text-red-300 text-sm">
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
          <button 
            onClick={fetchTenants} 
            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="py-20 text-center text-gray-500">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p>Loading Tenants...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTenants.length === 0 ? (
            <div className="col-span-full py-12 text-center text-gray-500">
              {error ? "Unable to display institutions due to an error." : "No institutions found."}
            </div>
          ) : filteredTenants.map((tenant) => (
            <div key={tenant?.id || Math.random()} className="bg-white dark:bg-gray-900 border rounded-2xl p-6 shadow-sm flex flex-col justify-between hover:shadow-md transition-all group">
              <div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-lg">{tenant?.name || "Unnamed Institution"}</h3>
                    <span className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded font-mono">
                      {tenant?.slug || "no-slug"}
                    </span>
                  </div>
                  <span className={`px-2 py-1 text-[10px] font-black uppercase rounded-full ${
                    (tenant?.status === 'ACTIVE' || (!tenant?.status && !tenant?.settings?.isSuspended)) ? 'bg-emerald-100 text-emerald-700' : 
                    (tenant?.status === 'SUSPENDED' || tenant?.settings?.isSuspended) ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                  }`}>
                    {tenant?.status || (tenant?.settings?.isSuspended ? 'SUSPENDED' : 'ACTIVE')}
                  </span>
                </div>
                
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between items-center text-sm border-b pb-2 border-gray-100 dark:border-gray-800">
                    <span className="text-gray-500">Total Users</span>
                    <span className="font-bold flex items-center gap-1"><Users size={14} /> {tenant?._count?.users ?? tenant?.userCount ?? 0}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-b pb-2 border-gray-100 dark:border-gray-800">
                    <span className="text-gray-500">Courses</span>
                    <span className="font-bold">{tenant?._count?.courses ?? 0}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-500">Created</span>
                    <span className="font-medium text-xs">{tenant?.createdAt ? new Date(tenant.createdAt).toLocaleDateString() : 'Recent'}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-4 border-t border-gray-100 dark:border-gray-800">
                <button 
                  onClick={() => handleImpersonate(tenant?.id)}
                  className="flex-1 flex items-center justify-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:hover:bg-indigo-900/50 dark:text-indigo-300 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer"
                >
                  <ShieldAlert size={14} /> Impersonate
                </button>
                {tenant?.status !== 'SUSPENDED' && !tenant?.settings?.isSuspended && (
                  <button 
                    onClick={() => handleSuspend(tenant?.id)}
                    className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors cursor-pointer"
                    title="Suspend Institution"
                  >
                    <AlertTriangle size={18} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Tenant Modal */}
      <AnimatePresence>
        {showCreateModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white dark:bg-gray-900 rounded-2xl p-6 max-w-lg w-full border shadow-xl">
              <h3 className="text-xl font-bold mb-1">Provision New Tenant</h3>
              <p className="text-sm text-gray-500 mb-6">Create a new isolated B2B learning environment.</p>
              
              <form onSubmit={handleCreateTenant} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Institution Name</label>
                    <input type="text" required value={newTenant.name} onChange={(e) => setNewTenant({...newTenant, name: e.target.value})} className="w-full px-4 py-2.5 border rounded-xl dark:bg-gray-800 text-sm focus:ring-2 focus:ring-indigo-500" placeholder="e.g. Acme University" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-bold uppercase text-gray-500 mb-1">URL Slug</label>
                    <input type="text" required value={newTenant.slug} onChange={(e) => setNewTenant({...newTenant, slug: e.target.value})} className="w-full px-4 py-2.5 border rounded-xl dark:bg-gray-800 text-sm focus:ring-2 focus:ring-indigo-500" placeholder="e.g. acme-univ" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Admin Email</label>
                    <input type="email" required value={newTenant.adminEmail} onChange={(e) => setNewTenant({...newTenant, adminEmail: e.target.value})} className="w-full px-4 py-2.5 border rounded-xl dark:bg-gray-800 text-sm focus:ring-2 focus:ring-indigo-500" placeholder="admin@acme.edu" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Admin First Name</label>
                    <input type="text" required value={newTenant.adminFirstName} onChange={(e) => setNewTenant({...newTenant, adminFirstName: e.target.value})} className="w-full px-4 py-2.5 border rounded-xl dark:bg-gray-800 text-sm focus:ring-2 focus:ring-indigo-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Admin Last Name</label>
                    <input type="text" required value={newTenant.adminLastName} onChange={(e) => setNewTenant({...newTenant, adminLastName: e.target.value})} className="w-full px-4 py-2.5 border rounded-xl dark:bg-gray-800 text-sm focus:ring-2 focus:ring-indigo-500" />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-6 mt-6 border-t dark:border-gray-800">
                  <button type="button" onClick={() => setShowCreateModal(false)} className="px-5 py-2.5 border rounded-xl text-sm font-bold">Cancel</button>
                  <button type="submit" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-bold flex items-center gap-2">
                    <Building2 size={16} /> Provision Tenant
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
