// src/app/tenant-management/page.tsx
import React from "react";
import MetricsCards from "@/components/tenant-management/MetricsCards";
import DashboardCharts from "@/components/tenant-management/DashboardCharts";
import OrgTable from "@/components/tenant-management/OrgTable";
import OrgFilters from "@/components/tenant-management/OrgFilters";
import BulkActions from "@/components/tenant-management/BulkActions";

export default function TenantManagementHome() {
  return (
    <section className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
        <a href="/tenant-management/create" className="inline-flex items-center justify-center px-4 py-2 bg-primary-600 text-white rounded-md font-medium hover:bg-primary-700 transition-colors shadow-sm">
          + Create Organization
        </a>
      </div>

      {/* Summary cards */}
      <MetricsCards />

      {/* Charts */}
      <DashboardCharts />

      {/* Filters and bulk actions */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <OrgFilters />
        <BulkActions />
      </div>

      {/* Organizations table */}
      <OrgTable />
    </section>
  );
}
