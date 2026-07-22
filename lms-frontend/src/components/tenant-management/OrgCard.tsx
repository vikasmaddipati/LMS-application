// src/components/tenant-management/OrgCard.tsx
import React from "react";

interface OrgCardProps {
  title: string;
  value: string;
}

export default function OrgCard({ title, value }: OrgCardProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 flex flex-col items-start hover:shadow-md transition-shadow">
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
      <h3 className="mt-2 text-2xl font-semibold text-gray-900 dark:text-white">{value}</h3>
    </div>
  );
}
