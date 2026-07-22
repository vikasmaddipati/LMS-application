// src/components/tenant/OrganizationHeader.tsx
import React from "react";
import Image from "next/image";
import { FaBuilding, FaGlobe, FaClock } from "react-icons/fa";

interface OrganizationHeaderProps {
  name: string;
  logoUrl?: string;
  type: string;
  tenantId: string;
  country: string;
  created: string;
}

export default function OrganizationHeader({ name, logoUrl, type, tenantId, country, created }: OrganizationHeaderProps) {
  return (
    <div className="flex items-center bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
      <div className="w-16 h-16 flex-shrink-0 mr-4">
        {logoUrl ? (
          <Image src={logoUrl} alt={name} width={64} height={64} className="rounded-full" />
        ) : (
          <div className="w-16 h-16 bg-primary-200 rounded-full flex items-center justify-center text-primary-800">
            {name.charAt(0)}
          </div>
        )}
      </div>
      <div className="flex-grow">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">{name}</h2>
        <p className="text-sm text-gray-600 dark:text-gray-300 flex items-center space-x-1">
          <FaBuilding /> <span>{type}</span>
        </p>
        <p className="text-sm text-gray-600 dark:text-gray-300 flex items-center space-x-1">
          <FaGlobe /> <span>{country}</span>
        </p>
        <p className="text-sm text-gray-600 dark:text-gray-300 flex items-center space-x-1">
          <FaClock /> <span>Created {created}</span>
        </p>
      </div>
      <div className="text-sm text-gray-600 dark:text-gray-300">
        <span className="font-medium">Tenant ID:</span> {tenantId}
      </div>
    </div>
  );
}
