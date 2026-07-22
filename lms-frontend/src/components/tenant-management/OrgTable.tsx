"use client";
// src/components/tenant-management/OrgTable.tsx
import React from "react";
import { useQuery } from "@tanstack/react-query";
import { FixedSizeList as List } from "react-window";
import { format } from "date-fns";

interface Org {
  id: string;
  name: string;
  domain: string;
  plan: string;
  status: "Active" | "Disabled";
  createdAt: string;
}

// Mock fetch function – replace with real API later
const fetchOrgs = async (): Promise<Org[]> => {
  // generate dummy data
  const data: Org[] = Array.from({ length: 200 }, (_, i) => ({
    id: `org-${i + 1}`,
    name: `Organization ${i + 1}`,
    domain: `org${i + 1}.example.com`,
    plan: i % 3 === 0 ? "Enterprise" : i % 3 === 1 ? "Pro" : "Free",
    status: i % 5 === 0 ? "Disabled" : "Active",
    createdAt: new Date(Date.now() - i * 86400000).toISOString(),
  }));
  return new Promise((res) => setTimeout(() => res(data), 500));
};

export default function OrgTable() {
  const { data = [], isLoading } = useQuery(["orgs"], fetchOrgs);

  if (isLoading) {
    return <div className="text-center py-8">Loading organizations…</div>;
  }

  const Row = ({ index, style }: { index: number; style: React.CSSProperties }) => {
    const org = data[index];
    return (
      <a
        href={`/tenant-management/${org.id}`}
        style={style}
        className="grid grid-cols-5 gap-4 py-2 px-4 border-b border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer items-center"
      >
        <div className="font-medium text-gray-900 dark:text-gray-100">{org.name}</div>
        <div className="text-sm text-gray-600 dark:text-gray-300">{org.domain}</div>
        <div className="text-sm text-gray-600 dark:text-gray-300">{org.plan}</div>
        <div className="text-sm font-medium text-green-600 dark:text-green-400">
          {org.status}
        </div>
        <div className="text-xs text-gray-500 dark:text-gray-400">{format(new Date(org.createdAt), "MMM dd, yyyy")}</div>
      </a>
    );
  };

  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="grid grid-cols-5 gap-4 bg-gray-100 dark:bg-gray-800 px-4 py-2 font-semibold text-gray-800 dark:text-gray-200">
        <span>Name</span>
        <span>Domain</span>
        <span>Plan</span>
        <span>Status</span>
        <span>Created</span>
      </div>
      <List height={400} itemCount={data.length} itemSize={48} width="100%">
        {Row}
      </List>
    </div>
  );
}
