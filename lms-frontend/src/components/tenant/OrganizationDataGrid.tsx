// src/components/tenant/OrganizationDataGrid.tsx
import React, { useMemo } from "react";
import { MoreVertical } from "lucide-react";

type Organization = {
  id: string;
  name: string;
  type: string;
  tenantId: string;
  plan: string;
  country: string;
  status: string;
  users: number;
  storage: string;
  health: number;
  security: number;
  created: string;
};

// Mock data - in real app replace with API hook
const data: Organization[] = Array.from({ length: 100 }, (_, i) => ({
  id: `org-${i}`,
  name: `Organization ${i + 1}`,
  type: i % 2 === 0 ? "University" : "Corporate",
  tenantId: `TID${1000 + i}`,
  plan: i % 3 === 0 ? "Enterprise" : "Standard",
  country: i % 5 === 0 ? "USA" : "UK",
  status: i % 4 === 0 ? "Active" : "Pending",
  users: Math.floor(Math.random() * 5000),
  storage: `${(Math.random() * 100).toFixed(1)} GB`,
  health: Math.floor(Math.random() * 100),
  security: Math.floor(Math.random() * 100),
  created: new Date(Date.now() - i * 86400000).toISOString().split("T")[0],
}));

export default function OrganizationDataGrid() {
  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="max-h-[600px] overflow-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-100 dark:bg-gray-800 sticky top-0 z-10">
            <tr>
              {["Name", "Type", "Tenant ID", "Plan", "Country", "Status", "Users", "Storage", "Health", "Security", "Created", ""].map(h => (
                <th key={h} className="px-4 py-2 text-left font-semibold text-gray-600 dark:text-gray-300 whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map(org => (
              <tr key={org.id} className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <td className="px-4 py-2 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 flex items-center justify-center text-xs font-bold shrink-0">
                      {org.name.charAt(0)}
                    </div>
                    <span className="font-medium text-gray-900 dark:text-gray-100">{org.name}</span>
                  </div>
                </td>
                <td className="px-4 py-2 text-gray-600 dark:text-gray-400">{org.type}</td>
                <td className="px-4 py-2 font-mono text-xs text-gray-500">{org.tenantId}</td>
                <td className="px-4 py-2">
                  <span className={`px-2 py-0.5 rounded text-xs font-bold ${org.plan === "Enterprise" ? "bg-purple-100 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400" : "bg-blue-100 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"}`}>
                    {org.plan}
                  </span>
                </td>
                <td className="px-4 py-2 text-gray-600 dark:text-gray-400">{org.country}</td>
                <td className="px-4 py-2">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${org.status === "Active" ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400" : "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-500"}`}>
                    {org.status}
                  </span>
                </td>
                <td className="px-4 py-2 text-gray-600 dark:text-gray-400">{org.users.toLocaleString()}</td>
                <td className="px-4 py-2 text-gray-600 dark:text-gray-400">{org.storage}</td>
                <td className="px-4 py-2">
                  <div className="w-20 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: `${org.health}%` }} />
                  </div>
                </td>
                <td className="px-4 py-2">
                  <div className="w-20 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${org.security}%` }} />
                  </div>
                </td>
                <td className="px-4 py-2 text-xs text-gray-500">{org.created}</td>
                <td className="px-4 py-2">
                  <button className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200" aria-label="Row actions">
                    <MoreVertical size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
