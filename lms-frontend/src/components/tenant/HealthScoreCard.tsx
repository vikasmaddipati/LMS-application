// src/components/tenant/HealthScoreCard.tsx
import React from "react";
import { motion } from "framer-motion";

interface HealthScoreCardProps {
  score: number; // 0-100
}

export default function HealthScoreCard({ score }: HealthScoreCardProps) {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  return (
    <div className="flex flex-col items-center p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
      <svg width={120} height={120} className="mb-2">
        <circle
          cx={60}
          cy={60}
          r={radius}
          stroke="#e5e7eb"
          strokeWidth={10}
          fill="none"
        />
        <motion.circle
          cx={60}
          cy={60}
          r={radius}
          stroke="#3b82f6"
          strokeWidth={10}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1 }}
        />
      </svg>
      <p className="text-sm text-gray-600 dark:text-gray-300">Health Score</p>
      <p className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{score}%</p>
    </div>
  );
}
