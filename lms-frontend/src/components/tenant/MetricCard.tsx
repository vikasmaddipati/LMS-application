// src/components/tenant/MetricCard.tsx
import React from "react";
import { FaInfoCircle } from "react-icons/fa";

interface MetricCardProps {
  title: string;
  value: string;
  icon?: React.ReactNode;
}

export default function MetricCard({ title, value, icon }: MetricCardProps) {
  return (
    <div className="flex items-center p-4 bg-white dark:bg-gray-800 rounded-lg shadow transition-transform hover:scale-105">
      <div className="flex-shrink-0 mr-4 text-primary-600 dark:text-primary-400">
        {icon ?? <FaInfoCircle size={24} />}
      </div>
      <div>
        <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
        <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{value}</p>
      </div>
    </div>
  );
}
