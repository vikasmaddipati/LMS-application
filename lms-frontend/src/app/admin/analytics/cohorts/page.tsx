'use client';

import React, { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Users, TrendingDown, CheckCircle, Clock, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import BackButton from '@/components/BackButton';

export default function CohortAnalyticsPage() {
  const [cohorts, setCohorts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In a real scenario, this would fetch from a new endpoint /admin/analytics/cohorts
    // For now, we simulate the data as requested in the plan
    setTimeout(() => {
      setCohorts([
        {
          id: 'path-1',
          title: 'Entrepreneurship Mastery (EAE Style)',
          totalEnrolled: 1245,
          avgCompletion: 42,
          activeLearners: 890,
          dropoutRisk: 15, // percentage
          stages: [
            { step: 1, name: 'Business Fundamentals', completionPct: 98 },
            { step: 2, name: 'Marketing & Sales', completionPct: 75 },
            { step: 3, name: 'Operations & Scaling', completionPct: 45 },
            { step: 4, name: 'Financial Mastery', completionPct: 20 },
            { step: 5, name: 'Leadership & Culture', completionPct: 5 },
          ]
        },
        {
          id: 'path-2',
          title: 'Digital Marketing Expert',
          totalEnrolled: 850,
          avgCompletion: 68,
          activeLearners: 420,
          dropoutRisk: 8,
          stages: [
            { step: 1, name: 'SEO Basics', completionPct: 100 },
            { step: 2, name: 'Social Media Ads', completionPct: 82 },
            { step: 3, name: 'Email Marketing', completionPct: 70 },
            { step: 4, name: 'Analytics & Tracking', completionPct: 45 },
          ]
        }
      ]);
      setLoading(false);
    }, 1000);
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading Cohort Analytics...</div>;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <BackButton fallbackUrl="/admin" />
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Advanced Cohort Analytics</h1>
        <p className="text-gray-500 dark:text-gray-400">Track student progress and drop-off rates across your Learning Paths.</p>
      </div>

      {cohorts.map(cohort => (
        <div key={cohort.id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold">{cohort.title}</h2>
            <Link href={`/admin/learning-paths`} className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1">
              Manage Path <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700">
              <div className="text-sm text-gray-500 mb-1 flex items-center gap-2"><Users size={16} /> Total Enrolled</div>
              <div className="text-2xl font-bold">{cohort.totalEnrolled.toLocaleString()}</div>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700">
              <div className="text-sm text-gray-500 mb-1 flex items-center gap-2"><Clock size={16} /> Active Learners</div>
              <div className="text-2xl font-bold">{cohort.activeLearners.toLocaleString()}</div>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700">
              <div className="text-sm text-gray-500 mb-1 flex items-center gap-2"><CheckCircle size={16} /> Avg. Completion</div>
              <div className="text-2xl font-bold text-green-600">{cohort.avgCompletion}%</div>
            </div>
            <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700">
              <div className="text-sm text-gray-500 mb-1 flex items-center gap-2"><TrendingDown size={16} /> Dropout Risk</div>
              <div className="text-2xl font-bold text-red-500">{cohort.dropoutRisk}%</div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-4">Cohort Progression Funnel</h3>
            <div className="space-y-4">
              {cohort.stages.map((stage: any) => (
                <div key={stage.step} className="relative">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="font-medium">Step {stage.step}: {stage.name}</span>
                    <span className="text-gray-500">{stage.completionPct}% completion</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-800 rounded-full h-3 overflow-hidden">
                    <div 
                      className="bg-primary-600 h-3 rounded-full transition-all duration-1000" 
                      style={{ width: `${stage.completionPct}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
