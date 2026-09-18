"use client";

import React, { useEffect, useState } from "react";
import api from "@/lib/api";
import OrgCard from "./OrgCard";

export default function MetricsCards() {
  const [metrics, setMetrics] = useState({
    totalTenants: 0,
    totalUsers: 0,
    totalCourses: 0,
    totalRevenue: 0,
  });

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const response = await api.get('/tenants/metrics');
        setMetrics(response.data.data);
      } catch (err) {
        console.error("Failed to fetch metrics", err);
      }
    };
    fetchMetrics();
  }, []);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <OrgCard title="Total Organizations" value={metrics.totalTenants.toString()} />
      <OrgCard title="Active Users" value={metrics.totalUsers.toString()} />
      <OrgCard title="Courses" value={metrics.totalCourses.toString()} />
      <OrgCard title="Revenue" value={`$${metrics.totalRevenue.toLocaleString()}`} />
    </div>
  );
}
