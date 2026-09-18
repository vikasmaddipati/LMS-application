"use client";
// src/components/tenant-management/OrgTable.tsx
import React from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

interface Org {
  id: string;
  name: string;
  domain: string;
  plan: string;
  status: "Active" | "Disabled";
  createdAt: string;
}

// Real fetch function targeting our new API
const fetchOrgs = async (): Promise<Org[]> => {
  const response = await api.get('/tenants');
  return response.data.data.map((t: any) => ({
    id: t.id,
    name: t.name,
    domain: t.customDomain || 'N/A',
    plan: t.settings?.isPremium ? "Premium" : "Free",
    status: "Active", // For now, all are active
    createdAt: t.createdAt
  }));
};

export default function OrgTable() {
  const { data = [], isLoading } = useQuery({
    queryKey: ["orgs"],
    queryFn: fetchOrgs
  });

  if (isLoading) {
    return <div className="text-center py-8">Loading organizations…</div>;
  }

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden flex flex-col">
      {/* Header */}
      <div className="grid grid-cols-5 gap-4 bg-gray-100 dark:bg-gray-800 px-4 py-2 font-semibold text-gray-800 dark:text-gray-200">
        <span>Name</span>
        <span>Domain</span>
        <span>Plan</span>
        <span>Status</span>
        <span>Created</span>
      </div>
      
      {/* Scrollable list */}
      <div className="max-h-[400px] overflow-y-auto">
        {data.map((org) => (
          <a
            key={org.id}
            href={`/tenant-management/${org.id}`}
            className="grid grid-cols-5 gap-4 py-2 px-4 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer items-center"
          >
            <div className="font-medium text-gray-900 dark:text-gray-100">{org.name}</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">{org.domain}</div>
            <div className="text-sm text-gray-600 dark:text-gray-300">{org.plan}</div>
            <div className="text-sm font-medium text-green-600 dark:text-green-400">
              {org.status}
            </div>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              {org.createdAt ? new Date(org.createdAt).toLocaleDateString("en-US", {
                month: "short",
                day: "2-digit",
                year: "numeric"
              }) : "N/A"}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
