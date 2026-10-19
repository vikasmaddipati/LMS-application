"use client";

import React from "react";
import OrgTable from "@/components/tenant-management/OrgTable";
import OrgFilters from "@/components/tenant-management/OrgFilters";
import BulkActions from "@/components/tenant-management/BulkActions";
import BackButton from "@/components/ui/BackButton";
import Link from "next/link";
import { Building, Plus } from "lucide-react";

export default function TenantOrganizationsPage() {
  return (
    <div className="space-y-8 font-sans">
      <BackButton label="Back to Tenant Dashboard" fallbackUrl="/tenant-management" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white flex items-center gap-3">
            <Building className="text-indigo-600" size={32} /> Organizations & Institutes Directory
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            View, filter, manage, and configure institutional accounts and tenant partitions.
          </p>
        </div>

        <Link
          href="/tenant-management/create"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-xs hover:bg-indigo-700 transition-all shadow-md self-start sm:self-auto cursor-pointer"
        >
          <Plus size={16} /> Create Organization
        </Link>
      </div>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <OrgFilters />
        <BulkActions />
      </div>

      <OrgTable />
    </div>
  );
}
